import test from "node:test";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import {
  empty,
  start,
  restore,
  choose,
  confirm,
  advance,
  score,
  gradedCount,
} from "../src/lib/revision.ts";
import { formats } from "../src/lib/formats.ts";
const bank = JSON.parse(
  readFileSync(new URL("../src/lib/questions.json", import.meta.url)),
);

test("train + test sans collisions, références WebP et 1 107 doubles questions complètes", () => {
  assert.equal(bank.length, 3931);
  assert.equal(new Set(bank.map((q) => q.id)).size, 3931);
  assert.equal(bank.filter((q) => q.split === "train").length, 3142);
  assert.equal(bank.filter((q) => q.split === "test").length, 789);
  assert.equal(bank.filter((q) => q.parts?.length === 2).length, 1107);
  for (const q of bank) {
    assert.ok(q.text.trim() && q.explanation.trim() && q.correct.length);
    assert.ok(Object.values(q.options).every((v) => v.trim()));
    assert.ok(q.correct.every((k) => k in q.options));
    assert.ok(
      statSync(new URL("../public/" + q.image, import.meta.url)).size > 100,
    );
    if (q.parts) assert.deepEqual(Object.keys(q.options), ["A", "B", "C", "D"]);
  }
});
test("clés et corrections identiques aux deux fichiers JSON de la révision épinglée", () => {
  const canonical = bank
    .toSorted((a, b) => Number(a.id) - Number(b.id))
    .map(
      (q) =>
        `${q.id}:${q.split}:${Object.keys(q.options).join("")}:${q.correct.join("")}\n`,
    )
    .join("");
  assert.equal(
    createHash("sha256").update(canonical).digest("hex"),
    "8390333d419f200ee407a1ec4ebb49dd2e956013858d583dd05561a118401d34",
  );
});
test("les clés binaires incohérentes ne pénalisent pas la révision", () => {
  const flagged = bank.filter((q) => q.ungraded);
  assert.equal(flagged.length, 6);
  const t = { ids: ["5", flagged[0].id], answers: [["B"], flagged[0].correct] };
  assert.equal(gradedCount(t, bank), 1);
  assert.equal(score(t, bank), 1);
});
test("filtre moto et reprise indépendante du filtre du prochain départ", () => {
  let s = start(empty(), 20, bank, "motorcycle");
  const moto = new Set(
    bank.filter((q) => q.vehicle === "motorcycle").map((q) => q.id),
  );
  assert.equal(moto.size, 153);
  assert.ok(s.active[20].ids.every((id) => moto.has(id)));
  assert.deepEqual(start(s, 20, bank, "car"), s);
  const cars = start(s, 10, bank, "car").active[10];
  assert.ok(cars.ids.every((id) => !moto.has(id)));
});
test("nouvelle série de 40 sans doublons, priorité aux questions encore inédites", () => {
  const s = empty();
  const unseen = bank.slice(-40).map((q) => q.id);
  s.history = [{ ids: bank.slice(0, -40).map((q) => q.id) }];
  const ids = start(s, 40, bank).active[40].ids;
  assert.deepEqual(new Set(ids), new Set(unseen));
});
test("parcours fixes rejouables, indépendants du nombre de questions et de la série libre", () => {
  const fixed = formats.filter((f) => f.ids);
  assert.ok(fixed.length >= 3);
  let s = start(empty(), 5, bank);
  for (const f of fixed) {
    assert.equal(new Set(f.ids).size, f.n);
    s = start(s, f.key, bank);
    assert.deepEqual(s.active[f.key].ids, f.ids);
  }
  assert.deepEqual(restore(JSON.stringify(s), bank), s);
  const f = fixed[0];
  for (const id of f.ids) {
    s = choose(s, f.key, bank.find((q) => q.id === id).correct[0], bank);
    s = advance(confirm(s, f.key), f.key);
  }
  assert.ok(s.active[5]);
  assert.deepEqual(s.history[0].ids, f.ids);
  assert.equal(s.history[0].mode, f.key);
  assert.deepEqual(start(s, f.key, bank).active[f.key].ids, f.ids);
});
test("une ancienne série à clé numérique reste jouable à l’identique", () => {
  const s = empty();
  s.active[5] = {
    ids: ["5", "15", "35", "37", "40"],
    started: 1,
    draft: ["B"],
    index: 0,
    answers: [],
  };
  assert.deepEqual(restore(JSON.stringify(s), bank), s);
});
