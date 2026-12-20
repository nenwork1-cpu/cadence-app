// All app data lives in this one object, saved to the device (localStorage).
// Nothing is ever sent to a server.
import { todayISO, addDays, daysBetween } from './util.js';

const KEY = 'cadence.v1';
export const SLOTS = 36;          // weekly grid: 30-minute slots
export const GRID_START = 6 * 60; // from 6:00 AM to midnight

export const ROUTINE_LABELS = {
  school: { name: 'School / class', short: 'Class' },
  work: { name: 'Job', short: 'Job' },
  practice: { name: 'Sports / practice', short: 'Practice' },
  other: { name: 'Other', short: 'Other' },
};

const emptyRoutine = () => {
  const r = {};
  for (let d = 0; d < 7; d++) r[d] = Array(SLOTS).fill(null);
  return r;
};

export function defaultState() {
  return {
    version: 1,
    profile: {
      surveyDone: false,
      level: null,          // 'hs' | 'college' | 'other'
      chronotype: null,     // 'morning' | 'evening' | 'between'
      bedtime: '22:30',
      breakStyle: null,     // 'short' | 'long' | 'unsure'
      palette: 'cartoon',
      method: 'balanced',   // default study method
    },
    classes: [],            // { id, name, color }
    assignments: [],        // see newAssignment()
    routine: emptyRoutine(),// { 0..6: [label|null x SLOTS] }
    oneOffs: [],            // { id, date, start, end, label }
    activities: [],         // { id, name }
    plans: {},              // { 'YYYY-MM-DD': plan }
    checkins: {},           // { assignmentId: 'YYYY-MM-DD' } last day "Not yet" was answered
    workChangedAt: 0,       // used to tell when a plan is out of date
  };
}

export function newAssignment(fields) {
  return {
    id: fields.id,
    title: '',
    type: 'assignment',     // 'assignment' | 'test' | 'extra' (extracurricular time)
    classId: null,          // null = personal (always null for 'extra')
    due: addDays(todayISO(), 1),
    estimate: null,         // minutes
    difficulty: null,       // 1 easy, 2 medium, 3 hard
    priority: 'normal',     // 'low' | 'normal' | 'high'
    status: 'todo',         // 'todo' | 'doing' | 'done'
    progress: 0,            // minutes of finished blocks
    deferUntil: null,       // pushed out of plans before this date
    studyType: null,        // tests only: key of STUDY_TYPES
    createdAt: Date.now(),
    completedAt: null,
    ...fields,
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const saved = JSON.parse(raw);
    return migrate(saved);
  } catch (e) {
    console.warn('Could not read saved data, starting fresh', e);
    return defaultState();
  }
}

// Fill in anything missing so older saves keep working.
function migrate(saved) {
  const base = defaultState();
  const s = { ...base, ...saved, profile: { ...base.profile, ...(saved.profile || {}) } };
  if (!s.routine) s.routine = emptyRoutine();
  for (let d = 0; d < 7; d++) {
    if (!Array.isArray(s.routine[d]) || s.routine[d].length !== SLOTS) s.routine[d] = Array(SLOTS).fill(null);
  }
  if (!s.checkins || typeof s.checkins !== 'object') s.checkins = {};
  // Drop plans older than two weeks.
  const today = todayISO();
  for (const k of Object.keys(s.plans || {})) {
    if (daysBetween(k, today) > 14) delete s.plans[k];
  }
  return s;
}

export let state = load();
const listeners = new Set();

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Save failed', e);
  }
}

// Change state, save, and notify. `fn` mutates the draft directly.
export function update(fn, { workChanged = false } = {}) {
  fn(state);
  if (workChanged) state.workChangedAt = Date.now();
  save();
  listeners.forEach((l) => l());
}
export const subscribe = (l) => (listeners.add(l), () => listeners.delete(l));

export function replaceState(next) {
  state = migrate(next);
  save();
  listeners.forEach((l) => l());
}

export function resetAll() {
  localStorage.removeItem(KEY);
  state = defaultState();
  save();
}

// Ask the browser not to clear our storage (helps on iPhone home-screen apps).
export function requestPersistence() {
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }
}

export const classById = (id) => state.classes.find((c) => c.id === id) || null;
export const assignmentById = (id) => state.assignments.find((a) => a.id === id) || null;
