import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import bank from "../src/lib/questions.json" with { type: "json" };
import { formats } from "../src/lib/formats.ts";

test("ateliers voiture : adaptations françaises, score et photos vérifiables", () => {
  for (const f of formats.filter((f) => f.ids))
    for (const id of f.ids) {
      const q = bank.find((q) => q.id === id);
      assert.ok(q);
      assert.equal(q.vehicle, "car");
      assert.ok(
        !q.original,
        "les ateliers utilisent des adaptations manuelles",
      );
      assert.ok(q.correct.every((k) => q.options[k]));
      assert.equal(
        readFileSync(new URL("../public/" + q.image, import.meta.url)).toString(
          "ascii",
          8,
          12,
        ),
        "WEBP",
      );
    }
});
