import { Component, computed, signal, HostListener } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { operators, simulate, type Operator, type Task } from "./trace";
import { lessons } from "./lessons";
import { Icon } from "./icon";
import { catalog, groups, questions, searchLessons } from "./catalog";
import { guides } from "./guides";
import { installOutcome } from "./install";
const pages = {
  home: "Lessons",
  notes: "Quick revision",
  quiz: "Practice",
  saved: "Saved",
};
type Page = keyof typeof pages | "lab" | "guide";
function restore(key: string): string[] {
  try {
    const list = JSON.parse(localStorage.getItem("ad-" + key) || "[]");
    return catalog
      .map((t) => t.id)
      .filter((x) => Array.isArray(list) && list.includes(x));
  } catch {
    return [];
  }
}
@Component({ selector: "app-root", imports: [Icon], templateUrl: "./app.html" })
class App {
  pages = pages;
  links = ["home", "notes", "quiz", "saved"] as const;
  catalog = catalog;
  groups = groups;
  id = signal("");
  step = signal(0);
  choice = signal(-1);
  guide = computed(() => guides.find((g) => g.id === this.id()));
  next = computed(
    () => catalog[catalog.findIndex((t) => t.id === this.id()) + 1],
  );
  locked = signal<"7.5.0" | "7.8.2">("7.5.0");
  command = signal<"npm ci" | "npm install">("npm ci");
  outcome = computed(() => installOutcome(this.locked(), this.command()));
  icons = ["ArrowRightLeft", "GitMerge", "ListOrdered", "Shield"] as const;
  ops = operators;
  lessons = lessons;
  page = signal<Page>("lab");
  op = signal<Operator>("switchMap");
  lesson = computed(() => lessons[this.op()]);
  dark = signal(document.documentElement.classList.contains("dark"));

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
  matches = computed(() =>
    searchLessons(this.query()).filter(
      (t) => this.page() !== "saved" || this.saved().includes(t.id),
    ),
  );
  sections = computed(() =>
    groups
      .map((group) => ({
        group,
        items: this.matches().filter((t) => t.group === group),
      }))
      .filter((s) => s.items.length),
  );
  index = signal(0);
  answers = signal<number[]>([]);
  questions = questions;
  title(id: string) {
    return catalog.find((t) => t.id === id)?.title;
  }
  constructor() {
    this.route();
  }
  @HostListener("window:hashchange") route() {
    const path = location.hash.slice(1);
    const id = path === "lab" ? "switchMap" : path;
    this.id.set(id);
    const operator = operators.find((o) => o === id);
    this.page.set(
      operator
        ? "lab"
        : this.guide()
          ? "guide"
          : (this.links.find((l) => l === id) ?? "home"),
    );
    this.op.set(operator ?? "switchMap");
    this.reset();
    this.step.set(0);
    this.choice.set(-1);
    this.query.set("");
    this.locked.set("7.5.0");
    this.command.set("npm ci");
    document
      .querySelectorAll("details[open]")
      .forEach((d) => d.removeAttribute("open"));
    window.scrollTo(0, 0);
    const page = this.page();
    document.title =
      page === "home"
        ? "Angular Decoded | Visual Angular lessons"
        : (page === "guide" || page === "lab" ? this.title(id) : pages[page]) +
          " | Angular Decoded";
    document.querySelector("main")?.focus({ preventScroll: true });
  }
  @HostListener("document:keydown", ["$event"]) shortcut(e: KeyboardEvent) {
    const input = document.getElementById("find");
    if (
      input &&
      e.key === "/" &&
      !e.ctrlKey &&
      !e.metaKey &&
      !(e.target instanceof HTMLInputElement)
    ) {
      e.preventDefault();
      input.focus();
    }
  }
  openFirst() {
    const item = this.matches()[0];
    if (item) location.hash = item.id;
  }
  toggle(key: "done" | "saved", op: string) {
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
    return this.answers().filter((a, i) => a === this.questions[i].correct)
      .length;
  }
  answer(op: number) {
    if (this.answers().length === this.index())
      this.answers.update((a) => [...a, op]);
  }
}
bootstrapApplication(App).catch(console.error);
