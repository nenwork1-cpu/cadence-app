// The assignment form, shared by the Add tab and the edit sheet.
// Title, due date, class and length are required: the button stays off until
// all four are filled in. Difficulty, priority and study type have suggestions
// the student can accept or change.
// Also the smaller extracurricular form (name, length, date only).
import { state, update } from '../store.js';
import { CLASS_COLORS, PERSONAL_COLOR } from '../palettes.js';
import { STUDY_TYPES } from '../science.js';
import { icon } from '../icons.js';
import { esc, uid, todayISO, addDays, fmtDate, daysBetween, openSheet, toast } from '../util.js';

const ESTIMATES = [15, 30, 45, 60, 90, 120, 180];
const estLabel = (m) => (m < 60 ? `${m}m` : m % 60 ? `${Math.floor(m / 60)}.5h` : `${m / 60}h`);
const DIFF = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
const PRIO = { low: 'Low', normal: 'Normal', high: 'High' };

export function blankDraft() {
  return {
    title: '', type: 'assignment', classId: null, classSet: false,
    due: null, estimate: null,
    difficulty: null, priority: null, // null = use the suggestion
    studyType: null,
    customEst: false,
  };
}

export function draftFrom(a) {
  return {
    title: a.title, type: a.type, classId: a.classId, classSet: true, due: a.due,
    estimate: a.estimate, difficulty: a.difficulty, priority: a.priority,
    studyType: a.studyType ?? null,
    customEst: a.estimate != null && !ESTIMATES.includes(a.estimate),
  };
}

export function suggestDifficulty(d) {
  if (d.type === 'test') return 3;
  if (d.estimate != null && d.estimate >= 90) return 3;
  if (d.estimate != null && d.estimate <= 20) return 1;
  return 2;
}
export function suggestPriority(d) {
  if (!d.due) return 'normal';
  const n = daysBetween(todayISO(), d.due);
  if (n <= 1 || (d.type === 'test' && n <= 3)) return 'high';
  if (n > 14) return 'low';
  return 'normal';
}
export const finalDifficulty = (d) => d.difficulty ?? suggestDifficulty(d);
export const finalPriority = (d) => d.priority ?? suggestPriority(d);

