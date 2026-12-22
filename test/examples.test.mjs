import { test } from "node:test";
import assert from "node:assert/strict";
import { examples, bundle, editorCounts } from "../src/examples.ts";
import { guides } from "../src/guides.ts";
test("each guide has an example with matching scenes or a dedicated lab", () => {
  const labs = [
    "npm-ci",
    "signals",
    "di",
    "budgets",
    "defer",
    "http",
    "hydration",
  ];
  assert.deepEqual(
    [...Object.keys(examples), ...labs].sort(),
    guides.map((g) => g.id).sort(),
  );
  for (const e of Object.values(examples)) {
    assert.equal(e.choices.length, e.frames.length);
    for (const f of e.frames) assert.equal(f.values.length, f.labels.length);
  }
});
test("moving the chart changes startup size without discarding code", () => {
  assert.deepEqual(bundle(180, false), {
    initial: 530,
    later: 0,
    status: "Build fails",
  });
  assert.deepEqual(bundle(180, true), {
    initial: 350,
    later: 180,
    status: "Within budget",
  });
  assert.equal(bundle(150, false).status, "Warning");
  assert.equal(bundle(50, false).status, "Within budget");
});
test("two editors share root state but can isolate local changes", () => {
  assert.deepEqual(editorCounts(true, 3), [3, 3]);
  assert.deepEqual(editorCounts(false, 3), [3, 0]);
});
