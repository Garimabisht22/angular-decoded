import {
  Component,
  ElementRef,
  viewChild,
  signal,
  computed,
  input,
  OnDestroy,
  AfterViewInit,
} from "@angular/core";
import { duration, sceneAt, stories } from "./stories";
import { paint } from "./illustrate";
import { Icon } from "./icon";
@Component({
  selector: "concept-film",
  imports: [Icon],
  templateUrl: "./movie.html",
  styleUrl: "./movie.scss",
})
export class Movie implements AfterViewInit, OnDestroy {
  topic = input.required<string>();
  mini = input(false);
  screen = viewChild.required<ElementRef<HTMLCanvasElement>>("screen");
  started = signal(false);
  time = signal(0);
  playing = signal(false);
  captions = stories;
  scene = computed(() => sceneAt(this.time()).index);
  duration = duration;
  frame = 0;
  watcher?: IntersectionObserver;
  ngAfterViewInit() {
    const canvas = this.screen().nativeElement;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    this.draw(
      this.mini()
        ? this.topic() === "budgets" || this.topic() === "hydration"
          ? 6600
          : duration
        : reduced
          ? 3000
          : 0,
    );
    // Start only once and only while the movie is in the viewport.
    let start = !this.mini() && !reduced;
    this.watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        this.pause();
        return;
      }
      if (start && !this.time()) {
        start = false;
        this.play();
      }
    });
    this.watcher.observe(canvas);
  }
  draw(ms: number) {
    this.time.set(ms);
    paint(this.screen().nativeElement, this.topic(), ms);
  }
  seek(ms: number) {
    this.started.set(true);
    this.pause();
    this.draw(ms);
  }
  pause() {
    cancelAnimationFrame(this.frame);
    this.playing.set(false);
  }
  play() {
    this.started.set(true);
    if (this.playing()) {
      this.pause();
      return;
    }
    if (this.time() >= duration) this.draw(0);
    let last = performance.now();
    this.playing.set(true);
    const tick = (now: number) => {
      this.draw(
        Math.min(
          duration,
          this.time() + Math.max(0, Math.min(100, now - last)),
        ),
      );
      last = now;
      if (this.time() === duration) this.pause();
      else this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }
  ngOnDestroy() {
    this.pause();
    this.watcher?.disconnect();
  }
}
