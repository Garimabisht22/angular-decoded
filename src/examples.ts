export type Frame = {
  labels: [string, string, string];
  values: [string, string, string];
  text: string;
  warning?: boolean;
};
export type Example = {
  title: string;
  choices: string[];
  frames: Frame[];
};
function scene(
  title: string,
  labels: Frame["labels"],
  ...states: [string, Frame["values"], string, boolean?][]
): Example {
  return {
    title,
    choices: states.map((s) => s[0]),
    frames: states.map(([, values, text, warning]) => ({
      labels,
      values,
      text,
      warning,
    })),
  };
}
export const examples: Record<string, Example> = {
  "angular-json": scene(
    "Where does the command go?",
    ["package.json", "Angular CLI", "Destination"],
    [
      "npm start",
      ["ng serve", "serve target", "Local server"],
      "The start script launches the dev server. Edit a file and the browser can refresh.",
    ],
    [
      "npm run build",
      ["ng build", "build target", "dist folder"],
      "The build script writes browser files to disk. It does not start a server.",
    ],
  ),
  "package-json": scene(
    "Which versions fit ^22.3.4?",
    ["Allowed range", "Candidate", "Decision"],
    [
      "22.3.3",
      ["^22.3.4", "22.3.3", "Too old"],
      "The minimum is 22.3.4. This patch is one release below it.",
      true,
    ],
    [
      "22.4.0",
      ["^22.3.4", "22.4.0", "Allowed"],
      "The minor version can increase within major version 22. An existing lock can still keep 22.3.4.",
    ],
    [
      "23.0.0",
      ["^22.3.4", "23.0.0", "Too new"],
      "A caret range starting at 22.3.4 excludes the next major version.",
      true,
    ],
  ),
  "package-lock-json": scene(
    "Same manifest, different machines",
    ["Manifest", "Lockfile", "Installed"],
    [
      "With lock",
      ["^22.3.4", "22.3.4", "22.3.4"],
      "A clean install follows the compatible lock, even if a newer minor version is available.",
    ],
    [
      "Without lock",
      ["^22.3.4", "Missing", "22.4.0"],
      "Suppose 22.4.0 is the newest compatible version. Without a lock, npm install can select it and write a new lock.",
    ],
  ),
  build: scene(
    "Which options reach the build?",
    ["Base options", "Override", "Source maps"],
    [
      "Development",
      ["sourceMap: false", "true", "Generated"],
      "In this example the development configuration overrides the base value.",
    ],
    [
      "Base build",
      ["sourceMap: false", "None", "Off"],
      "Without that override the base value stays in effect.",
    ],
    [
      "CLI override",
      ["sourceMap: false", "--source-map", "Generated"],
      "An explicit command-line option wins over the configured value.",
    ],
  ),
  environments: scene(
    "Which API will the browser call?",
    ["App import", "Build input", "Browser URL"],
    [
      "Default",
      ["environment", "Default file", "api.example"],
      "The app imports a stable path. The default file supplies the public URL.",
    ],
    [
      "Staging",
      ["environment", "Staging file", "test.example"],
      "A configured replacement changes the file before bundling. The component import stays the same.",
    ],
    [
      "After deployment",
      ["environment", "Same bundle", "test.example"],
      "Changing a server variable after deployment does not rewrite the staging URL already in the browser bundle.",
    ],
  ),
  templates: scene(
    "Can a profile read a missing user?",
    ["Parent value", "Binding", "Profile"],
    [
      "No guard",
      ["null", "[user]", "Type error"],
      "With strict templates, a nullable value cannot be passed straight to a required non-null User input.",
      true,
    ],
    [
      "Guard with @if",
      ["null", "@if → false", "Not created"],
      "The condition keeps the child out of the DOM until the user exists.",
    ],
    [
      "Data arrives",
      ['{ name: "Mia" }', "@if → true", "Hello, Mia"],
      "The guarded branch now has a User, so the child can read the name safely.",
    ],
  ),
  "dev-server": scene(
    "Who builds and who serves?",
    ["Source", "Build", "Browser gets"],
    [
      "Local dev",
      ["App files", "esbuild", "Vite dev server"],
      "Angular compiles the app. The application builder uses esbuild and hands development output to Vite.",
    ],
    [
      "Published site",
      ["App files", "esbuild", "Static files"],
      "For this site, GitHub Pages serves the compiled output. Vite is not running on the host.",
    ],
  ),
  onpush: scene(
    "Will the profile show the new name?",
    ["Parent data", "OnPush child", "Screen"],
    [
      "Initial render",
      ["Mia · #1", "Checked", "Mia"],
      "The child receives object #1 and renders its name. The number identifies the object.",
    ],
    [
      "Mutate name",
      ["Neha · #1", "Skipped", "Mia"],
      "The parent is checked, but the object reference is unchanged. With no other trigger, this child still displays Mia.",
      true,
    ],
    [
      "Click inside",
      ["Neha · #1", "Checked", "Neha"],
      "After the mutation, a click inside the child triggers a check. It finally reads the changed name.",
    ],
    [
      "Replace object",
      ["Neha · #2", "Checked", "Neha"],
      "A new object reference reaches the child during the parent check. The new name shows without an extra click.",
    ],
  ),
  zoneless: scene(
    "A timer just finished. Does the view know?",
    ["Callback", "Notification", "Screen"],
    [
      "Plain field",
      ["ready = true", "None", "Loading…"],
      "A field changed in a timer. In this isolated zoneless example nothing scheduled a refresh.",
      true,
    ],
    [
      "Signal",
      ["ready.set(true)", "Signal read", "Ready"],
      "The template read ready(). Updating that signal notifies Angular, so the change appears on the next render.",
    ],
    [
      "markForCheck",
      ["ready = true", "Mark view", "Ready"],
      "Explicitly marking the view notifies Angular even when the value lives in a plain field.",
    ],
  ),
};
export function bundle(chart: number, lazy: boolean) {
  const initial = 350 + (lazy ? 0 : chart);
  return {
    initial,
    later: lazy ? chart : 0,
    status:
      initial > 500
        ? "Build fails"
        : initial > 400
          ? "Warning"
          : "Within budget",
  };
}
export function editorCounts(shared: boolean, edits: number) {
  return [edits, shared ? edits : 0];
}
