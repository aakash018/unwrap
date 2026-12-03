// history — undo and redo for the editor (founder, 1 Dec 2026: "ctrl z should
// undo"). Wraps a reducer so it remembers the pages before (and, after an
// undo, after) the one being edited.
//
// State: { past: [page…], present: page, future: [page…], last: { key, time } }
//
// Two extra actions:
//   { type: 'UNDO' }   back one step (the page as it was before the last change)
//   { type: 'REDO' }   forward again, after an undo
//
// What counts as one step:
//   • selecting something isn't a step (nothing on the page changed);
//   • a run of the same small change to the same element, each within a
//     moment of the last (a drag, a resize, typing, nudging with the arrows),
//     is ONE step, so one undo puts it back where it was before the run;
//   • anything else is a step of its own.
// Making a new change after undoing drops what could have been redone.
// At most LIMIT steps are kept.

const LIMIT = 100;
const RUN = 1200; // ms: a change this soon after the last one of its kind joins it
const RUNS = new Set(['UPDATE_FRAME', 'UPDATE_BLOCK', 'SET_OPENING', 'SET_BACKGROUND']);

// The state to start editing `page` with: nothing to undo yet.
export const startHistory = (page) => ({ past: [], present: page, future: [], last: null });

// Changes that may join a run: what they change, as one string.
const keyOf = (action) => (RUNS.has(action.type) ? `${action.type}:${action.id ?? ''}:${action.layout ?? ''}` : null);

// `reducer(page, action)` with undo and redo. Actions may carry `time` (when,
// in ms; the editor adds it), so a run is recognised. (Not `at`: ADD_BLOCK's
// `at` is where the new element goes.)
export function withHistory(reducer) {
  return function history(state, action) {
    const { past, present, future } = state;

    if (action.type === 'UNDO') {
      if (!past.length) return state;
      // (keep what's selected now, if it's still on that page)
      const before = past[past.length - 1];
      return { past: past.slice(0, -1), present: keepSelection(before, present), future: [present, ...future], last: null };
    }
    if (action.type === 'REDO') {
      if (!future.length) return state;
      return { past: [...past, present], present: keepSelection(future[0], present), future: future.slice(1), last: null };
    }

    const next = reducer(present, action);
    if (next === present) return state;
    if (action.type === 'SELECT_BLOCK') return { ...state, present: next };

    const key = keyOf(action);
    const time = action.time ?? 0;
    const joins = key && state.last?.key === key && time - state.last.time < RUN;
    return {
      past: joins ? past : [...past, present].slice(-LIMIT),
      present: next,
      future: [],
      last: key ? { key, time } : null,
    };
  };
}

// `page` with the selection of `now`, if that element is on it.
function keepSelection(page, now) {
  const id = now.selectedId;
  return page.blocks.some((block) => block.id === id) ? { ...page, selectedId: id } : page;
}
