import * as cheerio from "cheerio";
import { bullets, numbered } from "./text.js";

const array = x => x == null ? [] : Array.isArray(x) ? x : [x];
/** Plain text from a value that may hold HTML; block tags become line breaks. */
function textOf(value) {
  if (value == null || typeof value === "object") return "";
  const $ = cheerio.load(String(value).replace(/<(?:br|\/p|\/li|\/div|\/h\d)[^>]*>/gi, "\n"), null, false);
  const once = $.text();
  return (/&(?:#\d+|#x[\da-f]+|[a-z]+);|<\/?[a-z]/i.test(once) ? cheerio.load(once, null, false).text() : once).trim();
}
/** Some recipe plugins write "peppers ((red))" and "mushrooms (, sliced)". */
const tidyBrackets = s => s.replace(/\(\(([^()]*)\)\)/g, "($1)").replace(/\(\s*,\s*/g, "(");
const oneLine = v => textOf(v).replace(/\s+/g, " ");

export function formatTime(iso) {
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:[\d.]+S)?)?$/i.exec(String(iso ?? ""));
  if (!m) return undefined;
  const total = (+(m[1] ?? 0) * 24 + +(m[2] ?? 0)) * 60 + +(m[3] ?? 0);
  return [total >= 60 && `${Math.floor(total / 60)} hr`, total % 60 && `${total % 60} min`].filter(Boolean).join(" ") || undefined;
}

function findRecipe(node) {
  if (Array.isArray(node)) { for (const n of node) { const r = findRecipe(n); if (r) return r; } return null; }
  if (!node || typeof node !== "object") return null;
  if (array(node["@type"]).some(t => /(^|\/)Recipe$/.test(t))) return node;
  return findRecipe(node["@graph"]) ?? findRecipe(node.mainEntity) ?? findRecipe(node.mainEntityOfPage);
}
function stepItems(node) {
  if (typeof node === "string") return textOf(node).split(/\n+/);
  if (Array.isArray(node)) return node.flatMap(stepItems);
  if (!node || typeof node !== "object") return [];
  if (node.itemListElement) {
    const inner = array(node.itemListElement).flatMap(stepItems);
    const section = array(node["@type"]).includes("HowToSection") && oneLine(node.name);
    return section ? [{ group: section }, ...inner] : inner;
  }
  return [oneLine(node.text ?? node.name ?? "")];
}

/** The recipe in a page's structured data, or null if it has no full recipe. */
export function extractRecipe(html) {
  const $ = cheerio.load(html);
  let found = null;
  $('script[type*="ld+json" i]').each((_, el) => {
    if (found) return;
    const raw = $(el).text().trim().replace(/^<!--|-->$/g, "");
    try { found = findRecipe(JSON.parse(raw)); }
    catch { try { found = findRecipe(JSON.parse(raw.replace(/[\u0000-\u001f]+/g, " "))); } catch { /* not readable */ } }
  });
  if (!found) return null;
  const ingredients = bullets(array(found.recipeIngredient ?? found.ingredients).flatMap(i => textOf(i).split(/\n+/)).map(tidyBrackets));
  const steps = numbered(stepItems(found.recipeInstructions));
  if (!ingredients || !steps) return null;
  return { title: oneLine(found.name) || oneLine($("title").text()), time: formatTime(found.totalTime) ?? formatTime(found.cookTime), ingredients, steps };
}
