import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import YAML from "yaml";

export const plain = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export const slugify = text => plain(text).replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const SECTIONS = {
  ingredients: "ingredients", ingredient: "ingredients",
  steps: "steps", instructions: "steps", directions: "steps", method: "steps", preparation: "steps",
  notes: "notes", note: "notes",
};
export const sectionName = heading => SECTIONS[heading.trim().replace(/:$/, "").toLowerCase()];

export function normalizeTags(tags) {
  const list = Array.isArray(tags) ? tags : String(tags ?? "").split(",");
  return [...new Set(list.map(t => String(t).trim().toLowerCase()).filter(Boolean))];
}

/** Reads one recipe file. Any mistake is reported with the file's name. */
export function parseRecipe(text, filename) {
  const fail = why => { throw new Error(`${filename}: ${why}`); };
  const m = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---[ \t]*(?:\n([\s\S]*))?$/);
  if (!m) fail("the file must start with a header between two --- lines");
  let head;
  try { head = YAML.parse(m[1]); } catch (e) { fail(`the header has a mistake: ${e.message}`); }
  if (!head || typeof head !== "object" || Array.isArray(head)) fail("the header must have lines like title: Soup");
  if (head.title == null || typeof head.title === "object" || !String(head.title).trim()) fail("the title is missing");
  const source = head.source ? String(head.source) : undefined;
  if (source && !(/^https?:\/\//i.test(source) && URL.canParse(source))) fail("source must be a web address starting with http:// or https://");
  if (head.photo && !/^[^/\\]+$/.test(String(head.photo))) fail("photo must be just a file name from the photos folder");
  const slug = slugify(filename.replace(/\.md$/i, ""));
  if (!slug) fail("the file name needs at least one letter or number");

  const r = { slug, title: String(head.title).trim(), tags: normalizeTags(head.tags), source,
    time: head.time == null ? undefined : String(head.time), photo: head.photo ? String(head.photo) : undefined,
    intro: "", ingredients: "", steps: "", notes: "", other: [] };
  const [intro, ...parts] = (m[2] ?? "").split(/^## +/m);
  r.intro = intro.trim();
  for (const part of parts) {
    const [heading] = part.split("\n", 1);
    const body = part.slice(heading.length).trim();
    const key = sectionName(heading);
    if (key) r[key] = [r[key], body].filter(Boolean).join("\n\n");
    else r.other.push({ heading: heading.trim(), text: body });
  }
  r.linkOnly = Boolean(source) && !r.intro && !r.ingredients && !r.steps && !r.notes && !r.other.length;
  return r;
}

export function formatRecipe(r) {
  const head = { title: r.title, tags: r.tags ?? [] };
  for (const k of ["source", "time", "photo"]) if (r[k]) head[k] = r[k];
  const doc = new YAML.Document(head);
  doc.get("tags").flow = true;
  const body = [r.intro, r.ingredients && `## Ingredients\n${r.ingredients}`, r.steps && `## Steps\n${r.steps}`,
    ...(r.other ?? []).map(o => `## ${o.heading}\n${o.text}`), r.notes && `## Notes\n${r.notes}`].filter(Boolean);
  return `---\n${doc.toString({ lineWidth: 0, flowCollectionPadding: false })}---\n${body.join("\n\n")}${body.length ? "\n" : ""}`;
}

export function loadRecipes(dir) {
  const seen = new Map();
  const recipes = readdirSync(dir).filter(f => /\.md$/i.test(f)).map(file => {
    const r = parseRecipe(readFileSync(join(dir, file), "utf8"), file);
    if (seen.has(r.slug)) throw new Error(`${file} and ${seen.get(r.slug)} would have the same web address. Rename one.`);
    seen.set(r.slug, file);
    return { ...r, file };
  });
  return recipes.sort((a, b) => a.title.localeCompare(b.title, "en", { sensitivity: "base", numeric: true }));
}

export const searchText = r => plain([r.title, r.tags.join(" "), r.ingredients].join(" ")).replace(/[#*\\\s]+/g, " ").trim();
