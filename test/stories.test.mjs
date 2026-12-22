import test from "node:test";
import assert from "node:assert/strict";
import { stories, sceneAt, duration } from "../src/stories.ts";
import { guides } from "../src/guides.ts";
import { operators } from "../src/trace.ts";
test("all lessons have three nonempty captioned scenes", () => {
  assert.deepEqual(
    Object.keys(stories).sort(),
    [...operators, ...guides.map((g) => g.id)].sort(),
  );
  for (const captions of Object.values(stories)) {
    assert.equal(captions.length, 3);
    assert.ok(captions.every((text) => text.trim()));
  }
});
test("seeking to the end and rewinding stay inside the story", () => {
  assert.deepEqual(sceneAt(duration), { index: 2, progress: 1 });
  assert.deepEqual(sceneAt(-20), { index: 0, progress: 0 });
  assert.deepEqual(sceneAt(3500), { index: 1, progress: 0 });
  assert.deepEqual(sceneAt(7000), { index: 2, progress: 0 });
});
