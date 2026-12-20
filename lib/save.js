import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { realAddress } from "./fetch-page.js";
import { formatRecipe, loadRecipes, normalizeTags, slugify } from "./recipe.js";

/** Two addresses for the same page give the same key. */
export function sourceKey(url) {
  const u = new URL(realAddress(url));
  const path = u.pathname.replace(/^\/amp(?=\/)/, "").replace(/(\/|\.)amp\/?$/, "").replace(/\/+$/, "");
  return u.hostname.replace(/^www\./, "") + path + u.search;
}
const join2 = (a, b) => [a, b].filter(Boolean).join("\n\n");

/** Adds a recipe, or fills in one saved without ingredients and steps. Never overwrites a complete one. */
export function saveRecipe(dir, recipe) {
  mkdirSync(dir, { recursive: true });
  const all = loadRecipes(dir), name = slugify(recipe.title) || "recipe";
  const incomplete = r => !r.ingredients && !r.steps;
  const old = recipe.source
    ? all.find(r => r.source && sourceKey(r.source) === sourceKey(recipe.source))
    : all.find(r => r.slug === name && r.linkOnly);
  if (old) {
    if (!incomplete(old) || (!recipe.ingredients && !recipe.steps && !recipe.notes)) return { status: "exists", file: old.file };
    writeFileSync(join(dir, old.file), formatRecipe({ ...old, time: old.time ?? recipe.time, ingredients: recipe.ingredients, steps: recipe.steps,
      notes: join2(old.notes, recipe.notes), tags: normalizeTags([...old.tags, ...(recipe.tags ?? [])]) }));
    return { status: "filled", file: old.file };
  }
  let slug = name;
  for (let n = 2; all.some(r => r.slug === slug) || existsSync(join(dir, `${slug}.md`)); n++) slug = `${name}-${n}`;
  writeFileSync(join(dir, `${slug}.md`), formatRecipe({ ...recipe, tags: normalizeTags(recipe.tags) }), { flag: "wx" });
  return { status: "added", file: `${slug}.md` };
}
