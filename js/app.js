// Cadence entry point: tabs, first-open survey, and app-wide wiring.
import { state, subscribe, requestPersistence } from './store.js';
import { applyPalette } from './palettes.js';
import * as today from './views/today.js';
import * as add from './views/add.js';
import * as work from './views/work.js';
import * as me from './views/me.js';
import { openSurvey } from './views/survey.js';

const views = { today, add, work, me };
const viewEl = document.getElementById('view');
const tabButtons = [...document.querySelectorAll('#tabbar [data-tab]')];
let current = 'today';

export const app = {
  go(tab, opts = {}) {
    current = tab;
    render(opts);
    window.scrollTo(0, 0);
  },
  rerender: () => render(),
  get tab() { return current; },
};

function render(opts = {}) {
  tabButtons.forEach((b) => {
    if (b.dataset.tab === current) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  views[current].render(viewEl, app, opts);
}

tabButtons.forEach((b) => (b.onclick = () => app.go(b.dataset.tab)));

// Keep palette in step with saved choice.
let lastPalette = null;
subscribe(() => {
  if (state.profile.palette !== lastPalette) {
    lastPalette = state.profile.palette;
    applyPalette(lastPalette);
  }
});
lastPalette = state.profile.palette;
applyPalette(lastPalette);
window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => applyPalette(state.profile.palette));

// Refresh Today every minute so "now" stays accurate (skipped while a sheet is open
// or the user is typing).
setInterval(() => {
  const busy = document.querySelector('.sheet-wrap, .page-wrap') ||
    ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName);
  if (current === 'today' && !busy && document.visibilityState === 'visible') render();
}, 60 * 1000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && current === 'today' && !document.querySelector('.sheet-wrap, .page-wrap')) render();
});

requestPersistence();

// Offline support. Skipped during local development so changes show immediately.
const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
if ('serviceWorker' in navigator && !isLocal) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

render();
if (!state.profile.surveyDone) {
  openSurvey(app);
}
