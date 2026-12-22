import { Component, computed, input, signal } from "@angular/core";
import { defer, of } from "rxjs";
import { examples, bundle, editorCounts } from "./examples";
import { Icon } from "./icon";
import { installOutcome } from "./install";

@Component({
  selector: "lesson-visual",
  imports: [Icon],
  templateUrl: "./visual.html",
  styleUrl: "./visual.scss",
})
export class Visual {
  increment = (n: number) => n + 1;
  id = input.required<string>();
  mode = signal(0);
  replay = signal(0);
  count = signal(1);
  visible = signal(false);
  label = computed(() => (this.visible() ? String(this.count()) : "Hidden"));
  edits = signal(0);
  stores = computed(() => editorCounts(!this.mode(), this.edits()));
  chart = signal(180);
  report = computed(() => bundle(this.chart(), this.mode() === 1));
  locked = signal<"7.5.0" | "7.8.2">("7.5.0");
  command = signal<"npm ci" | "npm install">("npm ci");
  outcome = computed(() => installOutcome(this.locked(), this.command()));
  // Each subscription to the cold mock represents one request, with no external traffic.
  requests = computed(() => {
    let calls = 0;
    const user$ = defer(() => {
      calls++;
      return of({ name: "Mia", city: "Delhi" });
    });
    user$.subscribe();
    if (this.mode() === 0) user$.subscribe();
    return calls;
  });
  extra: Record<string, [string, string[]]> = {
    "npm-ci": ["Will the install succeed?", []],
    di: [
      "Do both editors see the same draft?",
      ["Root provider", "Local providers"],
    ],
    signals: ["Can count change without changing the label?", []],
    budgets: [
      "Can we stay below 500 kB?",
      ["Load chart now", "Load chart later"],
    ],
    defer: [
      "When does the chart download?",
      ["Page opens", "Chart in view", "Also used eagerly"],
    ],
    http: [
      "How many requests reach the API?",
      ["Two async pipes", "Bind once"],
    ],
    hydration: [
      "Can Angular reuse this DOM?",
      ["Matching HTML", "Wrap heading", "Fix markup"],
    ],
  };
  example = computed(() => examples[this.id()]);
  title = computed(() => this.example()?.title ?? this.extra[this.id()][0]);
  options = computed(() => this.example()?.choices ?? this.extra[this.id()][1]);
  frame = computed(() => this.example()?.frames[this.mode()]);
  select(i: number) {
    this.mode.set(i);
    this.replay.update((n) => n + 1);
  }
  reset() {
    this.select(0);
    this.count.set(1);
    this.visible.set(false);
    this.edits.set(0);
    this.chart.set(180);
    this.locked.set("7.5.0");
    this.command.set("npm ci");
  }
}
