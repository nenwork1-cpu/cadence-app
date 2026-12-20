// The schedule builder. Runs entirely on the device.
//
// How a day's plan is made:
// 1. Find free time: the chosen window minus the weekly routine and one-off events,
//    and never past 30 minutes before bedtime.
// 2. Decide how much of each assignment belongs today: due today or tomorrow means
//    all of it; later work is split evenly over the days left (spaced work).
// 3. Choose what fits, most urgent first. Anything left over becomes an honest
//    overload warning, never silent cramming.
// 4. Order the chosen work by the study method, cap any one assignment at about
//    90 minutes in a row, slot extracurricular time between schoolwork
//    stretches, then lay it out with breaks.
import { state, GRID_START, SLOTS, ROUTINE_LABELS } from './store.js';
import { METHODS, BREAK_IDEAS } from './science.js';
import { daysBetween, weekday, toMin, nowMin, roundUp, todayISO, addDays, uid } from './util.js';

const DEFAULT_EST = { 1: 20, 2: 45, 3: 75 };
const PRIORITY_RANK = { high: 0, normal: 1, low: 2 };
const MIN_BLOCK = 10;

export const estimateOf = (a) => a.estimate ?? DEFAULT_EST[a.difficulty] ?? 30;

// Minutes still needed. If someone has used up their estimate but the task isn't
// done, give it a 15-minute wrap-up block rather than dropping it.
export function remainingOf(a) {
  if (a.status === 'done') return 0;
  const r = estimateOf(a) - (a.progress || 0);
  return r > 0 ? r : 15;
}

export function bedtimeMin() {
  let b = toMin(state.profile.bedtime || '22:30');
  if (b < 12 * 60) b += 24 * 60; // 12:00 AM and later count as tonight
  return b;
}
export const windDownMin = () => bedtimeMin() - 30;

// Busy intervals for a date from the weekly routine and one-off events.
export function busyFor(date) {
  const out = [];
  const slots = state.routine[weekday(date)] || [];
  let i = 0;
  while (i < SLOTS) {
    const label = slots[i];
    if (!label) { i++; continue; }
    let j = i;
    while (j < SLOTS && slots[j] === label) j++;
    out.push({
      start: GRID_START + i * 30, end: GRID_START + j * 30,
      label: ROUTINE_LABELS[label]?.name || 'Busy', kind: label,
    });
    i = j;
  }
  for (const o of state.oneOffs) {
    if (o.date === date) out.push({ start: toMin(o.start), end: toMin(o.end), label: o.label || 'Busy', kind: 'oneoff' });
  }
  return out.sort((a, b) => a.start - b.start);
}

export function freeSegments(date, start, end) {
  const busy = busyFor(date);
  const segs = [];
  let t = start;
  for (const b of busy) {
    if (b.end <= t) continue;
    if (b.start >= end) break;
    if (b.start > t) segs.push([t, Math.min(b.start, end)]);
    t = Math.max(t, b.end);
  }
  if (t < end) segs.push([t, end]);
  return { segments: segs.filter(([s, e]) => e - s >= MIN_BLOCK), busy };
}

// Suggested window for a day: after school (or 10 AM on weekends) until wind-down.
export function defaultWindow(date) {
  const end = windDownMin();
  const wd = weekday(date);
  let start = 16 * 60;
  if (wd === 0 || wd === 6) {
    start = 10 * 60;
  } else {
    const school = busyFor(date).filter((b) => b.kind === 'school' && b.end <= 18 * 60);
    if (school.length) start = school[school.length - 1].end + 30;
  }
  if (date === todayISO()) start = Math.max(start, roundUp(nowMin(), 5));
  return { start: Math.min(start, end), end };
}

function chunksFor(date, doneToday = {}) {
  return state.assignments
    .filter((a) => a.status !== 'done' && !(a.deferUntil && a.deferUntil > date))
    .map((a) => {
      const dl = daysBetween(date, a.due);
      const total = remainingOf(a);
      // Due today/tomorrow (or late): all of it today. Otherwise an even share.
      // Minutes already finished today count toward today's share.
      const dt = doneToday[a.id] || 0;
      const share = dl <= 1 ? total : Math.min(total, Math.max(25, roundUp((total + dt) / dl, 5)) - dt);
      return { id: a.id, a, dl, rem: share };
    })
    .filter((c) => c.rem > 0);
}

function urgencyCmp(x, y) {
  return (x.dl - y.dl)
    || (PRIORITY_RANK[x.a.priority] ?? 1) - (PRIORITY_RANK[y.a.priority] ?? 1)
    || (y.a.difficulty ?? 2) - (x.a.difficulty ?? 2)
    || x.a.createdAt - y.a.createdAt;
}
const diffOf = (c) => c.a.difficulty ?? 2;

