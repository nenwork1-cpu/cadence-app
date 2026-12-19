// Add tab: a whole page just for entering work.
import { update, newAssignment } from '../store.js';
import { uid, toast, fmtDue } from '../util.js';
import { renderTaskForm, blankDraft, finalDifficulty, finalPriority, finalStudyType, rememberClass } from './taskform.js';

let draft = null; // kept while switching tabs so nothing typed is lost

export function render(root, app) {
  if (!draft) draft = blankDraft();
  root.innerHTML = `
    <header class="page-head">
      <h1>Add work</h1>
      <p class="sub">Title and due date are all you need.</p>
    </header>
    <div class="card"><div data-form></div></div>`;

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
      rememberClass(d.classId);
      draft = blankDraft();
      render(root, app);
      toast(`Added · ${fmtDue(a.due)}`, { label: 'See Today', run: () => app.go('today') });
      root.querySelector('[name="title"]')?.focus();
    },
  });
}
