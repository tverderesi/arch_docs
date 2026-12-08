import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeLabel } from "./normalize-label.ts";

test("normalizes a non-empty label without rewriting it", () => {
  assert.equal(normalizeLabel("  Árvore  "), "Árvore");
});

test("returns null for an empty label", () => {
  assert.equal(normalizeLabel("  "), null);
});
