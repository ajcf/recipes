// npm run add                      use the web address or recipe text you copied
// npm run add -- <web address>     use this address
// Options: --tags "soups, vegan"   --source <web address> (where copied text came from)
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { extractRecipe } from "../lib/extract.js";
import { fetchPage, realAddress } from "../lib/fetch-page.js";
import { parsePaste } from "../lib/paste.js";
import { saveRecipe } from "../lib/save.js";

const dir = process.env.RECIPES_DIR ?? "recipes";
try {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { tags: { type: "string" }, source: { type: "string" }, file: { type: "string" } } });
  const input = (positionals[0] ?? (values.file ? readFileSync(values.file, "utf8") : execFileSync("pbpaste", { encoding: "utf8", env: { ...process.env, LC_CTYPE: "UTF-8" } }))).trim();
  let recipe, problem;
  if (/^https?:\/\/\S+$/i.test(input)) {
    const source = realAddress(input);
    try {
      recipe = extractRecipe(await fetchPage(source));
      if (!recipe) problem = "no recipe could be read from the page";
    } catch (e) { problem = e.message; }
    recipe = { title: nameFrom(source), ...recipe, source };
  } else {
    recipe = parsePaste(input);
    if (!recipe.title) throw new Error("The first line should be the recipe's name.");
    const from = values.source ?? recipe.source;
    recipe.source = from && realAddress(from);
  }
  const { status, file } = saveRecipe(dir, { ...recipe, tags: (values.tags ?? "").split(",") });
  if (problem) {
    console.log(`Couldn't copy the recipe: ${problem}.`);
    console.log(`${status === "exists" ? "Already saved" : "Saved as a link"}: ${dir}/${file}`);
    console.log(`To fill it in, copy the recipe text from the page, then run:\n  npm run add -- --source "${recipe.source}"`);
  } else console.log({ added: "Added", filled: "Filled in", exists: "Not changed, you already have this one" }[status] + `: ${dir}/${file}`);
} catch (e) { console.error(e.message); process.exitCode = 1; }

function nameFrom(url) {
  const u = new URL(url);
  const words = decodeURIComponent(u.pathname).split("/").filter(p => /[a-z]{3}/i.test(p)).pop()?.replace(/\.\w+$/, "").replace(/[-_+]+/g, " ").replace(/\b\d{3,}\b/g, "").trim();
  return words ? words[0].toUpperCase() + words.slice(1) : u.hostname;
}
