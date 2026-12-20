import test from "node:test";
import assert from "node:assert/strict";
import { extractRecipe, formatTime } from "../lib/extract.js";
const page = o => `<title>T</title><script type="application/ld+json">{bad</script><script type='application/ld+json'>${JSON.stringify(o)}</script>`;

test("finds a recipe inside a graph, with sections", () => {
  const r = extractRecipe(page({ "@graph": [{ "@type": "WebPage" }, {
    "@type": ["Recipe"], name: "Mac &amp; Cheese", totalTime: "PT65M",
    recipeIngredient: ["1 cup  milk", "<b>2</b> eggs*", ""],
    recipeInstructions: [
      { "@type": "HowToSection", name: "Sauce", itemListElement: [{ "@type": "HowToStep", text: "1. Whisk." }] },
      { "@type": "HowToStep", text: "Bake." }] }] }));
  assert.equal(r.title, "Mac & Cheese");
  assert.equal(r.time, "1 hr 5 min");
  assert.equal(r.ingredients, "- 1 cup milk\n- 2 eggs\\*");
  assert.equal(r.steps, "### Sauce\n\n1. Whisk.\n2. Bake.");
});
test("splits one block of instructions into steps", () => {
  const go = t => extractRecipe(page([{ "@type": "Recipe", name: "A", recipeIngredient: ["x"], recipeInstructions: t }])).steps;
  assert.equal(go("<p>Mix.</p><p>Bake.</p>"), "1. Mix.\n2. Bake.");
  assert.equal(go("Mix.\nBake."), "1. Mix.\n2. Bake.");
});
test("returns null without both ingredients and steps", () => {
  assert.equal(extractRecipe("<p>hi</p>"), null);
  assert.equal(extractRecipe(page({ "@type": "Recipe", name: "A", recipeIngredient: ["x"] })), null);
});
test("tidies doubled brackets but keeps real nested ones", () => {
  const r = extractRecipe(page({ "@type": "Recipe", name: "A", recipeIngredient: ["2 peppers ((red))", "4 mushrooms (, sliced)", "beef (cubed (Note 1))"], recipeInstructions: "Cook." }));
  assert.equal(r.ingredients, "- 2 peppers (red)\n- 4 mushrooms (sliced)\n- beef (cubed (Note 1))");
});
test("removes tags that were encoded as text", () => {
  const r = extractRecipe(page({ "@type": "Recipe", name: "A", recipeIngredient: ["baked &lt;a href='x'&gt;crust&lt;/a&gt;"], recipeInstructions: "Cook." }));
  assert.equal(r.ingredients, "- baked crust");
});
test("times", () => {
  assert.equal(formatTime("PT25M"), "25 min");
  assert.equal(formatTime("P1DT2H"), "26 hr");
  assert.equal(formatTime("P0D"), undefined);
  assert.equal(formatTime("soon"), undefined);
});
