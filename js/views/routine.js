// Weekly routine grid: tap cells to mark busy time, or add a block for many days at once.
import { state, update, SLOTS, GRID_START, ROUTINE_LABELS } from '../store.js';
import { esc, openPage, fmtTime, toMin, toast, DAY_SHORT } from '../util.js';

const ORDER = [1, 2, 3, 4, 5, 6, 0]; // Monday first

export function openRoutine(onDone) {
  let label = 'school';
  const page = openPage(`<div class="page-inner">
    <div class="page-bar">
      <button type="button" class="back" data-close>‹ Back</button>
      <h1>Weekly routine</h1>
    </div>
    <p class="small muted">Mark the times you're busy every week. Cadence plans study time around them.</p>
    <div class="card" style="margin-top:14px" data-quick></div>
    <div class="section-title">Or tap squares</div>
    <div class="chips" data-labels></div>
    <p class="tiny muted" style="margin:10px 4px">Tap a square to fill it. Tap again to clear it.</p>
    <div class="rgrid" data-grid></div>
    <button type="button" class="btn ghost block" style="margin-top:18px" data-clearall>Clear the whole week</button>
  </div>`);
  const el = page.el;
  const origClose = page.close;
  el.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => { origClose(); onDone && onDone(); }));

  // ---- quick add: days + times + label ----
  const quick = { days: new Set([1, 2, 3, 4, 5]), start: '08:00', end: '15:00', label: 'school' };
  function renderQuick() {
    el.querySelector('[data-quick]').innerHTML = `
      <strong>Add a regular block</strong>
      <div class="chips" style="margin-top:12px">
        ${ORDER.map((d) => `<button type="button" class="chip" data-qd="${d}" aria-pressed="${quick.days.has(d)}" style="min-width:46px;justify-content:center">${DAY_SHORT[d].slice(0, 2)}</button>`).join('')}
      </div>
      <div class="time-pair" style="margin-top:12px">
        <label class="field"><span class="label small">From</span><input class="input" type="time" name="qs" value="${quick.start}" step="1800"></label>
        <label class="field"><span class="label small">Until</span><input class="input" type="time" name="qe" value="${quick.end}" step="1800"></label>
      </div>
      <div class="chips" style="margin-top:12px">
        ${Object.entries(ROUTINE_LABELS).map(([k, v]) => `<button type="button" class="chip" data-ql="${k}" aria-pressed="${quick.label === k}"><span class="legend-dot l-${k}"></span>${v.short}</button>`).join('')}
      </div>
      <button type="button" class="btn primary block" style="margin-top:14px" data-qadd>Add to my week</button>`;
    const q = el.querySelector('[data-quick]');
    q.querySelectorAll('[data-qd]').forEach((b) => (b.onclick = () => {
      const d = +b.dataset.qd; quick.days.has(d) ? quick.days.delete(d) : quick.days.add(d); renderQuick();
    }));
    q.querySelectorAll('[data-ql]').forEach((b) => (b.onclick = () => { quick.label = b.dataset.ql; renderQuick(); }));
    q.querySelector('[name="qs"]').onchange = (e) => (quick.start = e.target.value || quick.start);
    q.querySelector('[name="qe"]').onchange = (e) => (quick.end = e.target.value || quick.end);
    q.querySelector('[data-qadd]').onclick = () => {
      const a = Math.round((toMin(quick.start) - GRID_START) / 30);
      const b = Math.round((toMin(quick.end) - GRID_START) / 30);
      if (!quick.days.size) return toast('Pick at least one day');
      if (b <= a) return toast('End time needs to be after start time');
      if (a < 0 || b > SLOTS) toast('The grid covers 6 AM to midnight');
      update((st) => {
        for (const d of quick.days) for (let s = Math.max(0, a); s < Math.min(SLOTS, b); s++) st.routine[d][s] = quick.label;
      }, { workChanged: true });
      renderGrid();
      toast('Added to your week');
    };
  }

  function renderLabels() {
    el.querySelector('[data-labels]').innerHTML = Object.entries(ROUTINE_LABELS).map(([k, v]) =>
      `<button type="button" class="chip" data-label="${k}" aria-pressed="${label === k}"><span class="legend-dot l-${k}"></span>${v.short}</button>`).join('');
    el.querySelectorAll('[data-label]').forEach((b) => (b.onclick = () => { label = b.dataset.label; renderLabels(); }));
  }

  function renderGrid() {
    let html = '<div></div>' + ORDER.map((d) => `<div class="dh">${DAY_SHORT[d].slice(0, 2)}</div>`).join('');
    for (let s = 0; s < SLOTS; s++) {
      const t = GRID_START + s * 30;
      html += `<div class="th">${s % 2 === 0 ? fmtTime(t).replace(':00', '').replace(' ', '').toLowerCase() : ''}</div>`;
      for (const d of ORDER) {
        const l = state.routine[d][s];
        html += `<button type="button" class="cell" data-d="${d}" data-s="${s}" ${l ? `data-l="${l}"` : ''} aria-label="${DAY_SHORT[d]} ${fmtTime(t)}${l ? ', ' + esc(ROUTINE_LABELS[l].name) : ', free'}"></button>`;
      }
    }
    const g = el.querySelector('[data-grid]');
    g.innerHTML = html;
  }

  // Tap toggles a cell. With a mouse you can also drag to paint.
  const grid = el.querySelector('[data-grid]');
  let painting = null;
  function paint(cell) {
    const d = +cell.dataset.d, s = +cell.dataset.s;
    const value = painting.value;
    if (state.routine[d][s] === value) return;
    state.routine[d][s] = value;
    if (value) cell.dataset.l = value; else delete cell.dataset.l;
  }
  let lastPointer = 'touch';
  grid.addEventListener('pointerdown', (e) => {
    lastPointer = e.pointerType;
    if (e.pointerType !== 'mouse') return; // touch uses click, so scrolling doesn't paint
    const cell = e.target.closest('.cell');
    if (!cell) return;
    const cur = state.routine[+cell.dataset.d][+cell.dataset.s];
    painting = { value: cur === label ? null : label, mouse: true };
    paint(cell);
  });
  grid.addEventListener('click', (e) => {
    if (lastPointer === 'mouse') return;
    const cell = e.target.closest('.cell');
    if (!cell) return;
    const cur = state.routine[+cell.dataset.d][+cell.dataset.s];
    painting = { value: cur === label ? null : label };
    paint(cell);
    endPaint();
  });
  grid.addEventListener('pointermove', (e) => {
    if (!painting || !painting.mouse || !(e.buttons & 1)) return;
    const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.cell');
    if (cell && grid.contains(cell)) paint(cell);
  });
  function endPaint() {
    if (!painting) return;
    painting = null;
    update(() => {}, { workChanged: true });
  }
  window.addEventListener('pointerup', endPaint);
  window.addEventListener('pointercancel', endPaint);
  el.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => {
    window.removeEventListener('pointerup', endPaint);
    window.removeEventListener('pointercancel', endPaint);
  }));

  el.querySelector('[data-clearall]').onclick = () => {
    update((st) => { for (let d = 0; d < 7; d++) st.routine[d] = Array(SLOTS).fill(null); }, { workChanged: true });
    renderGrid();
    toast('Week cleared');
  };

  renderQuick();
  renderLabels();
  renderGrid();
}
