// Weekly routine: add regular busy blocks (days + times), see them listed,
// and see the whole week at a glance in a small read-only calendar.
import { state, update, SLOTS, GRID_START, ROUTINE_LABELS } from '../store.js';
import { esc, openPage, fmtTime, toMin, toast, confirmSheet, DAY_SHORT } from '../util.js';

const ORDER = [1, 2, 3, 4, 5, 6, 0]; // Monday first
const CAL_H = 180;                   // calendar height in px
const PX = CAL_H / SLOTS;            // px per 30-minute slot

// Turn the slot grid into blocks, grouping days that share the same label and times.
function regularBlocks() {
  const groups = new Map();
  for (const d of ORDER) {
    const slots = state.routine[d];
    let i = 0;
    while (i < SLOTS) {
      const label = slots[i];
      if (!label) { i++; continue; }
      let j = i;
      while (j < SLOTS && slots[j] === label) j++;
      const key = `${label}|${i}|${j}`;
      if (!groups.has(key)) groups.set(key, { label, a: i, b: j, days: [] });
      groups.get(key).days.push(d);
      i = j;
    }
  }
  return [...groups.values()].sort((x, y) => ORDER.indexOf(x.days[0]) - ORDER.indexOf(y.days[0]) || x.a - y.a);
}

// "Mon–Fri", "Tue, Thu", "Sat"
function dayText(days) {
  const idx = days.map((d) => ORDER.indexOf(d)).sort((a, b) => a - b);
  const consecutive = idx.every((v, k) => k === 0 || v === idx[k - 1] + 1);
  if (idx.length >= 3 && consecutive) return `${DAY_SHORT[ORDER[idx[0]]]}–${DAY_SHORT[ORDER[idx[idx.length - 1]]]}`;
  return idx.map((k) => DAY_SHORT[ORDER[k]]).join(', ');
}

const slotTime = (s) => fmtTime(GRID_START + s * 30);

