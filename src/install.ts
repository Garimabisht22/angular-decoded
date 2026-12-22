// A deliberately narrow exercise with a fixed, stable major version and two possible locks.
export function installOutcome(
  locked: "7.5.0" | "7.8.2",
  command: "npm ci" | "npm install",
) {
  if (locked === "7.8.2")
    return {
      title: "Use 7.8.2",
      text: "The locked version satisfies ^7.8.2. Both commands can use it. npm ci starts from a clean dependency tree.",
    };
  if (command === "npm ci")
    return {
      title: "Stop the install",
      text: "7.5.0 is below the minimum. npm ci reports a mismatch and leaves the files unchanged.",
    };
  return {
    title: "Update the lockfile",
    text: "7.5.0 is too old. npm install resolves a compatible release and updates the lock. Review the diff before committing it.",
  };
}