export function renderTaskForm(el, d, { submitLabel = 'Add to my list', onSubmit, footer = '' }) {
  const sDiff = suggestDifficulty(d);
  const sPrio = suggestPriority(d);
  const today = todayISO();
  const dueChips = [[today, 'Today'], [addDays(today, 1), 'Tomorrow']];
  const customDue = !!d.due && !dueChips.some(([v]) => v === d.due);

  el.innerHTML = `
    <form class="stack-lg" novalidate>
      <label class="field">
        <span class="sr-only">Title</span>
        <input class="input title-input" name="title" placeholder="What do you need to do?" value="${esc(d.title)}" maxlength="120" autocomplete="off" enterkeyhint="done">
      </label>

      <div class="seg" role="group" aria-label="Type">
        <button type="button" data-type="assignment" aria-pressed="${d.type === 'assignment'}">Assignment</button>
        <button type="button" data-type="test" aria-pressed="${d.type === 'test'}">Test or quiz</button>
      </div>

      <div class="field">
        <span class="label">${d.type === 'test' ? 'Test date' : 'Due'}</span>
        <div class="chips">
          ${dueChips.map(([v, l]) => `<button type="button" class="chip" data-due="${v}" aria-pressed="${d.due === v}">${l}</button>`).join('')}
          <button type="button" class="chip" data-pickdate aria-pressed="${customDue}">${icon('calendar', '📅', true)} ${customDue ? esc(fmtDate(d.due)) : 'Pick a date'}</button>
        </div>
        ${customDue || d.pickOpen ? `
          <label class="field" style="margin-top:12px">
            <span class="sr-only">Due date</span>
            <input class="input" type="date" name="due" value="${d.due || ''}" min="${addDays(today, -30)}" max="${addDays(today, 365)}">
          </label>` : ''}
      </div>

      <div class="field">
        <span class="label">Class</span>
        <div class="chips">
          <button type="button" class="chip" data-class="" aria-pressed="${d.classSet && d.classId == null}"><span class="dot" style="background:${PERSONAL_COLOR}"></span>Personal</button>
          ${state.classes.map((c) => `<button type="button" class="chip" data-class="${c.id}" aria-pressed="${d.classSet && d.classId === c.id}"><span class="dot" style="background:${c.color}"></span>${esc(c.name)}</button>`).join('')}
          <button type="button" class="chip" data-newclass>+ New class</button>
        </div>
      </div>

      ${d.type === 'test' ? testTips(d) : ''}

      <div class="field">
        <span class="label">How long will it take?</span>
        <div class="chips">
          ${ESTIMATES.map((m) => `<button type="button" class="chip" data-est="${m}" aria-pressed="${!d.customEst && d.estimate === m}">${estLabel(m)}</button>`).join('')}
          <button type="button" class="chip" data-estother aria-pressed="${d.customEst}">Other</button>
        </div>
        ${d.customEst ? `<div class="row gap" style="margin-top:10px"><input class="input" type="number" inputmode="numeric" name="estmin" min="5" max="600" step="5" value="${d.estimate ?? ''}" placeholder="Minutes" style="max-width:140px"><span class="muted">minutes</span></div>` : ''}
        <span class="hint">Most people underestimate how long work takes. Round up a little.</span>
      </div>

      <details class="more" ${d.difficulty || d.priority ? 'open' : ''}>
        <summary>More details (optional)</summary>
        <div class="stack-lg">
          <div class="field">
            <span class="label">Difficulty</span>
            <div class="chips">
              ${[1, 2, 3].map((v) => `<button type="button" class="chip" data-diff="${v}" aria-pressed="${(d.difficulty ?? sDiff) === v}">${DIFF[v]}${d.difficulty == null && sDiff === v ? ' <span class="sugg">Suggested</span>' : ''}</button>`).join('')}
            </div>
          </div>
          <div class="field">
            <span class="label">Priority</span>
            <div class="chips">
              ${Object.keys(PRIO).map((v) => `<button type="button" class="chip" data-prio="${v}" aria-pressed="${(d.priority ?? sPrio) === v}">${PRIO[v]}${d.priority == null && sPrio === v ? ' <span class="sugg">Suggested</span>' : ''}</button>`).join('')}
            </div>
          </div>
        </div>
      </details>

      <div>
        <button type="submit" class="btn primary block">${esc(submitLabel)}</button>
        <p class="hint small muted" data-missing style="margin-top:8px;text-align:center"></p>
      </div>
      ${footer}
    </form>`;

  const form = el.querySelector('form');
  const rerender = () => renderTaskForm(el, d, { submitLabel, onSubmit, footer });
  const titleEl = form.querySelector('[name="title"]');
  const sync = () => syncSubmit(form, missingFor(d));
  // Redraw only the study-type picker, so typing in the title isn't interrupted.
  const bindStudyType = () => el.querySelectorAll('[data-stype]').forEach((b) => (b.onclick = () => {
    d.studyType = b.dataset.stype;
    refreshStudyType();
  }));
  const refreshStudyType = () => {
    const wrap = el.querySelector('[data-stwrap]');
    if (!wrap) return;
    wrap.outerHTML = testTips(d);
    bindStudyType();
  };
  let typing = null;
  titleEl.oninput = () => {
    d.title = titleEl.value;
    sync();
    if (d.type !== 'test') return;
    clearTimeout(typing);
    typing = setTimeout(refreshStudyType, 250);
  };
  const dueEl = form.querySelector('[name="due"]');
  // Update in place (no re-render) so typing a date on a keyboard isn't interrupted.
  if (dueEl) dueEl.onchange = () => {
    if (!dueEl.value) return;
    d.due = dueEl.value;
    d.pickOpen = true;
    const quick = [...el.querySelectorAll('[data-due]')];
    quick.forEach((b) => b.setAttribute('aria-pressed', b.dataset.due === d.due));
    const custom = !quick.some((b) => b.dataset.due === d.due);
    const pick = el.querySelector('[data-pickdate]');
    pick.setAttribute('aria-pressed', custom);
    pick.innerHTML = `${icon('calendar', '📅', true)} ${custom ? esc(fmtDate(d.due)) : 'Pick a date'}`;
    sync();
  };
  // "Pick a date" shows a real date field and opens the phone's calendar right away.
  el.querySelector('[data-pickdate]').onclick = () => {
    d.pickOpen = true;
    rerender();
    const input = el.querySelector('[name="due"]');
    if (!input) return;
    input.focus();
    try { input.showPicker(); } catch { /* older browsers: the visible field still works */ }
  };
  if (form.estmin) form.estmin.oninput = () => { const v = parseInt(form.estmin.value, 10); d.estimate = v > 0 ? v : null; sync(); };

  el.querySelectorAll('[data-type]').forEach((b) => (b.onclick = () => { d.type = b.dataset.type; rerender(); }));
  el.querySelectorAll('[data-due]').forEach((b) => (b.onclick = () => { d.due = b.dataset.due; d.pickOpen = false; rerender(); }));
  // A new class means a fresh suggestion, even if a type was picked by hand before.
  el.querySelectorAll('[data-class]').forEach((b) => (b.onclick = () => {
    if ((b.dataset.class || null) !== d.classId) d.studyType = null;
    d.classId = b.dataset.class || null;
    d.classSet = true;
    rerender();
  }));
  el.querySelectorAll('[data-est]').forEach((b) => (b.onclick = () => { d.estimate = +b.dataset.est; d.customEst = false; rerender(); }));
  el.querySelectorAll('[data-estother]').forEach((b) => (b.onclick = () => {
    d.customEst = true; rerender(); el.querySelector('[name="estmin"]')?.focus();
  }));
  bindStudyType();
  el.querySelectorAll('[data-diff]').forEach((b) => (b.onclick = () => { d.difficulty = +b.dataset.diff; rerender(); }));
  el.querySelectorAll('[data-prio]').forEach((b) => (b.onclick = () => { d.priority = b.dataset.prio; rerender(); }));
  el.querySelectorAll('[data-newclass]').forEach((b) => (b.onclick = () => classSheet(null, (c) => { if (c) { d.classId = c.id; d.classSet = true; d.studyType = null; } rerender(); })));
  sync();

  form.onsubmit = (e) => {
    e.preventDefault();
    d.title = titleEl.value.trim();
    const missing = missingFor(d);
    if (missing.length) {
      syncSubmit(form, missing);
      if (!d.title) titleEl.focus();
      return;
    }
    onSubmit(d);
  };
}

