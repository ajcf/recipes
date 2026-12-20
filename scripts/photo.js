// npm run photo -- <recipe> <photo file>
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import YAML from "yaml";
import { loadRecipes, slugify } from "../lib/recipe.js";
import { preparePhoto } from "../lib/photos.js";
const recipes = process.env.RECIPES_DIR ?? "recipes", photos = process.env.PHOTOS_DIR ?? "photos";
try {
  const [name, photo] = process.argv.slice(2);
  if (!name || !photo) throw new Error('Use: npm run photo -- "<recipe name>" <photo file>');
  const want = slugify(name.replace(/^.*\//, "").replace(/\.md$/, ""));
  const all = loadRecipes(recipes);
  const exact = all.filter(r => r.slug === want || slugify(r.title) === want);
  const hits = exact.length ? exact : all.filter(r => slugify(r.title).includes(want));
  if (hits.length !== 1) throw new Error(hits.length ? `Several recipes match:\n${hits.map(r => `  ${r.slug}`).join("\n")}` : `No recipe matches "${name}".`);
  const [r] = hits, file = `${r.slug}.jpg`;
  mkdirSync(photos, { recursive: true });
  await preparePhoto(photo, `${photos}/${file}`);
  const text = readFileSync(`${recipes}/${r.file}`, "utf8").replace(/\r\n/g, "\n");
  const [whole, head] = text.match(/^\uFEFF?---\n([\s\S]*?)\n---/);
  const doc = YAML.parseDocument(head);
  doc.set("photo", file);
  writeFileSync(`${recipes}/${r.file}`, `---\n${doc.toString({ lineWidth: 0, flowCollectionPadding: false })}---${text.slice(whole.length)}`);
  console.log(`Added ${photos}/${file} to ${r.title}.`);
} catch (e) { console.error(e.message); process.exitCode = 1; }
