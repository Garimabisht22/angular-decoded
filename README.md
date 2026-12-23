# Angular Decoded

[Browse lessons](https://garimabisht22.github.io/angular-decoded/) · [Quick revision](https://garimabisht22.github.io/angular-decoded/#notes) · [Interview practice](https://garimabisht22.github.io/angular-decoded/#quiz)

Twenty short lessons for Angular developers. Pick a question from the searchable library, follow the example and check your reasoning. Use Quick revision to skim all topics or Practice for a three-question round or the full 20-question review.

![Angular Decoded lesson library](library.png)

## Study in short sessions

- The illustrated home page resumes the latest unfinished guide at the last step you opened. After a review it suggests the next unreviewed topic.
- A correct lesson check or **Mark reviewed** counts a lesson once per local day. Three distinct reviews fill the stars. The daily goal resets at local midnight while course progress stays saved.
- Use **Practice** for a quick round, retry only missed questions or choose the full set. Missed topics get priority in later short rounds. Practice results are separate from lesson reviews.
- Search across all lessons or choose a topic. On phones the topic buttons become one compact selector.

Progress, themes, bookmarks and missed topics live in this browser. Clearing site data removes them. There is no account, streak penalty or leaderboard. The fox illustration is an original AI-generated WebP.

## Learn by changing one thing

Press **Preview** on a lesson tile to play a short animation in the library. Open a guide and switch between **Watch** for a captioned movie, **Try it** for a hands-on experiment and **Code** for the walkthrough. Pause, drag the timeline or select one of the three steps to inspect a moment. With reduced motion enabled, use Play or step through manually.

![Animation showing npm start, Angular CLI and the local server](lesson-preview.gif)

The four RxJS lessons use the adjustable timeline below. The [Canvas renderer](src/illustrate.ts) draws scenes from playback time, so seeking works in either direction. [Story captions](src/stories.ts) explain the example without relying on motion. All examples run locally in your browser.

![Compare a build command with the development server in the interactive command diagram](command-flow.png)

- [Signals](https://garimabisht22.github.io/angular-decoded/#signals) ? increment a hidden counter, show it, and watch the dependency reconnect. The label uses a real Angular computed signal.
- [HttpClient](https://garimabisht22.github.io/angular-decoded/#http) ? switch from two subscriptions to one. A local cold RxJS observable counts mock requests without contacting a server.
- [Injectors](https://garimabisht22.github.io/angular-decoded/#di) ? edit one draft and compare shared and local stores.
- [Deferred views](https://garimabisht22.github.io/angular-decoded/#defer) ? move a CSS 3D layer into the app shell by triggering the chart. Compare an eager dependency.
- [Budgets](https://garimabisht22.github.io/angular-decoded/#budgets) ? drag the chart size across the warning and error thresholds.

Build, install, rendering and injector scenarios are teaching models with illustrative data. Motion respects the system reduced-motion preference. [Scenario data](src/examples.ts) and [diagram templates](src/visual.html) are separate from the written walkthroughs.

## Where to start

- [What runs when I type npm start?](https://garimabisht22.github.io/angular-decoded/#angular-json) Follow the actual script, CLI builder and development configuration in this repo.
- [Why did npm ci fail?](https://garimabisht22.github.io/angular-decoded/#npm-ci) Change the locked RxJS version and compare commands. The exercise models two stable versions with a fixed dependency range. It does not run npm in the browser.
- [Why is my component stale?](https://garimabisht22.github.io/angular-decoded/#onpush) Trace an object mutation and an event through an OnPush view.
- [Why did a build exceed its budget?](https://garimabisht22.github.io/angular-decoded/#budgets) Compare initial bundle size with transfer size.
- [Try the RxJS playground](https://garimabisht22.github.io/angular-decoded/#switchMap) and compare overlapping requests.

[Guide data](src/guides.ts) contains the three-step walkthroughs, official reference links and knowledge checks. The [catalog](src/catalog.ts) connects lessons to search, revision, bookmarks and practice. Tests check that examples for the workspace and dependency versions match the repository.

![Angular Decoded showing two cancelled search requests and one completed result](playground.png)

## A five-minute RxJS lesson

Three inputs arrive one second apart. Each inner observable takes 2.4 seconds to emit once and complete. The timeline begins at the end so you can read it without waiting. Choose **Play again** or drag the time slider.

| Operator | Default output | What happens when a new input arrives? |
| --- | --- | --- |
| [switchMap](https://garimabisht22.github.io/angular-decoded/#switchMap) | C | Unsubscribe from the previous inner observable and start the new one. |
| [mergeMap](https://garimabisht22.github.io/angular-decoded/#mergeMap) | A → B → C | Subscribe immediately. Outputs follow completion order in this one-emission simulation. |
| [concatMap](https://garimabisht22.github.io/angular-decoded/#concatMap) | A → B → C | Wait for the previous inner observable to complete. |
| [exhaustMap](https://garimabisht22.github.io/angular-decoded/#exhaustMap) | A | Discard the input if a subscription is active. |

**Experiment 1.** Compare mergeMap and concatMap. Both show A → B → C. Can you tell which finishes sooner? Under **Request settings**, double A’s duration. Predict the new order before looking at the output.

**Experiment 2.** Switch to exhaustMap, disable the slow first request and set the duration to 1.5 seconds. Use **How to read this run** to explain why C now gets through.

**Experiment 3.** Set the duration to 0.6 seconds and leave the interval at 1 second. Why do all four operators agree?

Each lesson includes a copyable TypeScript example, a common mistake and an expandable interview answer. The examples assume application-specific services and controls. Bookmarks, reviewed lessons and the theme stay in local storage on the current browser. Quiz scores reset on reload. Press `/` to search.

## How the visualizer works

- [trace.ts](src/trace.ts) runs real RxJS operators with a Subject, timers and VirtualTimeScheduler. It records arrival, subscription, teardown and output times. A teardown without an emission represents cancellation in this single-emission model. A task without a subscription was ignored.
- [main.ts](src/main.ts) uses Angular signals to compute the selected trace and a separate playback cursor. Seeking and changing speed do not start new requests.
- [lessons.ts](src/lessons.ts) contains the interview questions, examples and explanations. [app.html](src/app.html) renders the timeline, text alternatives, flash review and quiz.
- [Tests](test/trace.test.mjs) check cancellation, overlapping work, ordering, queue draining and idle periods.

No network requests are sent to a practice API. The simulation models subscription timing. Unsubscribing from a real HTTP call does not guarantee that the server rolled back its work.

## Run locally

Use Node 24.15+ in the 24.x series and npm.

```sh
npm ci
npm start
```

Visit http://localhost:4200. Run `npm test` for the scheduler, install exercise and lesson tests and `npm run build` for a production build. The [Pages workflow](.github/workflows/pages.yml) tests and builds pull requests, then deploys successful main branch builds under /angular-decoded/.

## Visual design

Inter for explanations, JetBrains Mono for operators and code, and Lucide icons. Warm ivory (`#F8F9F5`) and pale mint (`#DEF4E9`) frame the lessons. Deep teal (`#00695E`) highlights actions. Dark mode uses pine (`#091D1B`) with mint accents (`#74E0C5`). Amber, blue and teal distinguish the three requests, with letter labels and status text for readers who do not rely on color. The lesson player respects reduced-motion preferences.

Built by [Garima Bisht](https://github.com/Garimabisht22).
