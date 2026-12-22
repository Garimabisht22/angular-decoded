// Captions double as a text alternative for every animation.
export const stories: Record<string, [string, string, string]> = {
  "angular-json": [
    "Type npm start. npm looks up the start script in package.json.",
    "The script launches ng serve. Angular CLI reads the serve target in angular.json.",
    "The development server builds the app and serves it to your browser.",
  ],
  "package-json": [
    "The app asks for ^22.3.4. The range opens at 22.3.4 and stops before 23.0.0.",
    "22.3.3 falls below the minimum. 23.0.0 crosses the major version boundary.",
    "22.4.0 fits inside the range. The lockfile records which allowed version actually gets installed.",
  ],
  "package-lock-json": [
    "Two developers pull the same manifest. It allows more than one release.",
    "One has a compatible lock at 22.3.4. The other resolves fresh when 22.4.0 is available.",
    "Their installs can differ. Sharing a compatible lockfile gives both the same recorded versions.",
  ],
  "npm-ci": [
    "The manifest requests RxJS ^7.8.2. The lock still says 7.5.0.",
    "npm ci stops at the mismatch. It will not rewrite the lockfile for you.",
    "Run npm install locally, review the updated lock and commit it. Now CI can reproduce the install.",
  ],
  build: [
    "Start with source maps off in the base build options.",
    "The development configuration turns source maps on.",
    "An explicit --source-map=false flag wins. This run emits no source maps.",
  ],
  environments: [
    "The app imports the same environment file in every build.",
    "The staging configuration substitutes a different file before bundling.",
    "The browser now calls the test API. Changing a server setting cannot rewrite this bundle.",
  ],
  templates: [
    "The user is still null. Passing it to a non-nullable input fails strict template checking.",
    "Add an @if guard. The child stays out of the view while the user is missing.",
    "The user arrives. The condition passes and the child renders Mia.",
  ],
  "dev-server": [
    "Angular reads component source and compiles its templates.",
    "The application builder uses esbuild to turn modules into browser bundles.",
    "During local development Vite serves the output. The deployed static app needs no Vite server.",
  ],
  budgets: [
    "The app shell uses 350 kB of the initial 500 kB budget.",
    "A 180 kB chart takes startup to 530 kB. That crosses the error limit.",
    "Defer the chart. The initial download returns to 350 kB and 180 kB moves to later.",
  ],
  di: [
    "Both editors resolve the same root store. Each starts with zero edits.",
    "Add one edit in A. Both editors read the change from the shared store.",
    "Replay with a provider per editor. The change stays in A and B still has zero edits.",
  ],
  signals: [
    "show is false. The computed label reads show and skips count.",
    "Increment count. No active link connects it to the hidden label.",
    "Turn show on. The next read now follows both links and displays the latest count.",
  ],
  onpush: [
    "The child renders Mia from object #1.",
    "Mutate that object. The reference is unchanged, so this OnPush child can be skipped.",
    "Replace the object. On the next parent check the new input reaches the child and Neha appears.",
  ],
  zoneless: [
    "A timer starts. The template shows Loading.",
    "The callback changes a plain field. With no other notification the screen stays unchanged.",
    "Use a signal read in the template. Its change notifies Angular and the view refreshes.",
  ],
  http: [
    "Two fields need one user. Each async pipe subscribes to the same cold observable.",
    "Two subscriptions start two HTTP requests. The server receives both.",
    "Bind once and reuse the user. A single request now supplies both fields.",
  ],
  defer: [
    "The app shell loads. The chart stays outside the initial bundle.",
    "Scroll the placeholder into view. The viewport trigger starts the chart download.",
    "The chart code arrives. Angular replaces the placeholder with the rendered chart.",
  ],
  hydration: [
    "The server sends an article with an h1 child. Angular expects the same structure in the browser.",
    "A script inserts an extra wrapper. Angular finds an aside where it expected the heading.",
    "Keep the DOM stable. Matching nodes allow Angular to reuse the existing heading.",
  ],
  switchMap: [
    "A starts first.",
    "B cancels A. Then C cancels B.",
    "Only C finishes.",
  ],
  mergeMap: [
    "A begins a slow request.",
    "B and C run concurrently.",
    "B and C finish before A.",
  ],
  concatMap: [
    "A starts immediately.",
    "B waits until A completes.",
    "C follows B. Every result arrives in order.",
  ],
  exhaustMap: [
    "A starts first.",
    "B and C arrive while A is busy.",
    "Only A completes. Ignored inputs never join a queue.",
  ],
};
export const previews = ["angular-json", "signals", "switchMap"] as const;
export const duration = 10500;
export function sceneAt(time: number) {
  const fraction = Math.max(0, Math.min(1, time / duration)) * 3;
  const index = Math.min(2, Math.floor(fraction));
  return { index, progress: fraction - index };
}