// What still has to be filled in before the work can be saved.
function missingFor(d, extra = false) {
  const out = [];
  if (!(d.title || '').trim()) out.push(extra ? 'a name' : 'a title');
  if (!d.due) out.push(extra ? 'a date' : 'a due date');
  if (!extra && !d.classSet) out.push('a class');
  if (!(d.estimate > 0)) out.push('how long it takes');
  return out;
}
const listWords = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
function syncSubmit(form, missing) {
  const btn = form.querySelector('[type="submit"]');
  btn.disabled = missing.length > 0;
  const note = form.querySelector('[data-missing]');
  if (note) note.textContent = missing.length ? `Still needed: ${listWords(missing)}.` : '';
}

// ---------- Extracurricular time ----------
// A smaller form: what it is, how long, and by when. No class, type,
// difficulty or study type. The planner fits it around schoolwork.
const EXTRA_ESTIMATES = [30, 45, 60, 90, 120];
export const blankExtra = () => ({ title: '', due: null, estimate: null, customEst: false, pickOpen: false });

export function renderExtraForm(el, d, { submitLabel = 'Add extracurricular', onSubmit, footer = '' }) {
  const today = todayISO();
  const dueChips = [[today, 'Today'], [addDays(today, 1), 'Tomorrow']];
  const customDue = !!d.due && !dueChips.some(([v]) => v === d.due);
  el.innerHTML = `
    <form class="stack" novalidate>
      <label class="field">
        <span class="sr-only">Activity</span>
        <input class="input" name="title" placeholder="Activity, like piano practice or robotics" value="${esc(d.title)}" maxlength="80" autocomplete="off" enterkeyhint="done">
      </label>
      <div class="field">
        <span class="label">How much time?</span>
        <div class="chips">
          ${EXTRA_ESTIMATES.map((m) => `<button type="button" class="chip" data-xest="${m}" aria-pressed="${!d.customEst && d.estimate === m}">${estLabel(m)}</button>`).join('')}
          <button type="button" class="chip" data-xestother aria-pressed="${d.customEst}">Other</button>
        </div>
        ${d.customEst ? `<div class="row gap" style="margin-top:10px"><input class="input" type="number" inputmode="numeric" name="estmin" min="5" max="600" step="5" value="${d.estimate ?? ''}" placeholder="Minutes" style="max-width:140px"><span class="muted">minutes</span></div>` : ''}
      </div>
      <div class="field">
        <span class="label">Get it done by</span>
        <div class="chips">
          ${dueChips.map(([v, l]) => `<button type="button" class="chip" data-xdue="${v}" aria-pressed="${d.due === v}">${l}</button>`).join('')}
          <button type="button" class="chip" data-xpick aria-pressed="${customDue}">${icon('calendar', '📅', true)} ${customDue ? esc(fmtDate(d.due)) : 'Pick a date'}</button>
        </div>
        ${customDue || d.pickOpen ? `<input class="input" type="date" name="due" value="${d.due || ''}" min="${today}" max="${addDays(today, 365)}" style="margin-top:10px">` : ''}
      </div>
      <div>
        <button type="submit" class="btn soft block">${esc(submitLabel)}</button>
        <p class="hint small muted" data-missing style="margin-top:8px;text-align:center"></p>
      </div>
      ${footer}
    </form>`;

  const form = el.querySelector('form');
  const rerender = () => renderExtraForm(el, d, { submitLabel, onSubmit, footer });
  const sync = () => syncSubmit(form, missingFor(d, true));
  const titleEl = form.querySelector('[name="title"]');
  titleEl.oninput = () => { d.title = titleEl.value; sync(); };
  el.querySelectorAll('[data-xest]').forEach((b) => (b.onclick = () => { d.estimate = +b.dataset.xest; d.customEst = false; rerender(); }));
  el.querySelector('[data-xestother]').onclick = () => { d.customEst = true; rerender(); el.querySelector('[name="estmin"]')?.focus(); };
  if (form.estmin) form.estmin.oninput = () => { const v = parseInt(form.estmin.value, 10); d.estimate = v > 0 ? v : null; sync(); };
  el.querySelectorAll('[data-xdue]').forEach((b) => (b.onclick = () => { d.due = b.dataset.xdue; d.pickOpen = false; rerender(); }));
  el.querySelector('[data-xpick]').onclick = () => {
    d.pickOpen = true; rerender();
    const input = el.querySelector('[name="due"]');
    if (!input) return;
    input.focus();
    try { input.showPicker(); } catch { /* the visible field still works */ }
  };
  const dueEl = form.querySelector('[name="due"]');
  if (dueEl) dueEl.onchange = () => { if (dueEl.value) { d.due = dueEl.value; d.pickOpen = true; rerender(); } };
  form.onsubmit = (e) => {
    e.preventDefault();
    d.title = titleEl.value.trim();
    if (missingFor(d, true).length) return sync();
    onSubmit(d);
  };
  sync();
}

