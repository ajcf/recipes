import { existsSync, mkdirSync } from "node:fs";
import { loadRecipes, searchText } from "../../lib/recipe.js";
import { checkPhotos } from "../../lib/photos.js";

const root = new URL("../../", import.meta.url).pathname;
const recipesDir = process.env.RECIPES_DIR ?? `${decodeURI(root)}recipes`;
const photosDir = process.env.PHOTOS_DIR ?? `${decodeURI(root)}photos`;

export default async function () {
  for (const d of [recipesDir, photosDir]) if (!existsSync(d)) mkdirSync(d);
  const sizes = await checkPhotos(photosDir);
  const counts = new Map();
  const recipes = loadRecipes(recipesDir).map(r => {
    if (r.photo && !sizes[r.photo]) throw new Error(`${r.file}: there is no photo named ${r.photo} in the photos folder`);
    const tags = r.tags.length ? r.tags : ["untagged"];
    for (const t of tags) counts.set(t, (counts.get(t) ?? 0) + 1);
    return { ...r, tags, search: searchText(r), tagData: JSON.stringify(tags), photoSize: sizes[r.photo] };
  });
  const tags = [...counts].map(([name, count]) => ({ name, count }))
    .sort((a, b) => (a.name === "untagged") - (b.name === "untagged") || a.name.localeCompare(b.name));
  return { recipes, tags };
}
