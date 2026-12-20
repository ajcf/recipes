import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { saveRecipe, sourceKey } from "../lib/save.js";
import { parseRecipe } from "../lib/recipe.js";
const dir = () => mkdtempSync(join(tmpdir(), "s-"));
const soup = { title: "Soup", tags: ["soups"], source: "https://a.com/soup", ingredients: "- water", steps: "1. Boil.", notes: "New note" };

test("adds, then refuses to overwrite a complete recipe", () => {
  const d = dir();
  assert.equal(saveRecipe(d, soup).status, "added");
  const before = readFileSync(join(d, "soup.md"), "utf8");
  assert.equal(saveRecipe(d, { ...soup, source: "http://www.a.com/soup/?utm_source=x#y", steps: "1. No." }).status, "exists");
  assert.equal(readFileSync(join(d, "soup.md"), "utf8"), before);
});
test("fills a link-only recipe, keeping its title, tags, photo and notes", () => {
  const d = dir();
  writeFileSync(join(d, "my-soup.md"), "---\ntitle: My Soup\ntags: [fave]\nsource: https://a.com/soup\nphoto: s.jpg\n---\n## Notes\nMine\n");
  assert.equal(saveRecipe(d, soup).status, "filled");
  const r = parseRecipe(readFileSync(join(d, "my-soup.md"), "utf8"), "my-soup.md");
  assert.equal(r.title, "My Soup"); assert.equal(r.photo, "s.jpg");
  assert.deepEqual(r.tags, ["fave", "soups"]);
  assert.equal(r.notes, "Mine\n\nNew note"); assert.equal(r.steps, "1. Boil.");
});
test("a different recipe with the same name gets its own file", () => {
  const d = dir(); saveRecipe(d, soup);
  assert.equal(saveRecipe(d, { ...soup, source: "https://b.com/soup" }).status, "added");
  assert.deepEqual(readdirSync(d).sort(), ["soup-2.md", "soup.md"]);
});
test("pasted text with no source fills a link-only recipe of the same name", () => {
  const d = dir(); saveRecipe(d, { title: "Soup", tags: [], source: "https://a.com/soup" });
  const { source, ...pasted } = soup;
  assert.equal(saveRecipe(d, pasted).status, "filled");
});
test("query strings that pick a page still count", () => assert.notEqual(sourceKey("https://a.com/?p=1"), sourceKey("https://a.com/?p=2")));
test("the AMP copy of a page is the same page", () => assert.equal(sourceKey("https://www.food.com/amp/recipe/x-1"), sourceKey("https://food.com/recipe/x-1/")));
test("tracking codes don't matter", () => assert.equal(sourceKey("https://a.com/x?fbclid=9#top"), sourceKey("https://a.com/x")));
