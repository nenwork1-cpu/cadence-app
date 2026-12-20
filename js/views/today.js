// Today tab: the day's plan, built by the schedule builder.
import { state, update, assignmentById, classById } from '../store.js';
import { METHODS, EVIDENCE, studyStep, studyTypeOf } from '../science.js';
import { studyTypeHtml } from './taskform.js';
import { icon } from '../icons.js';
import {
  buildPlan, rebuildFromNow, defaultWindow, isStale, weekCheck, estimateOf, windDownMin,
} from '../scheduler.js';
import {
  esc, todayISO, addDays, fmtLongDate, fmtTime, fmtTimeShort, fmtDur, fmtDue, nowMin,
  toMin, fromMin, toast, DAY_SHORT, weekday, parseISO, daysBetween, fmtDate, openSheet,
} from '../util.js';
import { colorOf, groupName, openTaskSheet } from './work.js';

let day = 'today';      // 'today' | 'tomorrow'
let form = null;        // { date, start, end, method } while choosing
let askReschedule = false;
let checkinOpen = null; // assignment id whose "Not yet" follow-up is showing

const ICON = {
  brk: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M9 3v3M12 3v3"/></svg>',
  busy: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>',
  free: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.6 5.6 6 .6-4.5 4 1.3 6-5.4-3.2-5.4 3.2 1.3-6-4.5-4 6-.6z"/></svg>',
  moon: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
};

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

const dateFor = () => (day === 'today' ? todayISO() : addDays(todayISO(), 1));

