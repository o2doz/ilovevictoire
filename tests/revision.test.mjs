import test from "node:test";
import assert from "node:assert/strict";
import {
  empty,
  start,
  choose,
  confirm,
  advance,
  exact,
  score,
  restore,
} from "../src/lib/revision.ts";

const bank = Array.from({ length: 24 }, (_, i) => ({
  id: String(i),
  options: { A: "a", B: "b", C: "c" },
  correct: ["A", "C"],
}));
const begin = () => start(empty(), 5, bank);
const active = (s) => s.active[5];

test("la pioche choisit la taille demandée sans doublons, deux balades peuvent coexister", () => {
  const s = start(begin(), 10, bank);
  for (const n of [5, 10]) assert.equal(new Set(s.active[n].ids).size, n);
  assert.deepEqual(start(s, 5, bank), s);
});
test("la correction est exacte, indépendante de l’ordre, pas de demi-point", () => {
  assert.equal(exact(["C", "A"], ["A", "C"]), true);
  for (const a of [[], ["A"], ["A", "B", "C"], ["A", "A"]])
    assert.equal(exact(a, ["A", "C"]), false);
});
test("choix multiples modifiables avant validation seulement", () => {
  let s = begin();
  assert.deepEqual(confirm(s, 5), s);
  assert.deepEqual(advance(s, 5), s);
  s = choose(choose(choose(s, 5, "B", bank), 5, "A", bank), 5, "B", bank);
  assert.deepEqual(active(s).draft, ["A"]);
  s = confirm(s, 5);
  assert.deepEqual(choose(s, 5, "C", bank), s);
  assert.deepEqual(confirm(s, 5), s);
  assert.equal(active(s).index, 0);
  assert.equal(active(advance(s, 5)).index, 1);
});
test("reprise fidèle du brouillon et de la correction après rechargement", () => {
  let s = choose(begin(), 5, "C", bank);
  assert.deepEqual(restore(JSON.stringify(s), bank), s);
  s = confirm(s, 5);
  assert.deepEqual(restore(JSON.stringify(s), bank), s);
});
test("la dernière étape archive exactement une fois et garde les réponses et le score", () => {
  let s = start(begin(), 10, bank);
  for (let i = 0; i < 5; i++) {
    s = choose(s, 5, "A", bank);
    if (i > 0) s = choose(s, 5, "C", bank);
    s = advance(confirm(s, 5), 5);
  }
  assert.equal(active(s), undefined);
  assert.ok(s.active[10]);
  assert.equal(s.history.length, 1);
  assert.equal(score(s.history[0], bank), 4);
  assert.equal(s.history[0].answers.length, 5);
  assert.deepEqual(restore(JSON.stringify(s), bank), s);
  assert.deepEqual(advance(s, 5), s);
});
test("stockage absent, illisible, incompatible et question disparue : retour sûr", () => {
  for (const raw of [null, "{", "null", '{"version":999}'])
    assert.deepEqual(restore(raw, bank), empty());
  const s = begin();
  active(s).ids[0] = "inconnu";
  assert.deepEqual(restore(JSON.stringify(s), bank), empty());
});
