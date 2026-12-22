export interface Guide {
  id: string;
  title: string;
  question: string;
  summary: string;
  group: string;
  steps: { label: string; caption: string; code: string; text: string }[];
  prompt: string;
  choices: string[];
  correct: number;
  reason: string;
  url: string;
}
export const guides: Guide[] = [
  {
    id: "angular-json",
    title: "angular.json",
    question: "What actually runs when I type npm start?",
    summary:
      "npm runs a script. The Angular CLI reads the workspace, selects a target and hands its options to a builder.",
    group: "Project files",
    steps: [
      {
        label: "npm start",
        caption: "package.json  →  scripts.start",
        code: '"start": "ng serve"',
        text: "npm adds local binaries to the script path. That lets this project use its own Angular CLI.",
      },
      {
        label: "ng serve",
        caption: "angular.json  →  architect.serve",
        code: '"builder": "@angular/build:dev-server"',
        text: "The serve target names the builder that hosts the application locally. Each project can define its own targets.",
      },
      {
        label: "dev server",
        caption: "angular.json  →  serve.options",
        code: '"buildTarget": "angular-decoded:build:development"',
        text: "Read this as project, target, configuration. Here the development settings override the build defaults. The dev server serves the result without requiring a production build first.",
      },
    ],
    prompt:
      "My project uses the wrong settings locally. What should I inspect after scripts.start?",
    choices: [
      "serve.options.buildTarget",
      "The lockfile version",
      "The version field in angular.json",
    ],
    correct: 0,
    reason:
      "The serve target points at a particular build configuration. Check that reference before editing build defaults.",
    url: "https://angular.dev/reference/configs/workspace-config",
  },
  {
    id: "package-json",
    title: "package.json",
    question: "Who decides which dependency versions are allowed?",
    summary:
      "The manifest declares scripts and acceptable version ranges. npm resolves compatible packages against those constraints.",
    group: "Project files",
    steps: [
      {
        label: "Declare",
        caption: "package.json  →  dependencies",
        code: '"@angular/core": "^22.3.4"',
        text: "For this major version, the caret allows stable releases from 22.3.4 up to, but excluding, 23.0.0. A compatible lockfile can keep an older allowed release.",
      },
      {
        label: "Resolve",
        caption: "Dependency roles",
        code: '"devDependencies": {\n  "typescript": "^6.0.3"\n}',
        text: "The build needs TypeScript. A tool marked as a dev dependency can still be essential in CI. Libraries use peerDependencies to express compatibility with a host such as Angular.",
      },
      {
        label: "Run",
        caption: "package.json  →  scripts",
        code: '"build:pages": "ng build --base-href /angular-decoded/"',
        text: "npm run build:pages runs this project’s script. The slash-delimited base path makes relative asset URLs resolve under the Pages project.",
      },
    ],
    prompt: "Which stable version satisfies ^22.3.4?",
    choices: ["23.0.0", "22.4.0", "22.3.3"],
    correct: 1,
    reason:
      "22.4.0 is above the lower bound and below the next major release. Caret ranges behave differently for 0.x releases.",
    url: "https://docs.npmjs.com/cli/v11/configuring-npm/package-json",
  },
  {
    id: "package-lock-json",
    title: "package-lock.json",
    question: "Why can identical manifests produce different installs?",
    summary:
      "The lockfile records the resolved dependency tree, including packages pulled in by other packages. Commit it with the manifest.",
    group: "Project files",
    steps: [
      {
        label: "Range",
        caption: "Requested by the app",
        code: '"@angular/core": "^22.3.4"',
        text: "A range alone allows more than one possible version. Resolving it on different days without a lock can select different releases.",
      },
      {
        label: "Resolution",
        caption: "package-lock.json  →  packages",
        code: '"node_modules/@angular/core": {\n  "version": "22.3.4"\n}',
        text: "This shortened entry records the selected package. Registry entries usually include a resolved location and an integrity digest. The tree also describes transitive dependencies.",
      },
      {
        label: "Rebuild",
        caption: "Reviewing an update",
        code: "git diff -- package.json package-lock.json",
        text: "Check direct and transitive changes together. A compatible lock guides npm install. Deleting it to fix a conflict can change hundreds of packages at once.",
      },
    ],
    prompt:
      "A pull request changes only a transitive dependency. Where can you see the exact change?",
    choices: ["angular.json", "The scripts section", "The lockfile diff"],
    correct: 2,
    reason:
      "The manifest may be unchanged even though npm selected a different nested dependency.",
    url: "https://docs.npmjs.com/cli/v11/configuring-npm/package-lock-json",
  },
  {
    id: "npm-ci",
    title: "npm install vs npm ci",
    question: "Why does CI fail when a local install succeeds?",
    summary:
      "npm install can reconcile changes. npm ci expects a matching lockfile and installs a clean dependency tree.",
    group: "Project files",
    steps: [
      {
        label: "Edit",
        caption: "A mismatch",
        code: "package.json       rxjs ^7.8.2\npackage-lock.json  rxjs 7.5.0",
        text: "The exact locked version is below the new minimum. npm ci stops instead of choosing another version.",
      },
      {
        label: "Install",
        caption: "Repair locally",
        code: "npm install\ngit diff -- package.json package-lock.json",
        text: "Resolve the dependency change with the intended npm settings. Review and commit both files. Avoid manually editing a nested lock entry.",
      },
      {
        label: "Verify",
        caption: "Reproduce the build",
        code: "npm ci\nnpm test\nnpm run build",
        text: "A clean install removes an existing node_modules and leaves the manifest and lock untouched. Match Node, npm and tree-shaping options such as legacy-peer-deps across environments.",
      },
    ],
    prompt:
      "A developer updated the manifest and forgot the lockfile. What should the team do?",
    choices: [
      "Remove the lock from CI",
      "Run npm install locally and commit the reviewed lock",
      "Replace npm ci with npm start",
    ],
    correct: 1,
    reason:
      "Repair the inputs to the build. Let CI continue rejecting inconsistent dependencies.",
    url: "https://docs.npmjs.com/cli/v11/commands/npm-ci",
  },
  {
    id: "build",
    title: "Builders and configurations",
    question: "Why does production behave differently from ng serve?",
    summary:
      "A target names the work. Its builder executes that work. A named configuration overrides selected options.",
    group: "Build and configuration",
    steps: [
      {
        label: "Target",
        caption: "Build target",
        code: '"builder": "@angular/build:application"',
        text: "The application builder compiles Angular templates and TypeScript and bundles the browser app. Here the browser entry is src/main.ts.",
      },
      {
        label: "Overrides",
        caption: "Development override",
        code: '"development": {\n  "optimization": false,\n  "sourceMap": true\n}',
        text: "This project’s serve target selects these options. Source maps help debugging, while optimizations can affect bundle sizes and stack traces.",
      },
      {
        label: "Output",
        caption: "Reproduce it",
        code: "ng build --configuration development\nng build",
        text: "Compare the output of the two builds. In this workspace the plain build uses builder defaults. A configuration named production must actually exist before you explicitly request it.",
      },
    ],
    prompt:
      "How do you apply a named development override directly to a build?",
    choices: [
      "ng build --configuration development",
      "npm ci --development",
      "Change the workspace schema version",
    ],
    correct: 0,
    reason:
      "The configuration name belongs to the selected target. A CLI option can further override a configured value.",
    url: "https://angular.dev/reference/configs/workspace-config",
  },
  {
    id: "environments",
    title: "Environment files",
    question: "Why does a staging build call the production API?",
    summary:
      "File replacements happen at build time. Changing a server variable later cannot rewrite an already bundled URL.",
    group: "Build and configuration",
    steps: [
      {
        label: "Import",
        caption: "Use a stable import",
        code: "import { environment } from './environments/environment';",
        text: "All consumers should use the base file. A direct import of a specific environment file bypasses the intended substitution.",
      },
      {
        label: "Replace",
        caption: "Example staging configuration",
        code: '"fileReplacements": [{\n  "replace": "src/environments/environment.ts",\n  "with": "src/environments/environment.staging.ts"\n}]',
        text: "Add this to a staging configuration and create both files. This is an example for a project with separate environments.",
      },
      {
        label: "Deploy",
        caption: "Choose when to configure",
        code: "ng build --configuration staging",
        text: "For one artifact shared by several environments, load public configuration at startup instead. Anything delivered to the browser is visible to its users.",
      },
    ],
    prompt: "Which setting can safely go into a client environment file?",
    choices: [
      "A private signing key",
      "A database password",
      "A public API base URL",
    ],
    correct: 2,
    reason:
      "A browser bundle can expose all embedded values. Keep credentials on the server.",
    url: "https://angular.dev/tools/cli/environments",
  },
  {
    id: "templates",
    title: "tsconfig and strict templates",
    question: "Why does TypeScript pass but Angular reject the template?",
    summary:
      "The Angular compiler checks template expressions against component types. strictTemplates extends checking across bindings and embedded views.",
    group: "Build and configuration",
    steps: [
      {
        label: "Types",
        caption: "tsconfig.json",
        code: '"compilerOptions": { "strict": true },\n"angularCompilerOptions": { "strictTemplates": true }',
        text: "The TypeScript and Angular compiler options are separate. The build target chooses the tsconfig. Follow its extends chain for inherited options.",
      },
      {
        label: "Binding",
        caption: "A nullable value",
        code: 'user: User | null = null;\n\n<profile [user]="user" />',
        text: "If the child requires a User, a nullable value is unsafe. An ordinary TypeScript-only check does not compile the Angular template.",
      },
      {
        label: "Narrow",
        caption: "Guard the input",
        code: '@if (user; as person) {\n  <profile [user]="person" />\n}',
        text: "Inside the block, person is narrowed to User. A non-null assertion would silence the check without changing runtime behavior.",
      },
    ],
    prompt:
      "A child needs a User while the parent fetches it. Which approach handles null at runtime?",
    choices: [
      "Use user!",
      "Render the child inside @if",
      "Disable strictTemplates",
    ],
    correct: 1,
    reason:
      "The conditional changes what renders until the value exists. Assertions only affect checking.",
    url: "https://angular.dev/tools/cli/template-typecheck",
  },
  {
    id: "dev-server",
    title: "Vite and esbuild",
    question: "Why does Angular mention Vite when I run ng serve?",
    summary:
      "With Angular’s application builder, esbuild bundles the app and Vite serves the development output. Angular CLI coordinates both.",
    group: "Build and configuration",
    steps: [
      {
        label: "Build",
        caption: "architect.build",
        code: '"builder": "@angular/build:application"',
        text: "The CLI selects the application builder. Angular compiles components and templates, and the build system uses esbuild for bundling. Check the builder first because older projects may still use webpack.",
      },
      {
        label: "Serve",
        caption: "Development only",
        code: "ng serve",
        text: "The CLI passes the development build to Vite in memory. Seeing a Vite URL in a stack trace does not mean the project loads a custom vite.config.ts. Use supported Angular CLI options.",
      },
      {
        label: "Compare",
        caption: "Production artifact",
        code: "npm run build:pages",
        text: "This project generates static browser files in dist/angular-decoded/browser. No Vite development server runs on GitHub Pages. Reproduce a deployment-only issue with the built files and the correct base path.",
      },
    ],
    prompt:
      "A stack trace shows Vite during ng serve. What does this tell you?",
    choices: [
      "The production site runs a Vite server",
      "The CLI can use Vite for local serving",
      "The project requires a vite.config.ts",
    ],
    correct: 1,
    reason:
      "Angular CLI manages Vite as its development server for the modern build system. The production output is a separate build.",
    url: "https://angular.dev/tools/cli/build-system-migration",
  },
  {
    id: "budgets",
    title: "Bundle budgets",
    question: "Why did CI reject a build that works locally?",
    summary:
      "A size budget lets Angular CLI warn or fail when a measured bundle grows too large. The budget type determines what gets counted.",
    group: "Loading and rendering",
    steps: [
      {
        label: "Set a limit",
        caption: "Example build configuration",
        code: '"budgets": [{\n  "type": "initial",\n  "maximumWarning": "400kb",\n  "maximumError": "500kb"\n}]',
        text: "An initial budget covers the JavaScript and CSS needed at startup. A separate anyComponentStyle budget can limit an individual component stylesheet.",
      },
      {
        label: "Measure",
        caption: "Example CLI output",
        code: "Initial total    530 kB\nEstimated transfer    130 kB",
        text: "530 kB exceeds the 500 kB error threshold. The smaller transfer estimate reflects compression. Compare the budget with the measured initial size, even if compressed delivery looks cheap.",
      },
      {
        label: "Investigate",
        caption: "Compare build reports",
        code: "ng build --stats-json",
        text: "Use the same configuration as CI. Compare the stats with a previous build, locate new eager imports, and check whether rarely used features can load later. Rebuild to verify the change.",
      },
    ],
    prompt: "Which measurement explains a 500 kB initial budget error?",
    choices: [
      "530 kB of initial scripts and styles",
      "A 530 kB image in public",
      "530 kB across lazy routes only",
    ],
    correct: 0,
    reason:
      "The initial budget covers startup scripts and styles. Lazy-only code and separate image assets are outside that total.",
    url: "https://angular.dev/tools/cli/build",
  },
  {
    id: "di",
    title: "Injector hierarchy",
    question: "Why do two components see different service state?",
    summary:
      "A token can resolve to separate instances when a nearer provider shadows a root provider.",
    group: "Runtime behavior",
    steps: [
      {
        label: "Root",
        caption: "Shared by default",
        code: "@Injectable({ providedIn: 'root' })\nexport class CartStore {}",
        text: "A root provider gives consumers in the same application a shared instance unless a closer injector provides the same token.",
      },
      {
        label: "Override",
        caption: "A local override",
        code: "@Component({ providers: [CartStore], … })",
        text: "Each instance of that component now creates a separate provider scope. Its children can inherit the local store. Siblings outside that scope still see the root store.",
      },
      {
        label: "Resolve",
        caption: "Trace the lookup",
        code: "const cart = inject(CartStore);\nconst parent = inject(CartStore, { skipSelf: true });",
        text: "Angular checks the element injector hierarchy before the environment hierarchy. skipSelf starts above the current injector. Inspect component and route providers when state unexpectedly resets.",
      },
    ],
    prompt:
      "Two editor components need isolated drafts. Where should the draft store be provided?",
    choices: [
      "On each editor component",
      "Only at application root",
      "In the package manifest",
    ],
    correct: 0,
    reason:
      "Component providers scope the store to that editor instance. The local store is destroyed with its owner.",
    url: "https://angular.dev/guide/di/hierarchical-dependency-injection",
  },
  {
    id: "signals",
    title: "Signal dependencies",
    question: "Why did my computed value stop reacting?",
    summary:
      "A computed signal tracks the signals actually read on its most recent evaluation. Dependencies can change when a branch changes.",
    group: "Runtime behavior",
    steps: [
      {
        label: "Read",
        caption: "State",
        code: "const show = signal(false);\nconst count = signal(1);",
        text: "Reading a signal inside a reactive computation registers a dependency. Merely defining it does not.",
      },
      {
        label: "Branch",
        caption: "Conditional read",
        code: "const label = computed(() =>\n  show() ? String(count()) : 'Hidden'\n);\nlabel(); // Hidden",
        text: "While show is false, count is never read. A change to count alone cannot invalidate this cached result.",
      },
      {
        label: "Recompute",
        caption: "Read after a change",
        code: 'count.set(8);\nshow.set(true);\nlabel(); // "8"',
        text: "Changing show invalidates the cached result. The next read evaluates the branch and starts tracking count. Computed values are lazy and memoized.",
      },
    ],
    prompt:
      "When show is false and label has just been read, what does it track?",
    choices: ["Both signals", "Only count", "Only show"],
    correct: 2,
    reason:
      "The false branch does not call count(). Angular tracks actual reads rather than names in the function body.",
    url: "https://angular.dev/guide/signals",
  },
  {
    id: "onpush",
    title: "OnPush and object identity",
    question: "Why does a child update only after I click it?",
    summary:
      "An OnPush subtree may be skipped when the parent passes the same object reference. A later event in that subtree can reveal the mutation.",
    group: "Runtime behavior",
    steps: [
      {
        label: "Mutate",
        caption: "The original input",
        code: '<profile [user]="user" />',
        text: "Assume an OnPush child and a plain object input. The parent has already rendered the user.",
      },
      {
        label: "Skip",
        caption: "A hidden mutation",
        code: "this.user.name = 'Neha';",
        text: "The input still refers to the same object. A check of the parent alone may skip the child. An event inside it can cause the child to be checked later.",
      },
      {
        label: "Replace",
        caption: "Make the change visible",
        code: "this.user = { ...this.user, name: 'Neha' };",
        text: "When the parent binding runs, Angular sees a changed reference. In a zoneless application also ensure that something schedules the parent check.",
      },
    ],
    prompt: "Why did an unrelated click inside the child reveal the new name?",
    choices: [
      "The click cloned the input",
      "The event caused the subtree to be checked",
      "Angular polls every object",
    ],
    correct: 1,
    reason:
      "The event provided a reason to check the child, whose object had already been mutated.",
    url: "https://angular.dev/best-practices/skipping-subtrees",
  },
  {
    id: "zoneless",
    title: "Zoneless rendering",
    question: "Why did my timer run without updating the screen?",
    summary:
      "In zoneless Angular, scheduling a timer alone does not notify Angular that a view needs refreshing.",
    group: "Runtime behavior",
    steps: [
      {
        label: "Timer",
        caption: "A plain field",
        code: "setTimeout(() => this.ready = true, 500);",
        text: "The callback can run while the DOM still shows the old value. Updating a plain field in the callback is not itself a notification.",
      },
      {
        label: "Notify",
        caption: "Notify through a signal",
        code: "ready = signal(false);\n// In a method\nsetTimeout(() => this.ready.set(true), 500);",
        text: "A signal read by the template lets Angular know which view depends on it. Angular can schedule the refresh when it changes.",
      },
      {
        label: "Render",
        caption: "Alternative for plain fields",
        code: "this.ready = true;\nthis.cdr.markForCheck();",
        text: "For an existing plain field, inject ChangeDetectorRef and notify Angular. AsyncPipe also marks its view when new values arrive.",
      },
    ],
    prompt: "What makes a background callback update a zoneless view reliably?",
    choices: [
      "Update a signal read by the template",
      "Increase the timer delay",
      "Move the field to a service",
    ],
    correct: 0,
    reason:
      "Angular needs a notification. Changing the delay cannot create one.",
    url: "https://angular.dev/guide/zoneless",
  },
  {
    id: "http",
    title: "HttpClient subscriptions",
    question: "Why did one API call appear twice in the Network tab?",
    summary:
      "HttpClient returns cold observables. Two independent subscriptions to the same request observable usually send two requests.",
    group: "Runtime behavior",
    steps: [
      {
        label: "Create",
        caption: "Describe the request",
        code: "user$ = this.http.get<User>('/api/me');",
        text: "Creating this observable does not send a request yet. Subscription starts the work.",
      },
      {
        label: "Subscribe",
        caption: "Two consumers",
        code: "{{ (user$ | async)?.name }}\n{{ (user$ | async)?.email }}",
        text: "These are two AsyncPipe instances, each with its own subscription. On a cold request that means two executions.",
      },
      {
        label: "Reuse",
        caption: "One template subscription",
        code: "@if (user$ | async; as user) {\n  {{ user.name }} · {{ user.email }}\n}",
        text: "Bind once and reuse the value. For multiple independent consumers, consider sharing with a deliberate policy for cache lifetime and invalidation.",
      },
    ],
    prompt:
      "How many requests can two independent AsyncPipe instances start on a cold GET?",
    choices: ["Zero", "One", "Two"],
    correct: 2,
    reason:
      "Each pipe subscribes separately. The same observable reference does not guarantee shared execution.",
    url: "https://angular.dev/guide/http/making-requests",
  },
  {
    id: "defer",
    title: "Deferred views and lazy routes",
    question: "Why is a heavy chart still in the initial bundle?",
    summary:
      "Route loading delays a page. A defer block can delay a part of a page. An eager reference can defeat that split.",
    group: "Loading and rendering",
    steps: [
      {
        label: "Route",
        caption: "Load a page on navigation",
        code: "loadComponent: () => import('./report').then(m => m.Report)",
        text: "A dynamic import gives the bundler a boundary. Route preloading can fetch the code earlier than navigation.",
      },
      {
        label: "Block",
        caption: "Load part of a page",
        code: "@defer (on viewport) {\n  <heavy-chart />\n} @placeholder {\n  <p>Chart preview</p>\n}",
        text: "The placeholder lets Angular observe when this area enters the viewport. Dependencies used by the placeholder load eagerly.",
      },
      {
        label: "Inspect",
        caption: "Inspect the bundle",
        code: "ng build --stats-json",
        text: "Check for direct references outside the defer block in the same file, including view queries. Directly deferred dependencies must be standalone and eligible for splitting.",
      },
    ],
    prompt: "What can keep a standalone deferred chart eager?",
    choices: [
      "Using a text placeholder",
      "Using the chart outside the block in the same file",
      "Choosing a viewport trigger",
    ],
    correct: 1,
    reason:
      "The initial view also needs that component, so delaying the block cannot remove the eager dependency.",
    url: "https://angular.dev/guide/templates/defer",
  },
  {
    id: "hydration",
    title: "SSR and hydration",
    question: "Why does the page break only after server rendering?",
    summary:
      "Hydration reuses the DOM generated on the server. The client must find the structure Angular expects when attaching behavior.",
    group: "Loading and rendering",
    steps: [
      {
        label: "Server HTML",
        caption: "Server output",
        code: "<table><tbody><tr><td>42</td></tr></tbody></table>",
        text: "The browser parses HTML before Angular runs. It may insert missing elements such as tbody, changing the structure Angular expects.",
      },
      {
        label: "Client match",
        caption: "A mismatch",
        code: "element.appendChild(extraNode);",
        text: "A script that changes nodes before hydration can shift the DOM. Compare server output with the parsed DOM and inspect the first mismatched component.",
      },
      {
        label: "Interaction",
        caption: "Keep initial structure stable",
        code: "afterNextRender(() => {\n  // Initialize a browser-only enhancement\n});",
        text: "Render predictable markup on both sides. Use a browser-only render callback for browser APIs, without assuming every subtree is hydrated. Avoid moving Angular-owned nodes.",
      },
    ],
    prompt: "What should you inspect first for a hydration node mismatch?",
    choices: [
      "Unexpected DOM changes and invalid HTML",
      "The npm cache",
      "The CSS theme",
    ],
    correct: 0,
    reason:
      "Hydration matches DOM nodes. Parser corrections or third-party DOM mutations can change the structure before Angular attaches.",
    url: "https://angular.dev/guide/hydration",
  },
];