export function render(root, app) {
  const rerender = () => render(root, app);
  const date = dateFor();
  const isToday = day === 'today';
  const plan = state.plans[date];
  const active = state.assignments.filter((a) => a.status !== 'done');

  let html = `
    <header class="page-head">
      <h1>${isToday ? greeting() : 'Tomorrow'}</h1>
      <p class="sub">${fmtLongDate(date)}</p>
    </header>
    <div class="seg" role="group" aria-label="Day" style="margin-bottom:16px">
      <button type="button" data-day="today" aria-pressed="${isToday}">Today</button>
      <button type="button" data-day="tomorrow" aria-pressed="${!isToday}">Tomorrow</button>
    </div>`;

  // Week-ahead overload check.
  const wk = weekCheck();
  const urgentOverflow = plan && plan.overflow.some((o) => o.urgent);
  if (wk && !urgentOverflow) {
    html += `<div class="card warn" style="margin-bottom:12px">
      <h3>${icon('warning', '⚠︎', true)} Heads up</h3>
      <p style="margin-top:6px">About <strong>${fmtDur(Math.round(wk.demand / 5) * 5)}</strong> of work is ${fmtDue(wk.due).toLowerCase()}, but you have about <strong>${fmtDur(Math.max(0, Math.round(wk.cap / 5) * 5))}</strong> of study time before then.</p>
      <p class="small" style="margin-top:6px">Try starting bigger tasks today, trimming estimates, or asking about an extension early.</p>
    </div>`;
  }

  // "Are you finished?" check-in, one at a time. A missed-block question goes first.
  const missedWaiting = isToday && plan && plan.blocks.some((b) => b.type === 'work' && b.status === 'pending' && b.end <= nowMin());
  const ci = isToday && !missedWaiting ? pendingCheckin() : null;
  if (ci) html += checkinHtml(ci);

  if (!plan) {
    html += active.length ? planForm(date) : emptyState();
  } else {
    html += planView(plan, isToday);
  }
  root.innerHTML = html;

  // ---- events ----
  root.querySelectorAll('[data-day]').forEach((b) => (b.onclick = () => { day = b.dataset.day; form = null; rerender(); }));
  root.querySelector('[data-goadd]')?.addEventListener('click', () => app.go('add'));
  root.querySelectorAll('[data-method]').forEach((b) => (b.onclick = () => { form.method = b.dataset.method; rerender(); }));
  const st = root.querySelector('[name="start"]');
  const en = root.querySelector('[name="end"]');
  if (st) st.onchange = () => { if (st.value) form.start = toMin(st.value); };
  if (en) en.onchange = () => { if (en.value) form.end = toMin(en.value); };

  root.querySelector('[data-build]')?.addEventListener('click', () => {
    if (form.end <= form.start) return toast('End time needs to be after start time');
    const p = buildPlan(date, form);
    update((s) => { s.plans[date] = p; s.profile.method = form.method; });
    form = null;
    rerender();
    window.scrollTo(0, 0);
  });

  root.querySelectorAll('[data-block]').forEach((b) => (b.onclick = () => toggleBlock(date, b.dataset.block, rerender)));
  root.querySelectorAll('[data-task]').forEach((b) => (b.onclick = () => openTaskSheet(b.dataset.task, rerender)));

  root.querySelector('[data-rebuild]')?.addEventListener('click', () => {
    const p = isToday ? rebuildFromNow(state.plans[date]) : buildPlan(date, state.plans[date]);
    update((s) => { s.plans[date] = p; });
    askReschedule = false;
    rerender();
    toast('Plan updated');
  });
  root.querySelector('[data-startover]')?.addEventListener('click', () => {
    const old = state.plans[date];
    form = { date, start: old.start, end: old.end, method: old.method };
    update((s) => { delete s.plans[date]; });
    rerender();
  });
  root.querySelectorAll('[data-missed]').forEach((b) => (b.onclick = () => {
    const [id, verdict] = b.dataset.missed.split(':');
    if (verdict === 'done') toggleBlock(date, id, rerender, true);
    else {
      update((s) => { const blk = s.plans[date].blocks.find((x) => x.id === id); blk.status = 'missed'; });
      askReschedule = true;
      rerender();
    }
  }));
  root.querySelector('[data-leave]')?.addEventListener('click', () => { askReschedule = false; rerender(); });
  // Check-in answers.
  root.querySelector('[data-ci-done]')?.addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.ciDone;
    const prev = { ...assignmentById(id) };
    update((s) => { const a = s.assignments.find((x) => x.id === id); a.status = 'done'; a.completedAt = Date.now(); }, { workChanged: true });
    checkinOpen = null;
    rerender();
    toast('Nice, that\'s done.', {
      label: 'Undo',
      run: () => {
        update((s) => { const a = s.assignments.find((x) => x.id === id); a.status = prev.status; a.completedAt = prev.completedAt; }, { workChanged: true });
        rerender();
      },
    });
  });
  root.querySelector('[data-ci-notyet]')?.addEventListener('click', (e) => { checkinOpen = e.currentTarget.dataset.ciNotyet; rerender(); });
  root.querySelectorAll('[data-ci-more]').forEach((b) => (b.onclick = () => {
    const [id, mins] = b.dataset.ciMore.split(':');
    update((s) => {
      const a = s.assignments.find((x) => x.id === id);
      if (+mins) a.estimate = Math.max(estimateOf(a), a.progress || 0) + +mins;
      if (a.status === 'todo') a.status = 'doing';
      s.checkins[id] = todayISO();
    }, { workChanged: true });
    checkinOpen = null;
    rerender();
    toast(+mins ? `Added ${fmtDur(+mins)}. Update your plan to fit it in.` : 'Okay. I\'ll check again tomorrow.');
  }));
  root.querySelector('[data-ci-due]')?.addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.ciDue;
    update((s) => { s.checkins[id] = todayISO(); });
    checkinOpen = null;
    openTaskSheet(id, rerender);
  });

  // "How to study" for test blocks: read the notes or switch the study type.
  root.querySelectorAll('[data-howto]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); howToSheet(b.dataset.howto, rerender); }));

  root.querySelectorAll('[data-push]').forEach((b) => (b.onclick = () => {
    const id = b.dataset.push;
    update((s) => { s.assignments.find((a) => a.id === id).deferUntil = addDays(date, 1); }, { workChanged: true });
    const p = isToday ? rebuildFromNow(state.plans[date]) : buildPlan(date, state.plans[date]);
    update((s) => { s.plans[date] = p; });
    rerender();
    toast('Moved to tomorrow');
  }));
}

