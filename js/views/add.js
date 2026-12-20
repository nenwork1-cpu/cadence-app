// Add tab: a whole page just for entering work, plus a smaller, optional
// section underneath for extracurricular time.
import { update, newAssignment } from '../store.js';
import { uid, toast, fmtDue } from '../util.js';
import {
  renderTaskForm, blankDraft, finalDifficulty, finalPriority, finalStudyType,
  renderExtraForm, blankExtra,
} from './taskform.js';

// Kept while switching tabs so nothing typed is lost.
let draft = null;
let extra = null;
let extraOpen = false;

export function render(root, app) {
  if (!draft) draft = blankDraft();
  if (!extra) extra = blankExtra();
  root.innerHTML = `
    <header class="page-head">
      <h1>Add work</h1>
      <p class="sub">Title, due date, class and length are required.</p>
    </header>
    <div class="card"><div data-form></div></div>

    <details class="card extra-card" data-extra ${extraOpen ? 'open' : ''}>
      <summary>
        <span class="grow"><strong>Extracurricular time</strong><br>
        <span class="small muted">Optional. Practice, rehearsal, a club project. Cadence fits it around your schoolwork.</span></span>
        <span class="extra-plus" aria-hidden="true">+</span>
      </summary>
      <div data-xform style="margin-top:16px"></div>
    </details>`;

  renderTaskForm(root.querySelector('[data-form]'), draft, {
    submitLabel: 'Add to my list',
    onSubmit: (d) => {
      const a = newAssignment({
        id: uid(),
        title: d.title,
        type: d.type,
        classId: d.classId,
        due: d.due,
        estimate: d.estimate,
        difficulty: finalDifficulty(d),
        priority: finalPriority(d),
        studyType: finalStudyType(d),
      });
      update((st) => st.assignments.push(a), { workChanged: true });
      draft = blankDraft();
      render(root, app);
      toast(`Added · ${fmtDue(a.due)}`, { label: 'See Today', run: () => app.go('today') });
      root.querySelector('[name="title"]')?.focus();
    },
  });

  const det = root.querySelector('[data-extra]');
  det.ontoggle = () => { extraOpen = det.open; };
  renderExtraForm(root.querySelector('[data-xform]'), extra, {
    onSubmit: (d) => {
      const a = newAssignment({
        id: uid(), title: d.title, type: 'extra', classId: null,
        due: d.due, estimate: d.estimate, difficulty: 1, priority: 'normal',
      });
      update((st) => st.assignments.push(a), { workChanged: true });
      extra = blankExtra();
      extraOpen = false;
      render(root, app);
      toast(`Added · ${fmtDue(a.due)}`, { label: 'See Today', run: () => app.go('today') });
    },
  });
}
