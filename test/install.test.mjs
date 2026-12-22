import test from "node:test";
import assert from "node:assert/strict";
import { installOutcome } from "../src/install.ts";
test("a stale lock stops ci but install can reconcile it", () => {
  assert.equal(installOutcome("7.5.0", "npm ci").title, "Stop the install");
  assert.equal(
    installOutcome("7.5.0", "npm install").title,
    "Update the lockfile",
  );
});
test("a compatible lock can be reused by both commands", () => {
  for (const command of ["npm ci", "npm install"])
    assert.equal(installOutcome("7.8.2", command).title, "Use 7.8.2");
});
