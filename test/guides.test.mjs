import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { guides } from "../src/guides.ts";
const json = (file) => JSON.parse(readFileSync(file, "utf8"));
test("each walkthrough has a distinct URL, three steps and a valid quiz answer", () => {
  assert.equal(new Set(guides.map((g) => g.id)).size, guides.length);
  for (const guide of guides) {
    assert.equal(guide.steps.length, 3);
    assert.equal(new Set(guide.choices).size, 3);
    assert.ok(guide.choices[guide.correct]);
    assert.ok(guide.url.startsWith("https://"));
  }
});
test("workspace examples stay aligned with the real project", () => {
  const pkg = json("package.json");
  const lock = json("package-lock.json");
  const serve =
    json("angular.json").projects["angular-decoded"].architect.serve;
  const examples = (id) =>
    guides
      .find((g) => g.id === id)
      .steps.map((s) => s.code)
      .join(" ");
  for (const text of [
    pkg.scripts.start,
    serve.builder,
    serve.options.buildTarget,
  ])
    assert.ok(examples("angular-json").includes(text));
  assert.ok(
    examples("package-json").includes(pkg.dependencies["@angular/core"]),
  );
  assert.ok(
    examples("package-lock-json").includes(
      lock.packages["node_modules/@angular/core"].version,
    ),
  );
});
