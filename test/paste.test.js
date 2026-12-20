import test from "node:test";
import assert from "node:assert/strict";
import { parsePaste } from "../lib/paste.js";
test("splits at headings", () => {
  const r = parsePaste("Corn Bread\nFrom grandma\nhttps://a.com/corn\n\nINGREDIENTS:\n• 1 cup cornmeal\nFor the glaze:\n▢ honey\n\nInstructions\n1. Mix.\n\nStep 2\nBake.\nNotes\nGood warm.");
  assert.equal(r.title, "Corn Bread");
  assert.equal(r.source, "https://a.com/corn");
  assert.equal(r.ingredients, "- 1 cup cornmeal\n\n### For the glaze\n\n- honey");
  assert.equal(r.steps, "1. Mix.\n2. Bake.");
  assert.equal(r.notes, "From grandma\n\nGood warm.");
});
test("with no headings everything after the title goes in notes", () => {
  const r = parsePaste("Toast\nbread\ntoast it");
  assert.equal(r.title, "Toast");
  assert.equal(r.notes, "bread\n\ntoast it");
  assert.equal(r.ingredients, "");
});
test("quantities are not mistaken for step numbers", () => {
  assert.equal(parsePaste("A\nIngredients\n1.5 cups milk\n2 eggs").ingredients, "- 1.5 cups milk\n- 2 eggs");
});
test("empty text is an error", () => assert.throws(() => parsePaste(" \n"), /empty/i));
