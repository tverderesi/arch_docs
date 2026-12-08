import assert from "node:assert/strict";
import { test } from "node:test";
import { lintCatalogs } from "./catalog-rules.ts";

void test("accepts sorted matching catalogs and variable order changes", () => {
  assert.deepEqual(lintCatalogs({
    en: { demo: { greeting: "{{first}} {{last}}" } },
    es: { demo: { greeting: "{{last}} {{first}}" } },
    "pt-BR": { demo: { greeting: "Olá, {{first}} {{last}}" } },
  }), []);
});

void test("rejects nested unsorted, missing and extra keys, and mismatched variables", () => {
  assert.deepEqual(lintCatalogs({
    en: { demo: { alpha: "{{mine}}", beta: "two" } },
    es: { demo: { zeta: "extra", alpha: "{{yours}}" } },
  }), [
    "es: demo keys must be alphabetized",
    "es: placeholders differ for demo.alpha",
    "es: missing demo.beta",
    "es: unexpected demo.zeta",
  ]);
});