// Guess a study type. Only a suggestion, and it updates live as the
// student types the test name or picks a class.
//  1. Words in the test name that say what kind of test it is win
//     ("Bio vocab quiz" → Memorizing, "History essay test" → Essays).
//  2. Otherwise the class name decides ("Precalc" → Problem solving).
//  3. Otherwise subject words in the test name ("Chem unit 4 test").
const TITLE_HINTS = [
  ['memory', /\bvocab|\bterms?\b|definitions?|flash ?cards?|spelling|memoriz|\bidentif|labeling|diagram labels?/i],
  ['writing', /essay|\bdbq\b|\bfrq\b|short answer|written|writing|analysis|\bleq\b|\bsaq\b/i],
  ['problems', /problem|equations?|word problems|practice set|\bproofs?\b|calculations?/i],
];
const SUBJECTS = [
  ['language', /spanish|french|german|mandarin|chinese|japanese|korean|italian|latin|\basl\b|arabic|portuguese|hebrew|russian|language/i],
  ['problems', /math|algebra|geometry|calc|trig|statistic|\bstats?\b|physics|chem|accounting|comput|coding|program|engineer|finance/i],
  ['writing', /english|\blit\b|literature|composition|rhetoric|\bela\b|writing/i],
  ['memory', /anatomy|vocab|terminology|spelling|periodic/i],
  ['concepts', /bio|history|psych|gov|civics|econ|science|earth|environment|sociology|geography|health|philosophy|law|politic/i],
];
const match = (list, text) => (text ? list.find(([, re]) => re.test(text))?.[0] : null);
export function suggestStudyType(d) {
  const cls = state.classes.find((c) => c.id === d.classId)?.name || '';
  return match(TITLE_HINTS, d.title) || match(SUBJECTS, cls) || match(SUBJECTS, d.title) || 'mixed';
}
export const finalStudyType = (d) => (d.type === 'test' ? d.studyType ?? suggestStudyType(d) : null);