// Which assignment to ask "Are you finished?" about, if any:
//  - its due date has passed, or it's due today and it's 3 PM or later, or
//  - the time logged has reached the estimate.
// After "Not yet", it waits until the next day.
function pendingCheckin() {
  const today = todayISO();
  const now = nowMin();
  const list = state.assignments
    .filter((a) => a.status !== 'done' && state.checkins[a.id] !== today)
    .sort((x, y) => x.due.localeCompare(y.due));
  for (const a of list) {
    const dl = daysBetween(today, a.due);
    if (dl < 0) return { a, why: 'late' };
    if (dl === 0 && now >= 15 * 60) return { a, why: 'due' };
    if ((a.progress || 0) > 0 && a.progress >= estimateOf(a)) return { a, why: 'time' };
  }
  return null;
}

function checkinHtml({ a, why }) {
  const reason = {
    late: `It was ${a.type === 'test' ? 'on' : 'due'} ${fmtDate(a.due)}.`,
    due: a.type === 'test' ? 'Your test was today.' : 'It\'s due today.',
    time: `You've put in the ${fmtDur(estimateOf(a))} you planned.`,
  }[why];
  const q = a.type === 'test' && why !== 'time' ? 'Is this test done?' : 'Are you finished with this?';
  if (checkinOpen === a.id) {
    return `<div class="card tint2" style="margin-bottom:12px">
      <p><strong>${esc(a.title)}</strong>: how much more time do you need?</p>
      <div class="chips" style="margin-top:12px">
        ${[15, 30, 60, 120].map((m) => `<button type="button" class="chip" data-ci-more="${a.id}:${m}">+${fmtDur(m)}</button>`).join('')}
        <button type="button" class="chip" data-ci-more="${a.id}:0">Not sure</button>
      </div>
      ${why === 'late' || why === 'due' ? `<button type="button" class="btn text sm" style="margin-top:8px" data-ci-due="${a.id}">Got an extension? Change the due date</button>` : ''}
    </div>`;
  }
  return `<div class="card tint2" style="margin-bottom:12px">
    <p class="small muted">${reason}</p>
    <p style="margin-top:4px">${q} <strong>${esc(a.title)}</strong></p>
    <div class="row gap" style="margin-top:12px">
      <button type="button" class="btn primary grow sm" data-ci-done="${a.id}">Yes, finished</button>
      <button type="button" class="btn ghost grow sm" data-ci-notyet="${a.id}">Not yet</button>
    </div>
  </div>`;
}

function howToSheet(id, rerender) {
  const a = assignmentById(id);
  if (!a) return;
  const s = openSheet(`<h2 class="sheet-title">How to study</h2><p class="small muted">${esc(a.title)}</p><div data-st style="margin-top:12px"></div>
    <button type="button" class="btn primary block" style="margin-top:16px" data-close-sheet>Done</button>`);
  const box = s.el.querySelector('[data-st]');
  const draw = () => {
    const cur = assignmentById(id).studyType || 'mixed';
    box.innerHTML = studyTypeHtml(cur, null);
    box.querySelectorAll('[data-stype]').forEach((b) => (b.onclick = () => {
      update((st) => { st.assignments.find((x) => x.id === id).studyType = b.dataset.stype; });
      draw();
      rerender();
    }));
  };
  draw();
  s.el.querySelector('[data-close-sheet]').onclick = () => s.close();
}

function emptyState() {
  return `<div class="card empty">
    <h3>Nothing to plan yet</h3>
    <p>Add your assignments and tests, and Cadence will build your day around them.</p>
    <button type="button" class="btn primary" style="margin-top:16px" data-goadd>Add work</button>
  </div>`;
}

function evidenceBadge(level) {
  const e = EVIDENCE[level];
  return `<span class="badge ${e.cls}">${e.label}</span>`;
}

