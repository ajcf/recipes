import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseRecipe, formatRecipe, loadRecipes, slugify, searchText } from "../lib/recipe.js";

const full = `---
title: "Crème Brûlée: the easy one"
tags: [Dessert, to try]
source: https://www.example.com/creme
time: 35 min
---
## Ingredients
- 2 cups cream

## Directions
1. Heat it.

## For serving
Use a torch.
`;

test("reads a full recipe", () => {
  const r = parseRecipe(full, "creme-brulee.md");
  assert.equal(r.title, "Crème Brûlée: the easy one");
  assert.deepEqual(r.tags, ["dessert", "to try"]);
  assert.equal(r.slug, "creme-brulee");
  assert.equal(r.ingredients, "- 2 cups cream");
  assert.equal(r.steps, "1. Heat it.");
  assert.equal(r.linkOnly, false);
});
test("keeps sections with unexpected headings", () => {
  assert.deepEqual(parseRecipe(full, "a.md").other, [{ heading: "For serving", text: "Use a torch." }]);
});
test("a recipe with only a source is link only", () => {
  assert.equal(parseRecipe("---\ntitle: Soup\nsource: https://a.com/x\n---\n", "a.md").linkOnly, true);
  assert.equal(parseRecipe("---\ntitle: Soup\n---\nJust text", "a.md").linkOnly, false);
});
test("mistakes name the file", () => {
  for (const bad of ["no header", "---\ntags: [a]\n---\n", "---\ntitle: [oops\n---\n", "---\ntitle: A\nsource: javascript:alert(1)\n---\n"])
    assert.throws(() => parseRecipe(bad, "bad.md"), /bad\.md/);
});
test("format then parse gives the same recipe", () => {
  const r = parseRecipe(full, "a.md");
  assert.deepEqual(parseRecipe(formatRecipe(r), "a.md"), r);
});
test("slugs and search ignore accents", () => {
  assert.equal(slugify("Crème Brûlée & Friends!"), "creme-brulee-friends");
  assert.match(searchText(parseRecipe(full, "a.md")), /creme brulee.*cream/s);
});
test("loads sorted, and rejects two files with the same address", () => {
  const d = mkdtempSync(join(tmpdir(), "r-"));
  writeFileSync(join(d, "z.md"), "---\ntitle: apple\n---\n");
  writeFileSync(join(d, "a.md"), "---\ntitle: Zucchini\n---\n");
  assert.deepEqual(loadRecipes(d).map(r => r.title), ["apple", "Zucchini"]);
  writeFileSync(join(d, "Z!.md"), "---\ntitle: b\n---\n");
  assert.throws(() => loadRecipes(d), /same/);
});
