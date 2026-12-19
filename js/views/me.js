// Me tab: routine, classes, free-time list, method, survey answers, look, backup.
import { state, update, replaceState, resetAll, ROUTINE_LABELS, SLOTS } from '../store.js';
import { paletteById, nextPalette, paletteStrip, paletteLabel } from '../palettes.js';
import { METHODS, EVIDENCE, SCIENCE } from '../science.js';
import {
  esc, uid, todayISO, fmtDate, fmtTime, toMin, openSheet, openPage, toast, confirmSheet, daysBetween,
} from '../util.js';
import { openRoutine } from './routine.js';
import { classSheet } from './taskform.js';

const LEVELS = { hs: 'High school', college: 'College', other: 'Something else' };
const CHRONO = { morning: 'Morning person', evening: 'Night person', between: 'In between' };
const BEDTIMES = ['21:30', '22:00', '22:30', '23:00', '23:30', '00:00', '00:30'];
const BREAKS = { short: 'Short and frequent', long: 'Fewer and longer', unsure: 'Not sure' };
const CHEV = '<span class="chev" aria-hidden="true">›</span>';

export function render(root, app, opts = {}) {
  const rerender = () => render(root, app);
  const p = state.profile;
  const busyHours = Object.values(state.routine).flat().filter(Boolean).length / 2;
  const upcoming = state.oneOffs.filter((o) => daysBetween(todayISO(), o.date) >= 0);
  const pal = paletteById(p.palette);
  const sel = (name, map, value) => `<select class="input" name="${name}">${Object.entries(map).map(([k, v]) => `<option value="${k}" ${k === value ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>`;

  root.innerHTML = `
    <header class="page-head"><h1>Me</h1><p class="sub">Your setup. Everything stays on this device.</p></header>

    <div class="section-title">Your week</div>
    <div class="card list">
      <button type="button" class="list-row" data-routine>
        <span class="lr-main"><strong>Weekly routine</strong><div class="lr-sub">${busyHours ? `${busyHours} hours of class, job and practice marked` : 'Mark class, job and practice times'}</div></span>${CHEV}
      </button>
      <button type="button" class="list-row" data-oneoffs>
        <span class="lr-main"><strong>Something came up</strong><div class="lr-sub">${upcoming.length ? `${upcoming.length} upcoming` : 'Add a one-time event, like a game or appointment'}</div></span>${CHEV}
      </button>
    </div>

    <div class="section-title">Classes</div>
    <div class="card list">
      ${state.classes.map((c) => `<button type="button" class="list-row" data-class="${c.id}"><span class="dot" style="width:12px;height:12px;border-radius:50%;background:${c.color}"></span><span class="lr-main">${esc(c.name)}</span>${CHEV}</button>`).join('')}
      <button type="button" class="list-row" data-newclass><span class="lr-main" style="color:var(--link);font-weight:500">+ Add a class</span></button>
    </div>

    <div class="section-title">Free-time activities</div>
    <div class="card">
      <p class="small muted" style="margin-bottom:12px">Suggested during longer breaks and free time.</p>
      <div class="chips">
        ${state.activities.map((a) => `<button type="button" class="chip" data-delact="${a.id}" aria-label="Remove ${esc(a.name)}">${esc(a.name)}<span class="x" aria-hidden="true">×</span></button>`).join('') || '<span class="small muted">None yet</span>'}
      </div>
      <form class="row gap" data-actform style="margin-top:12px">
        <input class="input grow" name="act" placeholder="Add one, like Gym" maxlength="30" autocomplete="off">
        <button class="btn soft" type="submit">Add</button>
      </form>
    </div>

    <div class="section-title">Default study method</div>
    ${Object.values(METHODS).map((m) => `
      <button type="button" class="card method-card" data-method="${m.id}" aria-pressed="${p.method === m.id}">
        <span class="radio" aria-hidden="true"></span>
        <span class="grow"><h3>${m.name}</h3><div class="pattern">${m.pattern}</div>
        <span class="badge ${EVIDENCE[m.evidence].cls}">${EVIDENCE[m.evidence].label}</span></span>
      </button>`).join('')}
    <button type="button" class="btn soft block" style="margin-top:12px" data-science>The science behind Cadence</button>

    <div class="section-title">About you</div>
    <div class="card stack">
      <label class="field"><span class="label">School</span>${sel('level', LEVELS, p.level || 'other')}</label>
      <label class="field"><span class="label">Best time to think</span>${sel('chronotype', CHRONO, p.chronotype || 'between')}</label>
      <label class="field"><span class="label">Bedtime</span>${sel('bedtime', Object.fromEntries(BEDTIMES.map((t) => [t, fmtTime(toMin(t))])), p.bedtime)}</label>
      <label class="field"><span class="label">Break style</span>${sel('breakStyle', BREAKS, p.breakStyle || 'unsure')}</label>
    </div>

    <div class="section-title">Look</div>
    <div class="card">
      <button type="button" class="list-row" data-palette style="border:0">
        <span class="lr-main"><strong>${esc(paletteLabel(pal))}</strong><div class="lr-sub">Tap to try the next palette</div></span>
        <span class="row" style="gap:4px">${paletteStrip(pal.id).map((c) => `<span style="width:16px;height:16px;border-radius:50%;background:${c};box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)"></span>`).join('')}</span>
      </button>
      
    </div>

    <div class="section-title">Backup</div>
    <div class="card stack">
      <p class="small muted">Your data lives only on this phone. Save a backup file now and then, especially before switching phones.</p>
      <div class="row gap">
        <button type="button" class="btn soft grow" data-export>Save backup</button>
        <label class="btn ghost grow" style="position:relative">Restore<input type="file" accept="application/json,.json" data-import style="position:absolute;inset:0;opacity:0"></label>
      </div>
      <button type="button" class="btn text block" data-reset style="color:var(--late)">Erase everything</button>
    </div>

    <div class="section-title">Put Cadence on your Home Screen</div>
    <div class="card">
      <ol class="small" style="margin:0;padding-left:20px">
        <li>Open this page in <strong>Safari</strong>.</li>
        <li>Tap the <strong>Share</strong> button.</li>
        <li>Choose <strong>Add to Home Screen</strong>.</li>
      </ol>
    </div>
    <p class="tiny muted" style="text-align:center;margin-top:24px">Cadence · Phase 1 preview</p>`;

  root.querySelector('[data-routine]').onclick = () => openRoutine(rerender);
  root.querySelector('[data-oneoffs]').onclick = () => oneOffSheet(rerender);
  root.querySelectorAll('[data-class]').forEach((b) => (b.onclick = () => classSheet(state.classes.find((c) => c.id === b.dataset.class), rerender)));
  root.querySelector('[data-newclass]').onclick = () => classSheet(null, rerender);
  root.querySelectorAll('[data-delact]').forEach((b) => (b.onclick = () => {
    update((st) => { st.activities = st.activities.filter((a) => a.id !== b.dataset.delact); });
    rerender();
  }));
  const actForm = root.querySelector('[data-actform]');
  actForm.onsubmit = (e) => {
    e.preventDefault();
    const v = actForm.act.value.trim();
    if (!v) return;
    update((st) => st.activities.push({ id: uid(), name: v }));
    rerender();
  };
  root.querySelectorAll('[data-method]').forEach((b) => (b.onclick = () => {
    update((st) => { st.profile.method = b.dataset.method; }); rerender();
  }));
  root.querySelector('[data-science]').onclick = openScience;
  for (const name of ['level', 'chronotype', 'bedtime', 'breakStyle']) {
    root.querySelector(`[name="${name}"]`).onchange = (e) => {
      update((st) => { st.profile[name] = e.target.value; }, { workChanged: name === 'bedtime' || name === 'chronotype' });
      toast('Saved');
    };
  }
  root.querySelector('[data-palette]').onclick = () => {
    update((st) => { st.profile.palette = nextPalette(st.profile.palette).id; });
    rerender();
  };
  root.querySelector('[data-export]').onclick = exportBackup;
  root.querySelector('[data-import]').onchange = (e) => importBackup(e.target.files[0], rerender);
  root.querySelector('[data-reset]').onclick = () => confirmSheet(
    'Erase everything?', 'All assignments, plans and settings on this device will be deleted. This cannot be undone unless you saved a backup.',
    'Erase', () => { resetAll(); location.reload(); }, { danger: true });

  if (opts.openRoutine) openRoutine(rerender);
}

function oneOffSheet(rerender) {
  const list = state.oneOffs
    .filter((o) => daysBetween(todayISO(), o.date) >= 0)
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
  const s = openSheet(`
    <h2 class="sheet-title">Something came up</h2>
    <p class="small muted" style="margin-bottom:14px">One-time events. Cadence plans around them that day.</p>
    ${list.length ? `<div class="card list" style="margin-bottom:16px">${list.map((o) => `
      <div class="list-row"><span class="lr-main"><strong>${esc(o.label)}</strong><div class="lr-sub">${fmtDate(o.date)} · ${fmtTime(toMin(o.start))} – ${fmtTime(toMin(o.end))}</div></span>
      <button type="button" class="btn text sm" data-del="${o.id}" style="color:var(--late)">Remove</button></div>`).join('')}</div>` : ''}
    <form class="stack">
      <input class="input" name="label" placeholder="What is it? Like Soccer game" maxlength="40" autocomplete="off">
      <label class="field"><span class="label small">Date</span><input class="input" type="date" name="date" value="${todayISO()}" min="${todayISO()}"></label>
      <div class="time-pair">
        <label class="field"><span class="label small">From</span><input class="input" type="time" name="start" value="17:00" step="300"></label>
        <label class="field"><span class="label small">Until</span><input class="input" type="time" name="end" value="18:00" step="300"></label>
      </div>
      <button type="submit" class="btn primary block">Add</button>
    </form>`);
  s.el.querySelectorAll('[data-del]').forEach((b) => (b.onclick = () => {
    update((st) => { st.oneOffs = st.oneOffs.filter((o) => o.id !== b.dataset.del); }, { workChanged: true });
    s.close(); rerender(); oneOffSheet(rerender);
  }));
  const f = s.el.querySelector('form');
  f.onsubmit = (e) => {
    e.preventDefault();
    const get = (n) => f.querySelector(`[name="${n}"]`).value;
    const label = get('label').trim() || 'Busy';
    if (!get('date') || !get('start') || !get('end')) return toast('Fill in the date and times');
    if (toMin(get('end')) <= toMin(get('start'))) return toast('End time needs to be after start time');
    update((st) => st.oneOffs.push({ id: uid(), date: get('date'), start: get('start'), end: get('end'), label }), { workChanged: true });
    s.close(); rerender();
    toast('Added. Rebuild your plan to include it.');
  };
}

export function openScience() {
  openPage(`<div class="page-inner">
    <div class="page-bar"><button type="button" class="back" data-close>‹ Back</button><h1>The science</h1></div>
    <p class="muted">Cadence only makes claims research supports, and says so when the evidence is thin. Every rule below links to its sources.</p>
    ${SCIENCE.map((sec) => `
      <div class="section-title">${esc(sec.heading)}</div>
      ${sec.intro ? `<p class="small muted" style="margin:0 4px 12px">${esc(sec.intro)}</p>` : ''}
      ${sec.items.map((it) => `
        <div class="card sci-item">
          <span class="badge ${EVIDENCE[it.evidence].cls}">${EVIDENCE[it.evidence].label}</span>
          <h3>${esc(it.title)}</h3>
          <p class="small">${esc(it.text)}</p>
          <div class="src">${it.sources.map(([l, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(l)} ↗</a>`).join('')}</div>
        </div>`).join('')}`).join('')}
  </div>`);
}

function exportBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cadence-backup-${todayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('Backup saved');
}

function importBackup(file, rerender) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || typeof data !== 'object' || !Array.isArray(data.assignments) || !data.profile) throw new Error('bad');
      confirmSheet('Restore this backup?', `It has ${data.assignments.length} assignments. Your current data on this device will be replaced.`, 'Restore', () => {
        replaceState(data);
        rerender();
        toast('Backup restored');
      });
    } catch {
      toast('That file isn\'t a Cadence backup');
    }
  };
  reader.readAsText(file);
}
