export function localDay(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-");
}
export function suggest(ids: string[], reviewed: string[], last: string) {
  const remaining = ids.filter((id) => !reviewed.includes(id));
  if (remaining.includes(last)) return last;
  const after = ids.indexOf(last) + 1;
  return [...ids.slice(after), ...ids.slice(0, after)].find((id) =>
    remaining.includes(id),
  );
}
export function roundIds(ids: string[], missed: string[], start: number) {
  const ordered = [...ids.slice(start), ...ids.slice(0, start)];
  return [
    ...new Set([...missed.filter((id) => ids.includes(id)), ...ordered]),
  ].slice(0, 3);
}
