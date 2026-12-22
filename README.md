# Angular Decoded

[Open the playground](https://garimabisht22.github.io/angular-decoded/) · [Quick revision](https://garimabisht22.github.io/angular-decoded/#notes) · [Interview practice](https://garimabisht22.github.io/angular-decoded/#quiz)

An interactive study guide for Angular developers. Start by predicting which requests will finish. Replay the same inputs with four different RxJS operators, then explain the difference in your own words.

![Angular Decoded showing two cancelled search requests and one completed result](playground.png)

## A five-minute lesson

Three inputs arrive one second apart. Each inner observable takes 2.4 seconds to emit once and complete. The timeline begins at the end so you can read it without waiting. Choose **Replay** or drag the time slider.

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

Visit http://localhost:4200. Run `npm test` for the scheduler tests and `npm run build` for a production build. The [Pages workflow](.github/workflows/pages.yml) tests and builds pull requests, then deploys successful main branch builds under /angular-decoded/.

## Visual design

Inter for explanations, JetBrains Mono for operators and code, Lucide icons and a hand-drawn SVG stream motif. Violet, blue and teal distinguish the three requests. Letter labels and status text communicate the same information without relying on color. Animation starts on demand.

Built by [Garima Bisht](https://github.com/Garimabisht22).
