import {
  VirtualTimeScheduler,
  Subject,
  timer,
  map,
  finalize,
  switchMap,
  mergeMap,
  concatMap,
  exhaustMap,
} from "rxjs";

export const operators = [
  "switchMap",
  "mergeMap",
  "concatMap",
  "exhaustMap",
] as const;
export type Operator = (typeof operators)[number];
export interface Task {
  id: string;
  arrival: number;
  start?: number;
  end?: number;
  result?: "Completed" | "Cancelled" | "Ignored";
}
export function simulate(
  op: Operator,
  duration = 2400,
  interval = 1000,
  slowFirst = false,
) {
  const clock = new VirtualTimeScheduler();
  const input = new Subject<Task>();
  const tasks: Task[] = ["A", "B", "C"].map((id, i) => ({
    id,
    arrival: i * interval,
  }));
  const output: Task[] = [];
  function request(task: Task) {
    task.start = clock.frame;
    return timer(duration * (slowFirst && task.id === "A" ? 2 : 1), clock).pipe(
      map(() => task),
      finalize(() => {
        task.end = clock.frame;
        task.result ??= "Cancelled";
      }),
    );
  }
  // Record actual subscription lifetimes. A queued value has no start until subscribed.
  const streams = {
    switchMap: () => input.pipe(switchMap(request)),
    concatMap: () => input.pipe(concatMap(request)),
    mergeMap: () => input.pipe(mergeMap(request)),
    exhaustMap: () => input.pipe(exhaustMap(request)),
  };
  streams[op]().subscribe((task) => {
    task.result = "Completed";
    output.push(task);
  });
  for (const task of tasks)
    clock.schedule(() => input.next(task), task.arrival);
  clock.schedule(() => input.complete(), tasks[2].arrival + 1);
  clock.flush();
  for (const task of tasks) task.result ??= "Ignored";
  const end = Math.max(...tasks.map((t) => t.end ?? t.arrival));
  return { tasks, output, end, span: Math.ceil((end + 300) / 1000) * 1000 };
}
