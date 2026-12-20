// Required first-open survey. About a minute, all taps, "not sure" always allowed.
import { state, update, SLOTS, GRID_START } from '../store.js';
import { PALETTES, applyPalette, nextPalette, paletteById, paletteStrip, paletteLabel, CLASS_COLORS } from '../palettes.js';
import { METHODS, suggestedMethod } from '../science.js';
import { esc, openPage, uid, toMin, fmtTime } from '../util.js';
import { icon } from '../icons.js';

const ACTIVITY_IDEAS = ['Walk', 'Gym', 'Reading', 'Music', 'Drawing', 'Gaming', 'Friends', 'Sports', 'Cooking', 'Shows'];
const BEDTIMES = ['21:30', '22:00', '22:30', '23:00', '23:30', '00:00', '00:30'];
const SCHOOL_START = ['07:00', '07:30', '08:00', '08:30', '09:00'];
const SCHOOL_END = ['14:00', '14:30', '15:00', '15:30', '16:00'];

export function openSurvey(app) {
  const d = {
    palette: paletteById(state.profile.palette).id,
    level: null, schoolStart: null, schoolEnd: null, skipSchool: false,
    chronotype: null, bedtime: null, breakStyle: null,
    activities: new Set(), custom: [],
    classes: [], newName: '', newColor: null,
  };
  const freeColor = () => (CLASS_COLORS.find((c) => !d.classes.some((x) => x.color === c.hex))
    || CLASS_COLORS[d.classes.length % CLASS_COLORS.length]).hex;

  const page = openPage('<div class="page-inner"></div>');
  page.el.classList.add('survey', 'fade');
  const inner = page.el.querySelector('.page-inner');

  const steps = () => [
    'welcome', 'palette', 'level',
    ...(d.level === 'hs' ? ['school'] : []),
    'classes', 'chronotype', 'bedtime', 'breaks', 'activities', 'done',
  ];
  let i = 0;

  const option = (group, value, title, desc, emo) => `
    <button type="button" class="option" data-${group}="${value}" aria-pressed="${d[group] === value}">
      <span class="emo" aria-hidden="true">${emo}</span>
      <span><span class="t">${title}</span>${desc ? `<br><span class="d">${desc}</span>` : ''}</span>
    </button>`;

  function stepHtml(name) {
    switch (name) {
      case 'welcome': return {
        body: `
          <img class="welcome-mark mark-base" src="icons/icon.svg" alt=""><img class="welcome-mark mark-loud" src="icons/mark-loud.svg" alt=""><img class="welcome-mark mark-cartoon" src="icons/mark-cartoon.svg" alt="">
          <h1>Hi, I'm Cadence.</h1>
          <p class="lead">A calm planner that builds your study schedule using what research says actually works.</p>
          <p class="lead">Let's set things up. It takes about a minute, and you can change any answer later.</p>`,
        next: 'Let\'s start', ok: true,
      };
      case 'palette': {
        const p = paletteById(d.palette);
        return {
          body: `
            <h1>Pick a look</h1>
            <p class="lead">Tap the card to try another palette. You can change it later in Me.</p>
            <div class="card preview-card" data-cycle role="button" aria-label="Try the next palette">
              <div class="pv-head"><strong>${esc(paletteLabel(p))}</strong>
                <span class="row" style="gap:4px">${paletteStrip(p.id).map((c) => `<span style="width:14px;height:14px;border-radius:50%;background:${c}"></span>`).join('')}</span></div>
              <div class="card now-card" style="padding:12px 14px"><div class="eyebrow">Now · until 4:40 PM</div><div class="title" style="font-weight:600;margin-top:2px">History essay</div></div>
              <div class="blk break" style="margin-top:8px"><div class="body"><div class="title">Break · 10m</div><div class="meta">Step outside for a minute</div></div></div>
              <div class="blk free" style="margin-top:8px"><div class="body"><div class="title">Free time · 1h</div><div class="meta">Maybe: Walk, Reading</div></div></div>
              <button type="button" class="btn primary block pv-btn" tabindex="-1">Build my schedule</button>
            </div>
            <div class="pal-dots">${PALETTES.map((x) => `<span class="${x.id === d.palette ? 'on' : ''}"></span>`).join('')}</div>`,
          ok: true,
        };
      }
      case 'level': return {
        body: `<h1>Where are you in school?</h1>
          <p class="lead">This sets sensible defaults.</p>
          <div class="options">
            ${option('level', 'hs', 'High school', '', icon('backpack', '🎒'))}
            ${option('level', 'college', 'College', '', icon('gradcap', '🎓'))}
            ${option('level', 'other', 'Something else', '', icon('books', '📚'))}
          </div>`,
        ok: !!d.level,
      };
      case 'school': return {
        body: `<h1>When is school?</h1>
          <p class="lead">Cadence keeps these hours free on weekdays. You can fine-tune on the weekly grid later.</p>
          <div class="section-title">Starts</div>
          <div class="chips">${SCHOOL_START.map((t) => `<button type="button" class="chip" data-ss="${t}" aria-pressed="${d.schoolStart === t}">${fmtTime(toMin(t))}</button>`).join('')}</div>
          <div class="section-title">Ends</div>
          <div class="chips">${SCHOOL_END.map((t) => `<button type="button" class="chip" data-se="${t}" aria-pressed="${d.schoolEnd === t}">${fmtTime(toMin(t))}</button>`).join('')}</div>
          <div style="margin-top:18px"><button type="button" class="chip" data-skipschool aria-pressed="${d.skipSchool}">Not sure, I'll set it later</button></div>`,
        ok: d.skipSchool || (d.schoolStart && d.schoolEnd),
      };
      case 'classes': {
        if (!d.newColor) d.newColor = freeColor();
        return {
          body: `<h1>What classes are you taking?</h1>
            <p class="lead">Each class gets a color so you can spot its work at a glance. You can change these later in Me.</p>
            ${d.classes.length ? `<div class="chips" style="margin-top:22px">${d.classes.map((c, k) => `<button type="button" class="chip" data-delcls="${k}" aria-label="Remove ${esc(c.name)}"><span class="dot" style="background:${c.color}"></span>${esc(c.name)}<span class="x" aria-hidden="true">×</span></button>`).join('')}</div>` : ''}
            <form class="card stack" data-classform style="margin-top:18px">
              <input class="input" name="cname" placeholder="Class name, like Biology" maxlength="40" autocomplete="off" value="${esc(d.newName)}" enterkeyhint="done">
              <div class="swatches">${CLASS_COLORS.map((c) => `<button type="button" class="swatch" data-newcolor="${c.hex}" style="background:${c.hex}" aria-label="${c.name}" aria-pressed="${d.newColor === c.hex}"></button>`).join('')}</div>
              <button type="submit" class="btn soft block">Add class</button>
            </form>`,
          next: d.classes.length ? 'Next' : 'Skip for now', ok: true,
        };
      }
      case 'chronotype': return {
        body: `<h1>When does your brain work best?</h1>
          <p class="lead">Cadence times your hardest work to your sharpest hours.</p>
          <div class="options">
            ${option('chronotype', 'morning', 'Morning person', 'Sharper earlier in the day', icon('sunrise', '🌅'))}
            ${option('chronotype', 'evening', 'Night person', 'Sharper later in the day', icon('moon', '🌙'))}
            ${option('chronotype', 'between', 'Somewhere in between', '', icon('cloudsun', '⛅'))}
            ${option('chronotype', 'unsure', 'Not sure', 'That\'s fine. We\'ll use the middle setting.', icon('question', '🤷'))}
          </div>`,
        ok: !!d.chronotype,
      };
      case 'bedtime': {
        if (!d.bedtime) d.bedtime = d.level === 'college' ? '23:30' : '22:30';
        return {
          body: `<h1>When do you usually go to bed?</h1>
            <p class="lead">Cadence never schedules work in the 30 minutes before bed. Teens need 8 to 10 hours of sleep.</p>
            <div class="chips" style="margin-top:22px">${BEDTIMES.map((t) => `<button type="button" class="chip" data-bed="${t}" aria-pressed="${d.bedtime === t}">${fmtTime(toMin(t))}</button>`).join('')}</div>`,
          ok: true,
        };
      }
      case 'breaks': return {
        body: `<h1>How do you like your breaks?</h1>
          <p class="lead">This picks your starting study method. You can switch any day.</p>
          <div class="options">
            ${option('breakStyle', 'short', 'Short and frequent', 'Like 25 minutes on, 5 off', icon('timer', '⏱️'))}
            ${option('breakStyle', 'long', 'Fewer and longer', 'Like 50 minutes on, 10 off', icon('leaf', '🧘'))}
            ${option('breakStyle', 'unsure', 'Not sure', 'Start with a balanced mix', icon('question', '🤷'))}
          </div>
          ${d.breakStyle ? `<div class="card soft" style="margin-top:16px"><strong>Suggested: ${METHODS[suggestedMethod(d.breakStyle)].name}</strong><p class="small muted" style="margin-top:4px">${METHODS[suggestedMethod(d.breakStyle)].tagline}</p></div>` : ''}`,
        ok: !!d.breakStyle,
      };
      case 'activities': {
        const all = [...ACTIVITY_IDEAS, ...d.custom];
        return {
          body: `<h1>What do you like doing in free time?</h1>
            <p class="lead">Cadence suggests these for longer breaks and free time. Optional.</p>
            <div class="chips" style="margin-top:22px">${all.map((a) => `<button type="button" class="chip" data-act="${esc(a)}" aria-pressed="${d.activities.has(a)}">${esc(a)}</button>`).join('')}</div>
            <form class="row gap" data-customform style="margin-top:16px">
              <input class="input grow" name="c" placeholder="Add your own" maxlength="30" autocomplete="off">
              <button class="btn soft" type="submit">Add</button>
            </form>`,
          ok: true,
        };
      }
      case 'done': return {
        body: `<h1>You're all set.</h1>
          <p class="lead">Two quick things make your first plan much better:</p>
          <div class="options">
            <button type="button" class="option" data-finish="routine"><span class="emo">${icon('calendar', '🗓️')}</span><span><span class="t">Set up my week</span><br><span class="d">Mark class, job and practice times</span></span></button>
            <button type="button" class="option" data-finish="add"><span class="emo">${icon('pencil', '✏️')}</span><span><span class="t">Add my first assignment</span><br><span class="d">Title and due date is enough</span></span></button>
          </div>`,
        next: 'Go to Today', ok: true, finish: 'today',
      };
    }
  }

  function render() {
    const list = steps();
    const name = list[i];
    const s = stepHtml(name);
    const showProgress = name !== 'welcome' && name !== 'done';
    inner.innerHTML = `
      ${showProgress ? `<div class="progress" aria-hidden="true">${list.slice(1, -1).map((_, k) => `<span class="${k < i ? 'on' : ''}"></span>`).join('')}</div>` : ''}
      <div>${s.body}</div>
      <div class="foot">
        ${i > 0 && name !== 'done' ? '<button type="button" class="btn ghost" data-back>Back</button>' : ''}
        <button type="button" class="btn primary grow" data-next ${s.ok ? '' : 'disabled'}>${s.next || 'Next'}</button>
      </div>`;
    bind(name, s);
  }

  function bind(name, s) {
    const q = (sel) => inner.querySelectorAll(sel);
    q('[data-back]').forEach((b) => (b.onclick = () => { i--; render(); }));
    q('[data-next]').forEach((b) => (b.onclick = () => {
      if (s.finish) return finish(s.finish);
      // A class name typed but not added yet still counts.
      const pending = name === 'classes' && d.newName.trim();
      if (pending && !d.classes.some((c) => c.name.toLowerCase() === pending.toLowerCase())) {
        d.classes.push({ name: pending, color: d.newColor });
        d.newName = '';
      }
      i++; render(); page.el.scrollTo(0, 0);
    }));
    q('[data-cycle]').forEach((b) => (b.onclick = () => {
      d.palette = nextPalette(d.palette).id; applyPalette(d.palette); render();
    }));
    for (const g of ['level', 'chronotype', 'breakStyle']) {
      q(`[data-${g.toLowerCase()}]`).forEach((b) => (b.onclick = () => { d[g] = b.dataset[g.toLowerCase()]; render(); }));
    }
    // data-breakstyle attribute maps to dataset.breakstyle
    q('[data-breakstyle]').forEach((b) => (b.onclick = () => { d.breakStyle = b.dataset.breakstyle; render(); }));
    q('[data-ss]').forEach((b) => (b.onclick = () => { d.schoolStart = b.dataset.ss; d.skipSchool = false; render(); }));
    q('[data-se]').forEach((b) => (b.onclick = () => { d.schoolEnd = b.dataset.se; d.skipSchool = false; render(); }));
    q('[data-skipschool]').forEach((b) => (b.onclick = () => { d.skipSchool = !d.skipSchool; render(); }));
    q('[data-bed]').forEach((b) => (b.onclick = () => { d.bedtime = b.dataset.bed; render(); }));
    q('[data-act]').forEach((b) => (b.onclick = () => {
      const a = b.dataset.act;
      d.activities.has(a) ? d.activities.delete(a) : d.activities.add(a);
      render();
    }));
    q('[data-customform]').forEach((f) => (f.onsubmit = (e) => {
      e.preventDefault();
      const v = f.c.value.trim();
      if (v && !d.custom.includes(v) && !ACTIVITY_IDEAS.includes(v)) d.custom.push(v);
      if (v) d.activities.add(v);
      render();
    }));
    q('[data-classform]').forEach((f) => {
      const inp = f.querySelector('[name="cname"]');
      inp.oninput = () => (d.newName = inp.value);
      f.onsubmit = (e) => {
        e.preventDefault();
        const name = inp.value.trim();
        if (!name) return inp.focus();
        if (!d.classes.some((c) => c.name.toLowerCase() === name.toLowerCase())) d.classes.push({ name, color: d.newColor });
        d.newName = '';
        d.newColor = freeColor();
        render();
        inner.querySelector('[name="cname"]')?.focus();
      };
    });
    q('[data-newcolor]').forEach((b) => (b.onclick = () => { d.newColor = b.dataset.newcolor; render(); }));
    q('[data-delcls]').forEach((b) => (b.onclick = () => { d.classes.splice(+b.dataset.delcls, 1); d.newColor = freeColor(); render(); }));
    q('[data-finish]').forEach((b) => (b.onclick = () => finish(b.dataset.finish)));
  }

  function finish(where) {
    update((st) => {
      Object.assign(st.profile, {
        surveyDone: true,
        palette: d.palette,
        level: d.level,
        chronotype: d.chronotype === 'unsure' ? 'between' : d.chronotype,
        bedtime: d.bedtime || '22:30',
        breakStyle: d.breakStyle,
        method: suggestedMethod(d.breakStyle),
      });
      st.activities = [...d.activities].map((name) => ({ id: uid(), name }));
      st.classes = d.classes.map((c) => ({ id: uid(), name: c.name, color: c.color }));
      if (d.level === 'hs' && !d.skipSchool && d.schoolStart && d.schoolEnd) {
        const a = Math.max(0, (toMin(d.schoolStart) - GRID_START) / 30);
        const b = Math.min(SLOTS, (toMin(d.schoolEnd) - GRID_START) / 30);
        for (let day = 1; day <= 5; day++) {
          for (let s = a; s < b; s++) st.routine[day][s] = 'school';
        }
      }
    });
    page.close();
    if (where === 'routine') app.go('me', { openRoutine: true });
    else app.go(where);
  }

  render();
}
