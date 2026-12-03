// Undo and redo in the editor (history.js).

import assert from "node:assert/strict";
import test from "node:test";
import { startHistory, withHistory } from "./history.js";

type Page = { blocks: { id: string; x: number }[]; selectedId: string | null };
type Action = { type: string; id?: string; x?: number; time?: number };

// a tiny page reducer: move a block, select one, remove one
function reducer(page: Page, action: Action): Page {
  if (action.type === "MOVE") return { ...page, blocks: page.blocks.map((b) => (b.id === action.id ? { ...b, x: action.x! } : b)) };
  if (action.type === "UPDATE_FRAME") return { ...page, blocks: page.blocks.map((b) => (b.id === action.id ? { ...b, x: action.x! } : b)) };
  if (action.type === "SELECT_BLOCK") return { ...page, selectedId: action.id ?? null };
  if (action.type === "REMOVE") return { ...page, blocks: page.blocks.filter((b) => b.id !== action.id) };
  return page;
}
const history = withHistory(reducer);
const page: Page = { blocks: [{ id: "a", x: 0 }, { id: "b", x: 0 }], selectedId: null };
const run = (actions: Action[]) => actions.reduce(history, startHistory(page));
const xOf = (state: { present: Page }, id: string) => state.present.blocks.find((b) => b.id === id)?.x;

test("undo puts the page back, redo brings the change again", () => {
  let state = run([{ type: "MOVE", id: "a", x: 10 }, { type: "MOVE", id: "a", x: 20 }]);
  state = history(state, { type: "UNDO" });
  assert.equal(xOf(state, "a"), 10);
  state = history(state, { type: "UNDO" });
  assert.equal(xOf(state, "a"), 0);
  assert.equal(history(state, { type: "UNDO" }), state, "nothing more to undo");
  state = history(state, { type: "REDO" });
  assert.equal(xOf(state, "a"), 10);
});

test("a drag is one step, but two drags apart are two", () => {
  let state = run([
    { type: "UPDATE_FRAME", id: "a", x: 1, time: 1000 },
    { type: "UPDATE_FRAME", id: "a", x: 2, time: 1016 },
    { type: "UPDATE_FRAME", id: "a", x: 3, time: 1032 },
    { type: "UPDATE_FRAME", id: "a", x: 9, time: 5000 },
  ]);
  state = history(state, { type: "UNDO" });
  assert.equal(xOf(state, "a"), 3);
  state = history(state, { type: "UNDO" });
  assert.equal(xOf(state, "a"), 0);
});

test("moving another element is a step of its own", () => {
  let state = run([
    { type: "UPDATE_FRAME", id: "a", x: 1, time: 1000 },
    { type: "UPDATE_FRAME", id: "b", x: 1, time: 1010 },
  ]);
  state = history(state, { type: "UNDO" });
  assert.equal(xOf(state, "b"), 0);
  assert.equal(xOf(state, "a"), 1);
});

test("selecting isn't a step, and a new change drops the redo", () => {
  let state = run([{ type: "MOVE", id: "a", x: 10 }, { type: "SELECT_BLOCK", id: "b" }]);
  assert.equal(state.past.length, 1);
  state = history(state, { type: "UNDO" });
  assert.equal(state.present.selectedId, "b", "keeps what's selected");
  state = history(state, { type: "MOVE", id: "b", x: 5 });
  assert.equal(history(state, { type: "REDO" }), state, "nothing to redo");
});

test("an action's own `at` (where to add) is left alone", () => {
  const seen: Action[] = [];
  const spy = withHistory((page: Page, action: Action) => (seen.push(action), { ...page, blocks: [...page.blocks] }));
  spy(startHistory(page), { type: "ADD", at: { x: 1, y: 2 } } as unknown as Action);
  assert.deepEqual((seen[0] as unknown as { at: unknown }).at, { x: 1, y: 2 });
});

test("a removed element comes back", () => {
  let state = run([{ type: "REMOVE", id: "b" }]);
  state = history(state, { type: "UNDO" });
  assert.deepEqual(state.present.blocks.map((b: { id: string }) => b.id), ["a", "b"]);
});
