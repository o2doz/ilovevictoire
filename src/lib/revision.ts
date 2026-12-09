import { formats, formatFor, type Mode } from "./formats.ts";

export type Pool = "all" | "car" | "motorcycle";
export const poolName = (pool: Pool = "all") =>
  ({ all: "Auto + moto", car: "Auto", motorcycle: "Moto" })[pool];
export interface Entry {
  vehicle?: Exclude<Pool, "all">;
  ungraded?: boolean;
  id: string;
  options: Record<string, string>;
  correct: string[];
}
export interface Question extends Entry {
  text: string;
  explanation: string;
  image: string;
  split: "train" | "test";
  vehicle: "car" | "motorcycle";
  parts?: string[];
  original?: {
    parts: string[];
    options: Record<string, string>;
    explanation: string;
  };
}
export interface Trip {
  /** Absent from journals saved before named routes were introduced. */
  mode?: Mode;
  pool?: Pool;
  ids: string[];
  index: number;
  draft: string[];
  answers: string[][];
  started: number;
  finished?: number;
}
export interface Book {
  version: 1;
  active: Partial<Record<Mode, Trip>>;
  history: Trip[];
}
export const empty = (): Book => ({ version: 1, active: {}, history: [] });
export const exact = (a: string[], b: string[]) =>
  a.length === b.length && b.every((x) => a.includes(x));
export function gradedCount(t: Trip, bank: Entry[]) {
  return t.ids.filter((id) => !bank.find((q) => q.id === id)?.ungraded).length;
}
export function score(t: Trip, bank: Entry[]) {
  return t.answers.filter((a, i) => {
    const q = bank.find((q) => q.id === t.ids[i]);
    return q && !q.ungraded && exact(a, q.correct);
  }).length;
}
function update(s: Book, n: Mode, t: Trip): Book {
  return { ...s, active: { ...s.active, [n]: t } };
}
export function start(
  s: Book,
  n: Mode,
  bank: Entry[],
  pool: Pool = "all",
): Book {
  const format = formatFor(n);
  if (!format || s.active[n] || bank.length < format.n) return s;
  let ids: string[];
  if (format.ids) {
    const available = new Set(bank.map((q) => q.id));
    if (!format.ids.every((id) => available.has(id))) return s;
    ids = [...format.ids];
  } else {
    const seen = new Set(
      [...s.history, ...Object.values(s.active)].flatMap((t) => t?.ids ?? []),
    );
    const shuffled = bank
      .filter((q) => pool === "all" || q.vehicle === pool)
      .map((q) => q.id);
    if (shuffled.length < format.n) return s;
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    ids = [
      ...shuffled.filter((id) => !seen.has(id)),
      ...shuffled.filter((id) => seen.has(id)),
    ].slice(0, format.n);
  }
  return update(s, n, {
    mode: n,
    pool: format.ids ? "car" : pool,
    ids,
    index: 0,
    draft: [],
    answers: [],
    started: Date.now(),
  });
}
export function choose(s: Book, n: Mode, key: string, bank: Entry[]): Book {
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
export function confirm(s: Book, n: Mode): Book {
  const t = s.active[n];
  if (!t || !t.draft.length || t.answers.length !== t.index) return s;
  return update(s, n, { ...t, answers: [...t.answers, [...t.draft]] });
}
export function advance(s: Book, n: Mode): Book {
  const t = s.active[n];
  if (!t || t.answers.length !== t.index + 1) return s;
  if (t.answers.length < t.ids.length)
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
  const format = formatFor(t?.mode ?? t?.ids?.length);
  if (
    !t ||
    !format ||
    !Array.isArray(t.ids) ||
    format.n !== t.ids.length ||
    (format.ids && !format.ids.every((id, i) => t.ids[i] === id)) ||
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
    for (const { key } of formats) {
      const t = parsed.active?.[key];
      if (valid(t, bank, false) && (t.mode ?? t.ids.length) === key)
        result.active[key] = t;
    }
    if (Array.isArray(parsed.history))
      result.history = parsed.history.filter((t: Trip) => valid(t, bank, true));
  } catch {
    /* A missing or unreadable local journal must not block revision. */
  }
  return result;
}
