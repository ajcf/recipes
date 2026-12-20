import { sectionName } from "./recipe.js";
import { bullets, numbered } from "./text.js";
const WEB = /^(?:source:?\s*|from:?\s*)?(https?:\/\/\S+)$/i;

/** Splits copied recipe text at its headings. Text it can't place goes in notes. */
export function parsePaste(text) {
  const lines = text.replace(/\r/g, "").split("\n").map(l => l.trim()).filter(Boolean);
  if (!lines.length) throw new Error("The text is empty. Copy a recipe first.");
  const parts = { ingredients: [], steps: [], notes: [] };
  let title, source, at = "notes";
  for (const line of lines) {
    const bare = line.replace(/^#+\s*/, "").replace(/\*\*/g, "");
    const web = WEB.exec(line);
    if (web && !source) { source = web[1]; continue; }
    const key = sectionName(bare);
    if (key) { at = key; continue; }
    if (title === undefined) { title = bare; continue; }
    if (at === "steps" && /^step\s*\d+[.:]?$/i.test(bare)) continue;
    if (at !== "notes" && /^[^\d•▢-].{0,58}:$/.test(bare)) parts[at].push({ group: bare.slice(0, -1) });
    else parts[at].push(line);
  }
  return { title, source, ingredients: bullets(parts.ingredients), steps: numbered(parts.steps), notes: parts.notes.join("\n\n") };
}