// The study-type picker: chips, with the notes for the chosen one underneath.
export function studyTypeHtml(current, suggested) {
  const t = STUDY_TYPES[current];
  return `
    <div class="field">
      <span class="label">How should you study for it?</span>
      <div class="chips">
        ${Object.values(STUDY_TYPES).map((s) => `<button type="button" class="chip" data-stype="${s.id}" aria-pressed="${s.id === current}">${esc(s.name)}${s.id === suggested && s.id !== 'mixed' ? ' <span class="sugg">Suggested</span>' : ''}</button>`).join('')}
      </div>
      <div class="card soft" style="margin-top:12px">
        <div class="small muted">${esc(t.examples)}</div>
        <ul class="small tips">${t.tips.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        <p class="tiny muted" style="margin-top:8px">Your study blocks will use these steps. You can change this any time.</p>
      </div>
    </div>`;
}

function testTips(d) {
  return `<div data-stwrap>${studyTypeHtml(d.studyType ?? suggestStudyType(d), suggestStudyType(d))}</div>`;
}

// Create or edit a class. Students pick the color.
export function classSheet(cls, onSaved) {
  const draft = cls ? { ...cls } : {
    name: '',
    color: (CLASS_COLORS.find((c) => !state.classes.some((x) => x.color === c.hex)) || CLASS_COLORS[0]).hex,
  };
  const s = openSheet(`
    <h2 class="sheet-title">${cls ? 'Edit class' : 'New class'}</h2>
    <form class="stack-lg">
      <input class="input" name="name" placeholder="Class name, like Biology" value="${esc(draft.name)}" maxlength="40" autocomplete="off">
      <div class="field"><span class="label">Color</span>
        <div class="swatches">${CLASS_COLORS.map((c) => `<button type="button" class="swatch" data-color="${c.hex}" style="background:${c.hex}" aria-label="${c.name}" aria-pressed="${draft.color === c.hex}"></button>`).join('')}</div>
      </div>
      <div class="row gap">
        ${cls ? '<button type="button" class="btn ghost" data-del>Delete</button>' : ''}
        <button type="submit" class="btn primary grow">Save</button>
      </div>
    </form>`);
  const f = s.el.querySelector('form');
  const nameEl = f.querySelector('[name="name"]');
  setTimeout(() => !cls && nameEl.focus(), 250);
  s.el.querySelectorAll('[data-color]').forEach((b) => (b.onclick = () => {
    draft.color = b.dataset.color;
    s.el.querySelectorAll('[data-color]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  }));
  s.el.querySelector('[data-del]')?.addEventListener('click', () => {
    update((st) => {
      st.classes = st.classes.filter((c) => c.id !== cls.id);
      st.assignments.forEach((a) => { if (a.classId === cls.id) a.classId = null; });
    });
    s.close();
    toast('Class deleted. Its work moved to Personal.');
    onSaved && onSaved(null);
  });
  f.onsubmit = (e) => {
    e.preventDefault();
    const name = nameEl.value.trim();
    if (!name) return nameEl.focus();
    let saved;
    update((st) => {
      if (cls) {
        saved = st.classes.find((c) => c.id === cls.id);
        Object.assign(saved, { name, color: draft.color });
      } else {
        saved = { id: uid(), name, color: draft.color };
        st.classes.push(saved);
      }
    });
    s.close();
    onSaved && onSaved(saved);
  };
}
