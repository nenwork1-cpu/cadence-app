// Small helpers shared across Cadence. No dependencies.

export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// Escape user text before it goes into innerHTML.
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

// ---- Dates (always local time, stored as YYYY-MM-DD) ----
const pad = (n) => String(n).padStart(2, '0');
export const dateISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => dateISO(new Date());
export function parseISO(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}
export function addDays(iso, n) {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return dateISO(d);
}
// Whole days from a to b (b - a).
export function daysBetween(a, b) {
  return Math.round((parseISO(b) - parseISO(a)) / 86400000);
}
export const weekday = (iso) => parseISO(iso).getDay(); // 0 = Sunday

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export { DAY_SHORT, DAY_LONG };

export function fmtDate(iso) {
  const d = parseISO(iso);
  return `${DAY_SHORT[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}
export function fmtLongDate(iso) {
  const d = parseISO(iso);
  return `${DAY_LONG[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

// "Due today", "Due tomorrow", "Due Fri", "Due Dec 23", "2 days late"
export function fmtDue(iso, from = todayISO()) {
  const n = daysBetween(from, iso);
  if (n < -1) return `${-n} days late`;
  if (n === -1) return '1 day late';
  if (n === 0) return 'Due today';
  if (n === 1) return 'Due tomorrow';
  const d = parseISO(iso);
  if (n < 7) return `Due ${DAY_SHORT[d.getDay()]}`;
  return `Due ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

// ---- Times (minutes after midnight) ----
export function toMin(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}
export const fromMin = (m) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
export function fmtTime(m) {
  const h24 = Math.floor(m / 60) % 24;
  const mm = m % 60;
  const ampm = h24 < 12 ? 'AM' : 'PM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return mm === 0 ? `${h12} ${ampm}` : `${h12}:${pad(mm)} ${ampm}`;
}
export function fmtTimeShort(m) {
  const h24 = Math.floor(m / 60) % 24;
  const mm = m % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${pad(mm)}`;
}
export function fmtDur(min) {
  min = Math.round(min);
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}
export function nowMin() {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}
export const roundUp = (m, step = 5) => Math.ceil(m / step) * step;

// ---- Small UI helpers ----
let toastTimer;
export function toast(msg, action) {
  const el = document.getElementById('toast');
  el.innerHTML = `<span>${esc(msg)}</span>` +
    (action ? `<button type="button" class="toast-action">${esc(action.label)}</button>` : '');
  el.classList.add('show');
  if (action) {
    el.querySelector('.toast-action').onclick = () => {
      action.run();
      el.classList.remove('show');
    };
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), action ? 5000 : 2200);
}

// Bottom sheet. Returns { el, close }.
export function openSheet(html, { onClose } = {}) {
  const root = document.getElementById('overlay-root');
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap';
  wrap.innerHTML = `<div class="sheet-backdrop"></div>
    <div class="sheet" role="dialog" aria-modal="true">
      <div class="sheet-grip" aria-hidden="true"></div>
      ${html}
    </div>`;
  root.appendChild(wrap);
  requestAnimationFrame(() => wrap.classList.add('open'));
  const close = () => {
    wrap.classList.remove('open');
    setTimeout(() => wrap.remove(), 220);
    onClose && onClose();
  };
  wrap.querySelector('.sheet-backdrop').onclick = close;
  wrap.querySelectorAll('[data-close]').forEach((b) => (b.onclick = close));
  return { el: wrap.querySelector('.sheet'), close };
}

// Full-screen page that slides over the app (routine grid, science page).
export function openPage(html) {
  const root = document.getElementById('overlay-root');
  const wrap = document.createElement('div');
  wrap.className = 'page-wrap';
  wrap.innerHTML = html;
  root.appendChild(wrap);
  requestAnimationFrame(() => wrap.classList.add('open'));
  const close = () => {
    wrap.classList.remove('open');
    setTimeout(() => wrap.remove(), 220);
  };
  wrap.querySelectorAll('[data-close]').forEach((b) => (b.onclick = close));
  return { el: wrap, close };
}

export function confirmSheet(title, body, okLabel, onOk, { danger = false } = {}) {
  const s = openSheet(`
    <h2 class="sheet-title">${esc(title)}</h2>
    <p class="muted">${esc(body)}</p>
    <div class="row gap">
      <button type="button" class="btn ghost grow" data-close>Cancel</button>
      <button type="button" class="btn ${danger ? 'danger' : 'primary'} grow" data-ok>${esc(okLabel)}</button>
    </div>`);
  s.el.querySelector('[data-ok]').onclick = () => { s.close(); onOk(); };
}
