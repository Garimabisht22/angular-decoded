import { guides } from "./guides";
import { operators } from "./trace";
import { lessons } from "./lessons";
export const catalog = [
  ...guides.map(({ id, title, group, question, summary }) => ({
    id,
    title,
    group,
    question,
    summary,
  })),
  ...operators.map((id) => ({
    id,
    title: id,
    group: "RxJS playground",
    question: lessons[id].use + " · " + lessons[id].title,
    summary: lessons[id].rule,
  })),
];
export const questions = [
  ...guides.map(({ id, prompt, choices, correct, reason }) => ({
    id,
    prompt,
    choices,
    correct,
    reason,
  })),
  ...(["exhaustMap", "switchMap", "concatMap", "mergeMap"] as const).map(
    (id, i) => ({
      id,
      prompt: [
        "Which operator ignores repeat submissions while a save is running?",
        "A new query should stop older results from updating the view. Which operator fits?",
        "Every change must be saved after the previous save completes. What preserves order?",
        "Independent files can upload concurrently. You need each result as soon as it arrives. What fits?",
      ][i],
      choices: [...operators],
      correct: operators.indexOf(id),
      reason: lessons[id].rule,
    }),
  ),
];
export const groups = [...new Set(catalog.map((t) => t.group))];
export function searchLessons(query: string) {
  const words = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  return catalog.filter((t) => {
    const haystack = [t.id, t.title, t.question, t.summary, t.group]
      .join(" ")
      .toLowerCase();
    return words.every((w) => haystack.includes(w));
  });
}
