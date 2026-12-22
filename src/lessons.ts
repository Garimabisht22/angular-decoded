import type { Operator } from "./trace";
interface Lesson {
  title: string;
  rule: string;
  use: string;
  mistake: string;
  question: string;
  answer: string;
  code: string;
  why: string;
}
export const lessons: Record<Operator, Lesson> = {
  switchMap: {
    title: "Latest wins",
    rule: "A new input replaces the active request. Only the latest one stays subscribed.",
    use: "Search suggestions",
    mistake:
      "Unsubscribing cannot undo a write already processed by the server.",
    question: "Why can stale results still appear during a debounce?",
    answer:
      "Until debounceTime emits a new query, switchMap has no reason to unsubscribe. To stop the old search immediately, switch on each keystroke and put a timer inside the new inner stream.",
    code: `const results$ = search.valueChanges.pipe(
  debounceTime(300),
  distinctUntilChanged(),
  switchMap(query =>
    api.search(query).pipe(
      catchError(() => of([]))
    )
  )
);`,
    why: "A new debounced query replaces the previous search. Catching errors inside switchMap keeps future searches alive.",
  },
  mergeMap: {
    title: "Run in parallel",
    rule: "Start each request immediately. Results arrive in completion order.",
    use: "Independent uploads",
    mistake:
      "Completion order can differ from input order. A slow response may overwrite a newer one.",
    question: "How would you allow only three uploads at once?",
    answer:
      "Pass 3 as the second argument to mergeMap. Excess inputs wait for a slot. This bounds active subscriptions, but queued work can still grow.",
    code: `const uploaded$ = files$.pipe(
  mergeMap(file => api.upload(file), 3)
);`,
    why: "Up to three uploads run at once. Try slowing A in the timeline to see B and C finish first.",
  },
  concatMap: {
    title: "Wait in line",
    rule: "Queue inputs and run one request at a time, preserving their order.",
    use: "Ordered edits",
    mistake:
      "An inner stream that never completes blocks the queue. Fast inputs can create a backlog.",
    question: "Does concatMap wait for the first response or completion?",
    answer:
      "It waits for completion. An inner stream may emit multiple values. If it errors without a catch, the outer chain terminates and the queue is lost.",
    code: `const saved$ = edits$.pipe(
  concatMap(change =>
    api.save(change).pipe(
      catchError(error => of({ change, error }))
    )
  )
);`,
    why: "Each save starts after the previous one finishes. This example reports failures and continues. Stop instead if later edits depend on a successful save.",
  },
  exhaustMap: {
    title: "First wins while busy",
    rule: "Keep the active request and ignore new inputs until it finishes.",
    use: "Prevent repeat submissions",
    mistake:
      "Ignored events are never replayed. For payment flows, also enforce idempotency on the server.",
    question: "What if the first submission fails?",
    answer:
      "An uncaught error terminates the subscription. Handle the error in the inner stream and let that stream complete so the next click can be accepted.",
    code: `const submitted$ = submitClicks$.pipe(
  exhaustMap(() =>
    api.submit(form.getRawValue()).pipe(
      catchError(error => of({ error }))
    )
  )
);`,
    why: "Extra clicks during a submission are discarded. Shorten the duration to 1.5 s to see the third click accepted.",
  },
};
