import test from "node:test";
import assert from "node:assert/strict";
import { simulate } from "../src/trace.ts";
const ids = (r) => r.output.map((t) => t.id).join("");
test("switch cancels active work at the next arrival", () => {
  const r = simulate("switchMap");
  assert.equal(ids(r), "C");
  assert.deepEqual(
    r.tasks.map((t) => t.end),
    [1000, 2000, 4400],
  );
});
test("merge emits in completion order", () =>
  assert.equal(ids(simulate("mergeMap", 2400, 1000, true)), "BCA"));
test("concat queues and drains after source completion", () =>
  assert.deepEqual(
    simulate("concatMap").tasks.map((t) => t.start),
    [0, 2400, 4800],
  ));
test("exhaust drops rather than queues", () => {
  const r = simulate("exhaustMap");
  assert.equal(ids(r), "A");
  assert.equal(r.tasks[1].start, undefined);
  assert.equal(r.tasks[1].result, "Ignored");
});
test("exhaust accepts the next event once idle", () =>
  assert.equal(ids(simulate("exhaustMap", 1500)), "AC"));
test("all operators agree without overlap", () => {
  for (const op of ["mergeMap", "switchMap", "concatMap", "exhaustMap"])
    assert.equal(ids(simulate(op, 600)), "ABC");
});
