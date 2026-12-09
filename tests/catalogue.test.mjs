import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import bank from "../src/lib/questions.json" with { type: "json" };

test("30 situations distinctes, choix valides et photos WebP livrées en local", () => {
  assert.equal(bank.length, 30);
  assert.equal(new Set(bank.map((q) => q.id)).size, bank.length);
  assert.ok(bank.some((q) => q.correct.length > 1));
  for (const q of bank) {
    assert.ok(q.text.trim() && q.explanation.trim() && q.correct.length);
    assert.ok(q.correct.every((k) => q.options[k]?.trim()));
    assert.equal(q.image, `scenes/${q.id}.webp`);
    const bytes = readFileSync(
      new URL("../public/" + q.image, import.meta.url),
    );
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
  }
});
