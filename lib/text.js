// Turns lines of plain text into the lists used in recipe files.
const tidy = s => s.replace(/\s+/g, " ").trim().replace(/[*_`[\]]/g, "\\$&").replace(/^([#>+-])/, "\\$1");
const isGroup = x => typeof x === "object";

/** Items are strings, or {group: "For the sauce"} to start a named group. */
function list(items, marker) {
  let out = "", n = 0;
  for (const item of items) {
    if (isGroup(item)) { out += `${out ? "\n" : ""}### ${tidy(item.group)}\n\n`; n = 0; }
    else if (tidy(item)) out += `${marker(++n)} ${tidy(item)}\n`;
  }
  return out.trim();
}
export const bullets = items => list(items.map(i => isGroup(i) ? i : i.replace(/^\s*[•▢□◦*·-]+\s*/, "")), () => "-");
export const numbered = items => list(items.map(i => isGroup(i) ? i : i.replace(/^\s*(?:step\s*)?\d+\s*[.):]\s+/i, "").replace(/^\s*[•▢□◦*·-]+\s*/, "")), n => `${n}.`);
