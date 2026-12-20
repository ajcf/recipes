import { existsSync, mkdirSync } from "node:fs";
import { loadRecipes, searchText } from "../../lib/recipe.js";
import { checkPhotos } from "../../lib/photos.js";

const TO_TRY = "to try";
const TODO = "needs recipe";
const last = name => [TODO, "untagged"].indexOf(name) + 1; // these two go after the real tags
const root = new URL("../../", import.meta.url).pathname;
const recipesDir = process.env.RECIPES_DIR ?? `${decodeURI(root)}recipes`;
const photosDir = process.env.PHOTOS_DIR ?? `${decodeURI(root)}photos`;

export default async function () {
  for (const d of [recipesDir, photosDir]) if (!existsSync(d)) mkdirSync(d);
  const sizes = await checkPhotos(photosDir);
  const counts = new Map();
  const recipes = loadRecipes(recipesDir).map(r => {
    if (r.photo && !sizes[r.photo]) throw new Error(`${r.file}: there is no photo named ${r.photo} in the photos folder`);
    // Link-only recipes get the to-do tag by themselves, so it goes away once they are filled in.
    const own = r.tags.length ? r.tags : ["untagged"];
    const tags = [...new Set([...own, ...(r.linkOnly ? [TODO] : [])])];
    // "To try" recipes are hidden until asked for, so the other tags' numbers leave them out.
    const hidden = tags.includes(TO_TRY);
    for (const t of tags) counts.set(t, (counts.get(t) ?? 0) + (!hidden || t === TO_TRY ? 1 : 0));
    return { ...r, tags, search: searchText(r), tagData: JSON.stringify(tags), photoSize: sizes[r.photo] };
  });
  const tags = [...counts].map(([name, count]) => ({ name, count }))
    .sort((a, b) => last(a.name) - last(b.name) || a.name.localeCompare(b.name));
  return { recipes, tags, shown: recipes.filter(r => !r.tags.includes(TO_TRY)).length };
}