function planForm(date) {
  if (!form || form.date !== date) {
    const w = defaultWindow(date);
    form = { date, start: w.start, end: w.end, method: state.profile.method || 'balanced' };
  }
  const wind = windDownMin();
  const late = form.start >= form.end;
  return `
    <div class="card">
      <h2 style="font-size:21px">Plan your ${date === todayISO() ? 'day' : 'tomorrow'}</h2>
      <p class="small muted" style="margin-top:4px">Pick your study window and a method. Cadence fits your work around your weekly routine.</p>
      ${late ? `<div class="card soft" style="margin-top:14px"><p class="small">It's close to your bedtime. Rest is part of studying well. You can plan tomorrow instead.</p></div>` : ''}
      <div class="time-pair" style="margin-top:16px">
        <label class="field"><span class="label">From</span><input class="input" type="time" name="start" value="${fromMin(Math.min(form.start, 1439))}" step="300"></label>
        <label class="field"><span class="label">Until</span><input class="input" type="time" name="end" value="${fromMin(Math.min(form.end, 1439))}" step="300"></label>
      </div>
      <p class="tiny muted" style="margin-top:8px">Work always ends by ${fmtTime(wind)}, 30 minutes before your bedtime.</p>

      <div class="section-title" style="margin-top:20px">Study method</div>
      ${Object.values(METHODS).map((m) => `
        <button type="button" class="card method-card" data-method="${m.id}" aria-pressed="${form.method === m.id}">
          <span class="radio" aria-hidden="true"></span>
          <span class="grow">
            <h3>${m.name}</h3>
            <div class="pattern">${m.pattern}</div>
            <div class="small">${m.tagline}</div>
            <div style="margin-top:8px">${evidenceBadge(m.evidence)}</div>
          </span>
        </button>`).join('')}

      <button type="button" class="btn primary block" style="margin-top:18px" data-build>Build my schedule</button>
    </div>`;
}

function blockHtml(b, plan, isToday, now) {
  const len = b.end - b.start;
  const nowCls = isToday && b.start <= now && now < b.end ? ' is-now' : '';
  const time = `<div class="time">${fmtTimeShort(b.start)}</div>`;
  const range = `${fmtTime(b.start)} – ${fmtTime(b.end)}`;
  if (b.type === 'work') {
    const a = assignmentById(b.assignmentId);
    const title = a ? esc(a.title) : 'Removed task';
    const group = a ? groupName(a) : '';
    let tip = '';
    if (a && a.type === 'test') {
      const nth = plan.blocks.filter((x) => x.type === 'work' && x.assignmentId === a.id && x.start < b.start).length;
      const step = studyStep(a, daysBetween(plan.date, a.due), nth);
      tip = `<div class="step">${icon('note', '📝', true)} ${esc(step)}</div>
        <button type="button" class="step-link" data-howto="${a.id}">How to study · ${esc(studyTypeOf(a).name)}</button>`;
    }
    const st = b.status === 'done' ? ' done' : b.status === 'missed' ? ' missed' : '';
    return `<div class="tl">${time}
      <div class="blk${nowCls}${st}">
        <span class="bar" style="background:${a ? colorOf(a) : 'var(--line)'}"></span>
        <div class="body" ${a ? `data-task="${a.id}" role="button"` : ''}>
          <div class="title">${title}</div>
          <div class="meta">${range} · ${fmtDur(len)}${group ? ` · ${esc(group)}` : ''}${b.status === 'missed' ? ' · Missed' : ''}</div>
          ${tip}
        </div>
        <button type="button" class="check" role="checkbox" aria-checked="${b.status === 'done'}" aria-label="Mark this block done" data-block="${b.id}">${ICON.check}</button>
      </div></div>`;
  }
  if (b.type === 'break') {
    return `<div class="tl">${time}<div class="blk break${nowCls}">${ICON.brk}
      <div class="body"><div class="title">Break · ${fmtDur(len)}</div><div class="meta">${esc(b.idea || 'Step away from the screen')}</div></div></div></div>`;
  }
  if (b.type === 'busy') {
    return `<div class="tl">${time}<div class="blk busy${nowCls}">${ICON.busy}
      <div class="body"><div class="title">${esc(b.label)}</div><div class="meta">${range}</div></div></div></div>`;
  }
  if (b.type === 'free') {
    const acts = state.activities.map((x) => x.name);
    return `<div class="tl">${time}<div class="blk free${nowCls}">${ICON.free}
      <div class="body"><div class="title">Free time · ${fmtDur(len)}</div>
      <div class="meta">${acts.length ? `Maybe: ${esc(acts.slice(0, 3).join(', '))}` : 'Yours to enjoy. You earned it.'}</div></div></div></div>`;
  }
  return `<div class="tl">${time}<div class="blk wind${nowCls}">${ICON.moon}
    <div class="body"><div class="title">Wind down</div><div class="meta">Screens down, get ready for bed. Bedtime ${fmtTime(b.end)}.</div></div></div></div>`;
}

function planView(plan, isToday) {
  const now = nowMin();
  const m = METHODS[plan.method] || METHODS.balanced;
  let html = '';

  if (isStale(plan)) {
    html += `<div class="card soft row gap" style="margin-bottom:12px">
      <p class="grow small">Your work list changed since this plan was made.</p>
      <button type="button" class="btn primary sm" data-rebuild>Update</button></div>`;
  }

  // Ask-first check-in for blocks that ended without being checked off.
  if (isToday) {
    const missed = plan.blocks.find((b) => b.type === 'work' && b.status === 'pending' && b.end <= now);
    if (missed) {
      const a = assignmentById(missed.assignmentId);
      html += `<div class="card" style="margin-bottom:12px">
        <p>Did you get to <strong>${esc(a ? a.title : 'this block')}</strong> (${fmtTime(missed.start)} – ${fmtTime(missed.end)})?</p>
        <div class="row gap" style="margin-top:12px">
          <button type="button" class="btn soft grow sm" data-missed="${missed.id}:done">Yes, done</button>
          <button type="button" class="btn ghost grow sm" data-missed="${missed.id}:no">No, I missed it</button>
        </div></div>`;
    } else if (askReschedule) {
      html += `<div class="card" style="margin-bottom:12px">
        <p>No problem. Want me to fit the missed work into the rest of today?</p>
        <div class="row gap" style="margin-top:12px">
          <button type="button" class="btn primary grow sm" data-rebuild>Reschedule</button>
          <button type="button" class="btn ghost grow sm" data-leave>Leave it</button>
        </div></div>`;
    }
  }

  // Now / next.
  const work = plan.blocks.filter((b) => b.type !== 'wind');
  const cur = isToday && work.find((b) => b.start <= now && now < b.end);
  const next = isToday ? work.find((b) => b.start > now && (b.type === 'work' || b.type === 'break')) : work.find((b) => b.type === 'work');
  const pick = cur || next;
  if (pick) {
    const a = pick.type === 'work' ? assignmentById(pick.assignmentId) : null;
    const name = a ? a.title : pick.type === 'break' ? 'Break' : pick.type === 'free' ? 'Free time' : pick.label;
    const eyebrow = cur ? `Now · until ${fmtTime(pick.end)}` : `Next · ${fmtTime(pick.start)}`;
    html += `<div class="card now-card"><div class="eyebrow">${eyebrow}</div><h2>${esc(name)}</h2>
      ${pick.type === 'work' ? `<p class="small" style="margin-top:6px">${a && a.type === 'extra' ? `Extracurricular time, ${fmtDur(pick.end - pick.start)}. A change of pace from schoolwork.` : `Phone away, one task, ${fmtDur(pick.end - pick.start)}.`}</p>` : ''}</div>`;
  } else if (isToday && plan.blocks.some((b) => b.type === 'work')) {
    html += `<div class="card now-card"><div class="eyebrow">Done for today</div><h2>That's the plan. Nice work.</h2></div>`;
  }

  // Overload: honest about what didn't fit, with ways to make room.
  if (plan.overflow.length) {
    const urgent = plan.overflow.filter((o) => o.urgent);
    const later = plan.overflow.filter((o) => !o.urgent);
    const plannedIds = new Set(plan.blocks.filter((b) => b.type === 'work' && b.status === 'pending' && (!isToday || b.end > now)).map((b) => b.assignmentId));
    const pushable = state.assignments.filter((a) => plannedIds.has(a.id) && a.status !== 'done' && fmtDue(a.due) !== 'Due today' && fmtDue(a.due) !== 'Due tomorrow' && !fmtDue(a.due).includes('late'));
    html += `<div class="card ${urgent.length ? 'alert' : 'warn'}" style="margin-top:12px">
      <h3 style="${urgent.length ? 'color:var(--late)' : ''}">${icon('warning', '⚠︎', true)} Not everything fits</h3>
      ${urgent.length ? `<p class="small" style="margin-top:6px">These are due soon and don't fit in your window:</p>
        <ul class="small" style="margin:6px 0 0;padding-left:20px">${urgent.map((o) => {
          const a = assignmentById(o.id);
          return `<li><strong>${esc(a?.title || '')}</strong>: ${fmtDur(o.minutes)} short (${fmtDue(a.due).toLowerCase()})</li>`;
        }).join('')}</ul>
        <p class="small" style="margin-top:8px">Try a longer window, a shorter estimate, or asking your teacher for more time.</p>
        ${pushable.length ? `<p class="small" style="margin-top:10px"><strong>Make room</strong> by moving less urgent work to tomorrow:</p>
          <div class="chips" style="margin-top:8px">${pushable.map((a) => `<button type="button" class="chip" data-push="${a.id}">→ ${esc(a.title)}</button>`).join('')}</div>` : ''}` : ''}
      ${later.length ? `<p class="small" style="margin-top:${urgent.length ? 12 : 6}px">${later.map((o) => `<strong>${esc(assignmentById(o.id)?.title || '')}</strong>`).join(', ')} will continue on the next few days. It isn't due yet.</p>` : ''}
    </div>`;
  }

  html += `<div class="row" style="margin:22px 4px 4px;justify-content:space-between">
      <span class="section-title" style="margin:0">${m.name} · ${m.pattern.split(' · ').slice(0, 2).join(' / ')}</span>
    </div>
    <div class="timeline">${plan.blocks.map((b) => blockHtml(b, plan, isToday, now)).join('')}</div>
    <div class="row gap" style="margin-top:18px">
      <button type="button" class="btn ghost grow" data-startover>Change plan</button>
      <button type="button" class="btn soft grow" data-rebuild>${isToday ? 'Rebuild from now' : 'Rebuild'}</button>
    </div>`;
  if (!plan.blocks.some((b) => b.type === 'work')) {
    html = html.replace('<div class="timeline">', `<div class="card soft" style="margin-top:10px"><p class="small">No work fits in this window. Try a different time range.</p></div><div class="timeline">`);
  }
  return html;
}

// Check a block off (or undo). Logs the minutes to the assignment.
function toggleBlock(date, blockId, rerender, forceDone = false) {
  const plan = state.plans[date];
  const b = plan.blocks.find((x) => x.id === blockId);
  if (!b) return;
  const len = b.end - b.start;
  const nowDone = forceDone || b.status !== 'done';
  update((s) => {
    const blk = s.plans[date].blocks.find((x) => x.id === blockId);
    const a = s.assignments.find((x) => x.id === blk.assignmentId);
    if (nowDone && blk.status !== 'done') {
      blk.status = 'done';
      if (a) {
        a.progress = (a.progress || 0) + len;
        if (a.status === 'todo') a.status = 'doing';
      }
    } else if (!nowDone) {
      blk.status = 'pending';
      if (a) a.progress = Math.max(0, (a.progress || 0) - len);
    }
  });
  rerender();
  // If this block used up the planned time, the "Are you finished?" card appears at the top.
  if (nowDone && day === 'today' && pendingCheckin()?.why === 'time') window.scrollTo({ top: 0, behavior: 'smooth' });
}
