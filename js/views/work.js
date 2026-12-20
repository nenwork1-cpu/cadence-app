// Work tab: everything entered, with status.
import { state, update, classById, assignmentById } from '../store.js';
import { PERSONAL_COLOR, EXTRA_COLOR } from '../palettes.js';
import { esc, todayISO, daysBetween, fmtDue, fmtDur, openSheet, toast, confirmSheet } from '../util.js';
import { renderTaskForm, renderExtraForm, draftFrom, finalDifficulty, finalPriority, finalStudyType } from './taskform.js';
import { estimateOf } from '../scheduler.js';
import { icon } from '../icons.js';

let view = 'active';   // 'active' | 'done'
let filter = 'all';    // 'all' | 'personal' | classId

const STATUS = { todo: 'Not started', doing: 'In progress', done: 'Completed' };
const DIFF = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
const PR = { high: 0, normal: 1, low: 2 };

export const colorOf = (a) => (a.type === 'extra' ? EXTRA_COLOR : classById(a.classId)?.color || PERSONAL_COLOR);
export const groupName = (a) => (a.type === 'extra' ? 'Extracurricular' : classById(a.classId)?.name || 'Personal');

export function taskRow(a) {
  const n = daysBetween(todayISO(), a.due);
  const dueCls = a.status === 'done' ? '' : n < 0 ? 'due-late' : n <= 1 ? 'due-soon' : '';
  const dueIcon = a.status !== 'done' && n < 0 ? icon('warning', '⚠︎', true) + ' ' : '';
  return `
    <div class="task ${a.status === 'done' ? 'done' : ''}" data-id="${a.id}">
      <span class="bar" style="background:${colorOf(a)}"></span>
      <div class="body" data-open="${a.id}" role="button" tabindex="0">
        <div class="title">${a.type === 'test' ? icon('note', '📝', true) + ' ' : a.type === 'extra' ? icon('target', '🎯', true) + ' ' : ''}${esc(a.title)}</div>
        <div class="meta">
          <span class="${dueCls}">${dueIcon}${a.status === 'done' ? 'Completed' : fmtDue(a.due)}</span>
          <span>${esc(groupName(a))}</span>
          ${a.status !== 'done' ? `<span>${fmtDur(estimateOf(a))}${a.estimate == null ? '?' : ''}</span>` : ''}
          ${a.status === 'doing' ? '<span class="badge st-doing">In progress</span>' : ''}
        </div>
      </div>
      <button type="button" class="check" role="checkbox" aria-checked="${a.status === 'done'}" aria-label="Mark ${esc(a.title)} completed" data-check="${a.id}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
      </button>
    </div>`;
}

export function bindTaskRows(root, rerender) {
  root.querySelectorAll('[data-open]').forEach((b) => {
    b.onclick = () => openTaskSheet(b.dataset.open, rerender);
    b.onkeydown = (e) => { if (e.key === 'Enter') b.click(); };
  });
  root.querySelectorAll('[data-check]').forEach((b) => (b.onclick = () => toggleDone(b.dataset.check, rerender)));
}

export function toggleDone(id, rerender) {
  const a = assignmentById(id);
  if (!a) return;
  const prev = a.status;
  const next = prev === 'done' ? (a.progress > 0 ? 'doing' : 'todo') : 'done';
  update((st) => {
    const x = st.assignments.find((y) => y.id === id);
    x.status = next;
    x.completedAt = next === 'done' ? Date.now() : null;
  }, { workChanged: true });
  rerender();
  if (next === 'done') {
    toast('Nice, that\'s done.', {
      label: 'Undo',
      run: () => {
        update((st) => { const x = st.assignments.find((y) => y.id === id); x.status = prev; x.completedAt = null; }, { workChanged: true });
        rerender();
      },
    });
  }
}