// Order the day: schoolwork first by the study method, then long stretches are
// split, then extracurricular time is slotted in.
function orderFor(chunks, m, opts) {
  const isExtra = (c) => c.a.type === 'extra';
  const school = orderSchool(chunks.filter((c) => !isExtra(c)), m, opts);
  const extras = chunks.filter(isExtra).sort(urgencyCmp);
  return placeExtras(capRuns(school), extras, opts);
}

// At most about 90 minutes on one assignment in a row. Longer work is split and
// the rest comes back after the next task, so a long assignment becomes
// math, break, history, break, math instead of hours of math. Short leftovers
// stay together (splitting off 15 minutes would cost more than it gains).
const RUN_CAP = 90;
function capRuns(order) {
  const q = order.map((c) => ({ ...c }));
  const out = [];
  const pulledBack = new Set();
  while (q.length) {
    const c = q.shift();
    if (c.rem < RUN_CAP + 30) { out.push(c); continue; }
    if (q.length) {
      out.push({ ...c, rem: RUN_CAP });
      q.splice(1, 0, { ...c, rem: c.rem - RUN_CAP });
      continue;
    }
    // Long work is last in the day: move the task just before it into the
    // middle instead (once per assignment), so it still gets a change of pace.
    const prev = out[out.length - 1];
    if (prev && prev.id !== c.id && !pulledBack.has(c.id)) {
      pulledBack.add(c.id);
      out.pop();
      out.push({ ...c, rem: RUN_CAP });
      q.push(prev, { ...c, rem: c.rem - RUN_CAP });
      continue;
    }
    out.push(c);
  }
  return out;
}

// Extracurricular time goes where it costs schoolwork the least:
// - Schoolwork gets the first, sharpest stretch of the session.
// - Each extracurricular then sits between schoolwork stretches (after about an
//   hour of work), where it doubles as a change of pace, instead of being
//   pushed to the end of the night right before wind-down.
// - Evening people whose plan starts before noon get it first, as a warm-up,
//   so their schoolwork lands later when they're sharper.
function placeExtras(school, extras, { chronotype, start }) {
  if (!extras.length) return school;
  if (!school.length) return extras;
  if (chronotype === 'evening' && start < 12 * 60) return [...extras, ...school];
  const out = [];
  let since = 0, xi = 0;
  school.forEach((c, i) => {
    out.push(c);
    since += c.rem;
    if (since >= 60 && xi < extras.length && i < school.length - 1) { out.push(extras[xi++]); since = 0; }
  });
  return [...out, ...extras.slice(xi)];
}

function orderSchool(chunks, m, { chronotype, start }) {
  if (m.ordering === 'urgent') return [...chunks].sort(urgencyCmp);
  const hard = [...chunks].sort((x, y) => diffOf(y) - diffOf(x) || urgencyCmp(x, y));
  let order = hard;
  if (m.ordering === 'alternate') {
    order = [];
    let lo = 0, hi = hard.length - 1, takeHard = true;
    while (lo <= hi) { order.push(takeHard ? hard[lo++] : hard[hi--]); takeHard = !takeHard; }
  }
  // Evening people: when the plan starts before noon, warm up with lighter work
  // so the hardest task lands in the afternoon.
  if (chronotype === 'evening' && start < 12 * 60 && order.length > 1) {
    let need = (12 * 60 - start) * (m.work / (m.work + m.brk));
    const lightFirst = [...order].sort((x, y) => diffOf(x) - diffOf(y) || urgencyCmp(x, y));
    const warm = new Set();
    for (const c of lightFirst) {
      if (need <= 0 || warm.size >= order.length - 1) break;
      warm.add(c); need -= c.rem;
    }
    order = [...lightFirst.filter((c) => warm.has(c)), ...order.filter((c) => !warm.has(c))];
  }
  return order;
}

// Lay chunks into free segments with the method's work/break rhythm.
function pack(chunks, segments, m) {
  const blocks = [];
  const q = chunks.map((c) => ({ ...c }));
  let i = 0, stretches = 0;
  for (const [s, e] of segments) {
    let t = s, streak = 0;
    while (i < q.length) {
      if (e - t < MIN_BLOCK) break;
      if (streak >= m.work) {
        const len = (m.longEvery && (stretches + 1) % m.longEvery === 0) ? m.longBrk : m.brk;
        if (t + len + MIN_BLOCK > e) break;
        stretches++;
        blocks.push({ type: 'break', start: t, end: t + len });
        t += len; streak = 0;
        continue;
      }
      const c = q[i];
      const len = Math.min(c.rem, m.work - streak, e - t);
      // Don't start a task with a tiny sliver right before a break; take the break first.
      if (len < 15 && c.rem > len && streak > 0 && len === m.work - streak) { streak = m.work; continue; }
      if (len < MIN_BLOCK && c.rem > len) {
        if (m.work - streak < MIN_BLOCK) { streak = m.work; continue; }
        break;
      }
      blocks.push({ type: 'work', start: t, end: t + len, assignmentId: c.id });
      t += len; streak += len; c.rem -= len;
      if (c.rem <= 0) i++;
    }
    if (i >= q.length) break;
  }
  return { blocks, left: q.slice(i).filter((c) => c.rem > 0) };
}

