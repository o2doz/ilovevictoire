export interface Entry {
  id: string;
  options: Record<string, string>;
  correct: string[];
}
export interface Question extends Entry {
  text: string;
  explanation: string;
  image: string;
}
export interface Trip {
  ids: string[];
  index: number;
  draft: string[];
  answers: string[][];
  started: number;
  finished?: number;
}
export interface Book {
  version: 1;
  active: Partial<Record<number, Trip>>;
  history: Trip[];
}
export const sizes = [5, 10, 20] as const;
export const empty = (): Book => ({ version: 1, active: {}, history: [] });
export const exact = (a: string[], b: string[]) =>
  a.length === b.length && b.every((x) => a.includes(x));
export function score(t: Trip, bank: Entry[]) {
  return t.answers.filter((a, i) =>
    exact(a, bank.find((q) => q.id === t.ids[i])!.correct),
  ).length;
}
function update(s: Book, n: number, t: Trip): Book {
  return { ...s, active: { ...s.active, [n]: t } };
}
export function start(s: Book, n: number, bank: Entry[]): Book {
  if (s.active[n] || !sizes.some((size) => size === n) || bank.length < n)
    return s;
  const ids = bank.map((q) => q.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return update(s, n, {
    ids: ids.slice(0, n),
    index: 0,
    draft: [],
    answers: [],
    started: Date.now(),
  });
}
export function choose(s: Book, n: number, key: string, bank: Entry[]): Book {
  const t = s.active[n];
  if (!t || t.answers.length > t.index) return s;
  const q = bank.find((q) => q.id === t.ids[t.index]);
  if (!q || !Object.hasOwn(q.options, key)) return s;
  return update(s, n, {
    ...t,
    draft: t.draft.includes(key)
      ? t.draft.filter((k) => k !== key)
      : [...t.draft, key],
  });
}
export function confirm(s: Book, n: number): Book {
  const t = s.active[n];
  if (!t || !t.draft.length || t.answers.length !== t.index) return s;
  return update(s, n, { ...t, answers: [...t.answers, [...t.draft]] });
}
export function advance(s: Book, n: number): Book {
  const t = s.active[n];
  if (!t || t.answers.length !== t.index + 1) return s;
  if (t.answers.length < n)
    return update(s, n, { ...t, index: t.index + 1, draft: [] });
  const active = { ...s.active };
  delete active[n];
  return {
    ...s,
    active,
    history: [{ ...t, finished: Date.now() }, ...s.history],
  };
}
function valid(t: Trip, bank: Entry[], done: boolean) {
  if (
    !t ||
    !Array.isArray(t.ids) ||
    !sizes.some((n) => n === t.ids.length) ||
    new Set(t.ids).size !== t.ids.length ||
    !Number.isSafeInteger(t.started)
  )
    return false;
  const qs = t.ids.map((id) => bank.find((q) => q.id === id));
  if (qs.some((q) => !q)) return false;
  if (
    !Number.isInteger(t.index) ||
    t.index < 0 ||
    t.index >= qs.length ||
    !Array.isArray(t.answers) ||
    ![t.index, t.index + 1].includes(t.answers.length)
  )
    return false;
  const choices = (v: string[], i: number) =>
    Array.isArray(v) &&
    new Set(v).size === v.length &&
    v.every((k) => typeof k === "string" && Object.hasOwn(qs[i]!.options, k));
  if (
    !choices(t.draft, t.index) ||
    !t.answers.every((v, i) => choices(v, i) && v.length > 0)
  )
    return false;
  if (t.answers.length > t.index && !exact(t.draft, t.answers[t.index]))
    return false;
  return done
    ? Number.isSafeInteger(t.finished) && t.answers.length === qs.length
    : t.finished === undefined;
}
export function restore(raw: string | null, bank: Entry[]): Book {
  const result = empty();
  if (!raw) return result;
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.version !== 1) return result;
    for (const n of sizes) {
      const t = parsed.active?.[n];
      if (valid(t, bank, false) && t.ids.length === n) result.active[n] = t;
    }
    if (Array.isArray(parsed.history))
      result.history = parsed.history.filter((t: Trip) => valid(t, bank, true));
  } catch {
    /* A missing or unreadable local journal must not block revision. */
  }
  return result;
}
