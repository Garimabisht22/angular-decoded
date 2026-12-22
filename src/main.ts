import { Component, computed, signal, HostListener } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { operators, simulate, type Operator, type Task } from "./trace";
import { lessons } from "./lessons";
import { Icon } from "./icon";
const pages = {
  lab: "Playground",
  notes: "Quick revision",
  saved: "Bookmarks",
  quiz: "Interview practice",
};
type Page = keyof typeof pages;
function restore(key: string): Operator[] {
  try {
    const list = JSON.parse(localStorage.getItem("ad-" + key) || "[]");
    return operators.filter((x) => Array.isArray(list) && list.includes(x));
  } catch {
    return [];
  }
}
@Component({ selector: "app-root", imports: [Icon], templateUrl: "./app.html" })
class App {
  pages = pages;
  links = ["lab", "notes", "quiz", "saved"] as const;
  linkIcons = [
    "FlaskConical",
    "BookOpen",
    "GraduationCap",
    "Bookmark",
  ] as const;
  icons = ["ArrowRightLeft", "GitMerge", "ListOrdered", "Shield"] as const;
  ops = operators;
  lessons = lessons;
  page = signal<Page>("lab");
  op = signal<Operator>("switchMap");
  lesson = computed(() => lessons[this.op()]);
  dark = signal(document.documentElement.classList.contains("dark"));
  menu = signal(false);
  saved = signal(restore("saved"));
  done = signal(restore("done"));
  copied = signal("");
  speed = signal(1);
  duration = signal(2400);
  gap = signal(1000);
  slow = signal(false);
  trace = computed(() =>
    simulate(this.op(), this.duration(), this.gap(), this.slow()),
  );
  ticks = computed(() => {
    const span = this.trace().span;
    const n = span > 6000 ? 5 : span / 1000;
    return Array.from({ length: n + 1 }, (_, i) => (span * i) / n);
  });
  playing = signal(false);
  cursor = signal<number | null>(null);
  time = computed(() => this.cursor() ?? this.trace().span);
  frame = 0;
  query = signal("");
  searching = signal(false);
  matches = computed(() =>
    operators.filter((o) =>
      [o, lessons[o].use, lessons[o].title, lessons[o].rule]
        .join(" ")
        .toLowerCase()
        .includes(this.query().trim().toLowerCase()),
    ),
  );
  index = signal(0);
  answers = signal<Operator[]>([]);
  questions = [
    {
      text: "A submit button should ignore extra clicks until the current request finishes. Which operator fits?",
      op: "exhaustMap",
    },
    {
      text: "A user types three queries. When a new one arrives, older results should no longer update the view.",
      op: "switchMap",
    },
    {
      text: "Each document change must be saved after the previous save completes. Which operator preserves that order?",
      op: "concatMap",
    },
    {
      text: "Several files can upload concurrently. You want each result as soon as it arrives.",
      op: "mergeMap",
    },
  ] as const;
  constructor() {
    this.route();
  }
  @HostListener("window:hashchange") route() {
    const path = location.hash.slice(1);
    this.page.set(this.links.find((l) => l === path) ?? "lab");
    this.op.set(operators.find((o) => o === path) ?? "switchMap");
    this.reset();
    this.close();
    window.scrollTo(0, 0);
    document.title =
      (this.page() === "lab"
        ? this.op() + " · RxJS Playground"
        : pages[this.page()]) + " | Angular Decoded";
  }
  @HostListener("document:keydown.escape") close() {
    this.menu.set(false);
    this.searching.set(false);
    this.query.set("");
  }
  @HostListener("document:click", ["$event"]) outside(e: MouseEvent) {
    if (!(e.target as HTMLElement).closest(".search"))
      this.searching.set(false);
  }
  @HostListener("document:keydown", ["$event"]) shortcut(e: KeyboardEvent) {
    if (
      e.key === "/" &&
      !e.ctrlKey &&
      !e.metaKey &&
      !(e.target instanceof HTMLInputElement)
    ) {
      e.preventDefault();
      document.getElementById("find")?.focus();
    }
  }
  choose(op: Operator) {
    location.hash = op;
    this.close();
  }
  toggle(key: "done" | "saved", op: Operator) {
    const state = this[key];
    state.update((a) =>
      a.includes(op) ? a.filter((x) => x !== op) : [...a, op],
    );
    try {
      localStorage.setItem("ad-" + key, JSON.stringify(state()));
    } catch {}
  }
  theme() {
    this.dark.set(document.documentElement.classList.toggle("dark"));
    try {
      localStorage.setItem("ad-theme", this.dark() ? "dark" : "light");
    } catch {}
  }
  pct(n: number) {
    return (100 * n) / this.trace().span;
  }
  status(t: Task) {
    if (this.time() < t.arrival) return "Pending";
    if (t.start === undefined) return "Ignored";
    if (this.time() < t.start) return "Queued";
    return this.time() < (t.end ?? Infinity) ? "Running" : t.result!;
  }
  pause() {
    cancelAnimationFrame(this.frame);
    this.playing.set(false);
  }
  reset() {
    this.pause();
    this.cursor.set(null);
    this.copied.set("");
  }
  play() {
    if (this.playing()) {
      this.pause();
      return;
    }
    if (this.time() >= this.trace().span) this.cursor.set(0);
    this.playing.set(true);
    let last = performance.now();
    const tick = (now: number) => {
      this.cursor.set(
        Math.min(this.trace().span, this.time() + (now - last) * this.speed()),
      );
      last = now;
      if (this.time() >= this.trace().span) this.pause();
      else this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }
  getOutput() {
    return (
      this.trace()
        .output.filter((t) => t.end! <= this.time())
        .map((t) => t.id)
        .join(" → ") || "…"
    );
  }
  describe(t: Task) {
    const at = (ms: number) => (ms / 1000).toFixed(1) + "s";
    const arrival = t.id + " arrived at " + at(t.arrival);
    if (t.start === undefined)
      return (
        arrival + " while another request was running, so it never started."
      );
    const started =
      t.start === t.arrival
        ? t.id + " started at " + at(t.start)
        : arrival + " and waited until " + at(t.start) + " to start";
    return (
      started +
      (t.result === "Cancelled"
        ? ". The next input unsubscribed it at "
        : " and emitted at ") +
      at(t.end!) +
      "."
    );
  }
  async copy() {
    try {
      await navigator.clipboard.writeText(this.lesson().code);
      this.copied.set("Copied");
    } catch {
      this.copied.set("Select code manually");
    }
  }
  score() {
    return this.answers().filter((a, i) => a === this.questions[i].op).length;
  }
  answer(op: Operator) {
    if (this.answers().length === this.index())
      this.answers.update((a) => [...a, op]);
  }
}
bootstrapApplication(App).catch(console.error);