export function buildPlan(date, { start, end, method }, doneToday = {}) {
  const m = METHODS[method] || METHODS.balanced;
  const bed = bedtimeMin();
  const windDown = bed - 30;
  const planEnd = Math.min(end, windDown);
  const { segments, busy } = freeSegments(date, start, planEnd);
  const chunks = chunksFor(date, doneToday);

  // 1) What fits, most urgent first.
  const urgent = [...chunks].sort(urgencyCmp);
  const trial = pack(urgent, segments, m);
  const leftover = new Map(trial.left.map((c) => [c.id, c.rem]));
  const chosen = urgent
    .map((c) => ({ ...c, rem: c.rem - (leftover.get(c.id) || 0) }))
    .filter((c) => c.rem > 0);

  // 2) Order by method and lay out.
  const ordered = orderFor(chosen, m, { chronotype: state.profile.chronotype, start });
  const final = pack(ordered, segments, m);

  const over = new Map();
  for (const c of [...trial.left, ...final.left]) over.set(c.id, (over.get(c.id) || 0) + c.rem);
  const overflow = [...over].map(([id, minutes]) => {
    const c = chunks.find((x) => x.id === id);
    return { id, minutes, dl: c.dl, urgent: c.dl <= 1 };
  });

  // Drop a trailing break.
  const blocks = final.blocks;
  while (blocks.length && blocks[blocks.length - 1].type === 'break') blocks.pop();

  // Break suggestions: off-phone ideas; longer breaks use the student's own activities.
  let k = 0, a = 0;
  const acts = state.activities.map((x) => x.name);
  for (const b of blocks) {
    if (b.type !== 'break') continue;
    if (b.end - b.start >= 15 && acts.length) b.idea = acts[a++ % acts.length];
    else b.idea = BREAK_IDEAS[k++ % BREAK_IDEAS.length];
  }

  // Leftover free time after the work in each segment.
  const lastWorkEnd = blocks.reduce((mx, b) => Math.max(mx, b.end), start);
  for (const [s, e] of segments) {
    const from = Math.max(s, lastWorkEnd);
    if (e - from >= 20) blocks.push({ type: 'free', start: from, end: e });
  }

  for (const b of busy) {
    if (b.end > start && b.start < Math.max(planEnd, end)) {
      blocks.push({ type: 'busy', start: Math.max(b.start, start), end: b.end, label: b.label });
    }
  }
  if (windDown > start) blocks.push({ type: 'wind', start: windDown, end: bed });

  blocks.forEach((b) => { b.id = uid(); if (b.type === 'work') b.status = 'pending'; });
  blocks.sort((x, y) => x.start - y.start || (x.type === 'busy' ? -1 : 1));

  return { date, start, end: planEnd, method: m.id, blocks, overflow, builtAt: Date.now() };
}

// Rebuild the rest of today from now, keeping what already happened.
export function rebuildFromNow(plan) {
  const now = roundUp(nowMin(), 5);
  const kept = plan.blocks.filter((b) => b.end <= now && b.type !== 'free' && b.type !== 'wind');
  const doneToday = {};
  for (const b of plan.blocks) {
    if (b.type === 'work' && b.status === 'done') doneToday[b.assignmentId] = (doneToday[b.assignmentId] || 0) + (b.end - b.start);
  }
  const fresh = buildPlan(plan.date, { start: Math.max(now, plan.start), end: plan.end, method: plan.method }, doneToday);
  fresh.blocks = [...kept, ...fresh.blocks];
  fresh.start = plan.start;
  return fresh;
}

export const isStale = (plan) => plan && state.workChangedAt > plan.builtAt;

// Looks a week ahead: is more work due by some day than there is free time before it?
export function weekCheck(date = todayISO()) {
  const m = METHODS[state.profile.method] || METHODS.balanced;
  const ratio = m.work / (m.work + m.brk);
  const active = state.assignments.filter((a) => a.status !== 'done');
  const dues = [...new Set(active.map((a) => a.due))]
    .filter((d) => daysBetween(date, d) <= 7)
    .sort();
  const capCache = {};
  const freeOn = (d) => {
    if (capCache[d] == null) {
      const w = defaultWindow(d);
      const { segments } = freeSegments(d, w.start, w.end);
      capCache[d] = segments.reduce((s, [a, b]) => s + (b - a), 0) * ratio;
    }
    return capCache[d];
  };
  for (const D of dues) {
    const demand = active.filter((a) => a.due <= D).reduce((s, a) => s + remainingOf(a), 0);
    const days = Math.max(1, daysBetween(date, D));
    let cap = 0;
    for (let k = 0; k < days; k++) cap += freeOn(addDays(date, k));
    if (demand > cap + 15) return { due: D, demand, cap };
  }
  return null;
}