export function openRoutine(onDone) {
  const page = openPage(`<div class="page-inner">
    <div class="page-bar">
      <button type="button" class="back" data-close>‹ Back</button>
      <h1>Weekly routine</h1>
    </div>
    <p class="small muted">Add the times you're busy every week, like school, a job or practice. Cadence plans study time around them.</p>
    <div class="card" style="margin-top:16px" data-quick></div>
    <div data-list></div>
    <div class="section-title">Your week at a glance</div>
    <div class="card" data-cal></div>
  </div>`);
  const el = page.el;
  el.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => onDone && onDone()));

  const quick = { days: new Set([1, 2, 3, 4, 5]), start: '08:00', end: '15:00', label: 'school' };

  function renderQuick() {
    const q = el.querySelector('[data-quick]');
    q.innerHTML = `
      <strong>Add a busy time</strong>
      <div class="field" style="margin-top:14px"><span class="label small">Days</span>
        <div class="chips">${ORDER.map((d) => `<button type="button" class="chip" data-qd="${d}" aria-pressed="${quick.days.has(d)}" style="min-width:44px;justify-content:center;padding:0 10px">${DAY_SHORT[d].slice(0, 2)}</button>`).join('')}</div>
      </div>
      <div class="time-pair" style="margin-top:14px">
        <label class="field"><span class="label small">From</span><input class="input" type="time" name="qs" value="${quick.start}" step="1800"></label>
        <label class="field"><span class="label small">Until</span><input class="input" type="time" name="qe" value="${quick.end}" step="1800"></label>
      </div>
      <div class="field" style="margin-top:14px"><span class="label small">What is it?</span>
        <div class="chips">${Object.entries(ROUTINE_LABELS).map(([k, v]) => `<button type="button" class="chip" data-ql="${k}" aria-pressed="${quick.label === k}"><span class="legend-dot l-${k}"></span>${v.short}</button>`).join('')}</div>
      </div>
      <button type="button" class="btn primary block" style="margin-top:16px" data-qadd>Add to my week</button>`;
    q.querySelectorAll('[data-qd]').forEach((b) => (b.onclick = () => {
      const d = +b.dataset.qd;
      quick.days.has(d) ? quick.days.delete(d) : quick.days.add(d);
      b.setAttribute('aria-pressed', quick.days.has(d));
    }));
    q.querySelectorAll('[data-ql]').forEach((b) => (b.onclick = () => {
      quick.label = b.dataset.ql;
      q.querySelectorAll('[data-ql]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    }));
    q.querySelector('[name="qs"]').onchange = (e) => (quick.start = e.target.value || quick.start);
    q.querySelector('[name="qe"]').onchange = (e) => (quick.end = e.target.value || quick.end);
    q.querySelector('[data-qadd]').onclick = () => {
      const a = Math.round((toMin(quick.start) - GRID_START) / 30);
      const b = Math.round((toMin(quick.end) - GRID_START) / 30);
      if (!quick.days.size) return toast('Pick at least one day');
      if (b <= a) return toast('End time needs to be after start time');
      if (a < 0 || b > SLOTS) toast('Cadence plans between 6 AM and midnight');
      update((st) => {
        for (const d of quick.days) for (let s = Math.max(0, a); s < Math.min(SLOTS, b); s++) st.routine[d][s] = quick.label;
      }, { workChanged: true });
      renderList();
      renderCal();
      toast('Added to your week');
    };
  }

  function renderList() {
    const blocks = regularBlocks();
    const box = el.querySelector('[data-list]');
    if (!blocks.length) { box.innerHTML = ''; return; }
    box.innerHTML = `
      <div class="section-title">Your busy times</div>
      <div class="card list">
        ${blocks.map((g, k) => `
          <div class="list-row">
            <span class="legend-dot l-${g.label}"></span>
            <span class="lr-main"><strong>${esc(ROUTINE_LABELS[g.label].short)}</strong>
              <div class="lr-sub">${dayText(g.days)} · ${slotTime(g.a)} – ${slotTime(g.b)}</div></span>
            <button type="button" class="btn text sm" data-remove="${k}" aria-label="Remove ${esc(ROUTINE_LABELS[g.label].short)} ${dayText(g.days)}">Remove</button>
          </div>`).join('')}
      </div>`;
    box.querySelectorAll('[data-remove]').forEach((b) => (b.onclick = () => {
      const g = blocks[+b.dataset.remove];
      confirmSheet('Remove this?', `${ROUTINE_LABELS[g.label].short}, ${dayText(g.days)}, ${slotTime(g.a)} – ${slotTime(g.b)}`, 'Remove', () => {
        update((st) => {
          for (const d of g.days) for (let s = g.a; s < g.b; s++) if (st.routine[d][s] === g.label) st.routine[d][s] = null;
        }, { workChanged: true });
        renderList();
        renderCal();
      });
    }));
  }

  function renderCal() {
    const ticks = [8, 12, 16, 20].map((h) => `<span style="top:${((h * 60 - GRID_START) / 30) * PX}px">${fmtTime(h * 60).replace(':00', '').replace(' ', '').toLowerCase()}</span>`).join('');
    const cols = ORDER.map((d) => {
      const bars = [];
      const slots = state.routine[d];
      let i = 0;
      while (i < SLOTS) {
        const l = slots[i];
        if (!l) { i++; continue; }
        let j = i;
        while (j < SLOTS && slots[j] === l) j++;
        bars.push(`<span class="bar ${l}" style="top:${i * PX}px;height:${(j - i) * PX}px" title="${esc(ROUTINE_LABELS[l].short)} ${slotTime(i)}–${slotTime(j)}"></span>`);
        i = j;
      }
      return `<div class="col">${bars.join('')}</div>`;
    }).join('');
    el.querySelector('[data-cal]').innerHTML = `
      <div class="week" aria-label="Week at a glance, 6 AM to midnight">
        <div></div>${ORDER.map((d) => `<div class="dh">${DAY_SHORT[d].slice(0, 1)}</div>`).join('')}
        <div class="hours">${ticks}</div>${cols}
      </div>
      <div class="legend">${Object.entries(ROUTINE_LABELS).map(([k, v]) => `<span><span class="legend-dot l-${k}"></span>${v.short}</span>`).join('')}</div>`;
  }

  renderQuick();
  renderList();
  renderCal();
}
