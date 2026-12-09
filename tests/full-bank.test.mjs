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

test("banque du permis B sans collisions, photos et doubles questions complètes", () => {
  assert.ok(bank.every((q) => q.vehicle === "car"));
  assert.equal(bank.length, 3778);
  assert.equal(new Set(bank.map((q) => q.id)).size, 3778);
  assert.equal(bank.filter((q) => q.split === "train").length, 3025);
  assert.equal(bank.filter((q) => q.split === "test").length, 753);
  assert.equal(bank.filter((q) => q.parts?.length === 2).length, 992);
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
    "6e248e1ac38f8b1b02e9d80cd41dfc1c8f23bf6ca660f0adf04c1fd0671c8550",
  );
});
test("les clés binaires incohérentes ne pénalisent pas la révision", () => {
  const flagged = bank.filter((q) => q.ungraded);
  assert.equal(flagged.length, 6);
  const t = { ids: ["5", flagged[0].id], answers: [["B"], flagged[0].correct] };
  assert.equal(gradedCount(t, bank), 1);
  assert.equal(score(t, bank), 1);
});
test("migration locale : conserver les étapes auto, leurs choix et leur score", () => {
  const old = empty(),
    ids = ["hors-banque", "5", "15", "35", "37"];
  old.active[5] = {
    mode: 5,
    pool: "all",
    started: 1,
    ids,
    index: 1,
    answers: [["A"]],
    draft: ["B"],
  };
  old.history = [
    {
      ...old.active[5],
      index: 4,
      answers: [["A"], ["B"], ["B"], ["B"], ["B"]],
      draft: ["B"],
      finished: 2,
    },
  ];
  let stored;
  const s = restore(
    JSON.stringify(old),
    bank,
    (b) => (stored = JSON.stringify(b)),
  );
  const t = s.active[5];
  assert.equal(t.ids.length, 5);
  assert.equal(new Set(t.ids).size, 5);
  assert.equal(t.ids[0], "5");
  assert.equal(t.index, 0);
  assert.deepEqual(t.draft, ["B"]);
  assert.deepEqual(t.answers, []);
  assert.equal(s.history[0].ids.length, 4);
  assert.equal(score(s.history[0], bank), 4);
  assert.ok(!stored.includes("hors-banque") && !stored.includes('"pool"'));
  assert.deepEqual(restore(stored, bank), s);
});
test("une ancienne série entièrement hors banque disparaît du carnet", () => {
  const old = empty();
  old.active[5] = {
    mode: 5,
    pool: "all",
    started: 1,
    ids: ["a", "b", "c", "d", "e"],
    index: 0,
    answers: [],
    draft: [],
  };
  assert.deepEqual(restore(JSON.stringify(old), bank), empty());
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