export function openTaskSheet(id, rerender) {
  const a = assignmentById(id);
  if (!a) return;
  const d = draftFrom(a);
  const s = openSheet(`
    <h2 class="sheet-title">Edit</h2>
    <div class="seg" role="group" aria-label="Status" style="margin-bottom:8px">
      ${Object.entries(STATUS).map(([k, l]) => `<button type="button" data-status="${k}" aria-pressed="${a.status === k}">${l}</button>`).join('')}
    </div>
    ${a.progress > 0 ? `<p class="small muted" style="margin:0 4px 14px">You've logged ${fmtDur(a.progress)} on this so far.</p>` : '<div style="height:10px"></div>'}
    <div data-form></div>`);

  let status = a.status;
  s.el.querySelectorAll('[data-status]').forEach((b) => (b.onclick = () => {
    status = b.dataset.status;
    s.el.querySelectorAll('[data-status]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  }));

  const isExtra = a.type === 'extra';
  (isExtra ? renderExtraForm : renderTaskForm)(s.el.querySelector('[data-form]'), d, {
    submitLabel: 'Save changes',
    footer: '<button type="button" class="btn text block" data-delete style="color:var(--late)">Delete</button>',
    onSubmit: (dd) => {
      update((st) => {
        const x = st.assignments.find((y) => y.id === id);
        Object.assign(x, {
          ...(isExtra
            ? { title: dd.title, due: dd.due, estimate: dd.estimate }
            : {
              title: dd.title, type: dd.type, classId: dd.classId, due: dd.due,
              estimate: dd.estimate, difficulty: finalDifficulty(dd), priority: finalPriority(dd),
              studyType: finalStudyType(dd),
            }),
          status, completedAt: status === 'done' ? (x.completedAt || Date.now()) : null,
        });
      }, { workChanged: true });
      s.close();
      rerender();
      toast('Saved');
    },
  });
  s.el.querySelector('[data-delete]').onclick = () => {
    confirmSheet('Delete this?', `"${a.title}" will be removed from your list.`, 'Delete', () => {
      update((st) => { st.assignments = st.assignments.filter((y) => y.id !== id); }, { workChanged: true });
      s.close();
      rerender();
      toast('Deleted');
    }, { danger: true });
  };
}

export function render(root, app) {
  const rerender = () => render(root, app);
  if (filter !== 'all' && filter !== 'personal' && filter !== 'extra' && !classById(filter)) filter = 'all';
  const hasExtra = state.assignments.some((a) => a.type === 'extra');
  const today = todayISO();
  const match = (a) => filter === 'all'
    || (filter === 'extra' ? a.type === 'extra'
      : filter === 'personal' ? a.classId == null && a.type !== 'extra' : a.classId === filter);
  const active = state.assignments.filter((a) => a.status !== 'done' && match(a))
    .sort((x, y) => x.due.localeCompare(y.due) || (PR[x.priority] ?? 1) - (PR[y.priority] ?? 1));
  const done = state.assignments.filter((a) => a.status === 'done' && match(a))
    .sort((x, y) => (y.completedAt || 0) - (x.completedAt || 0));
  const totalActive = state.assignments.filter((a) => a.status !== 'done').length;

  const groups = [
    ['Late', (a) => daysBetween(today, a.due) < 0],
    ['Today', (a) => daysBetween(today, a.due) === 0],
    ['Tomorrow', (a) => daysBetween(today, a.due) === 1],
    ['This week', (a) => { const n = daysBetween(today, a.due); return n > 1 && n <= 7; }],
    ['Later', (a) => daysBetween(today, a.due) > 7],
  ];

  let body = '';
  if (view === 'active') {
    if (!active.length) {
      body = `<div class="empty"><h3>${totalActive ? 'Nothing here' : 'All clear'}</h3>
        <p>${totalActive ? 'No work in this class.' : 'Add assignments in the Add tab and they\'ll show up here.'}</p>
        ${totalActive ? '' : '<button type="button" class="btn soft" style="margin-top:14px" data-goadd>Add work</button>'}</div>`;
    } else {
      for (const [label, test] of groups) {
        const items = active.filter(test);
        if (!items.length) continue;
        body += `<div class="section-title">${label}</div>${items.map(taskRow).join('')}`;
      }
    }
  } else {
    body = done.length
      ? `<div style="margin-top:14px">${done.map(taskRow).join('')}</div>`
      : '<div class="empty"><h3>Nothing completed yet</h3><p>Finished work lands here.</p></div>';
  }

  root.innerHTML = `
    <header class="page-head">
      <h1>Your work</h1>
      <p class="sub">${totalActive} to do · ${state.assignments.length - totalActive} completed</p>
    </header>
    <div class="seg" role="group" aria-label="Show">
      <button type="button" data-view="active" aria-pressed="${view === 'active'}">To do</button>
      <button type="button" data-view="done" aria-pressed="${view === 'done'}">Completed</button>
    </div>
    ${state.classes.length || hasExtra ? `
      <div class="chips" style="margin-top:14px">
        <button type="button" class="chip" data-filter="all" aria-pressed="${filter === 'all'}">All</button>
        <button type="button" class="chip" data-filter="personal" aria-pressed="${filter === 'personal'}"><span class="dot" style="background:${PERSONAL_COLOR}"></span>Personal</button>
        ${state.classes.map((c) => `<button type="button" class="chip" data-filter="${c.id}" aria-pressed="${filter === c.id}"><span class="dot" style="background:${c.color}"></span>${esc(c.name)}</button>`).join('')}
        ${hasExtra ? `<button type="button" class="chip" data-filter="extra" aria-pressed="${filter === 'extra'}"><span class="dot" style="background:${EXTRA_COLOR}"></span>Extracurricular</button>` : ''}
      </div>` : ''}
    ${body}`;

  root.querySelectorAll('[data-view]').forEach((b) => (b.onclick = () => { view = b.dataset.view; rerender(); }));
  root.querySelectorAll('[data-filter]').forEach((b) => (b.onclick = () => { filter = b.dataset.filter; rerender(); }));
  root.querySelector('[data-goadd]')?.addEventListener('click', () => app.go('add'));
  bindTaskRows(root, rerender);
}
