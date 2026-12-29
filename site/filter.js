const search = document.getElementById("search");
const tagButtons = [...document.querySelectorAll(".tag")];
const items = [...document.querySelectorAll("#list li")].map(el => ({ el, tags: JSON.parse(el.dataset.tags), text: el.dataset.search }));
const plain = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

// A new random order on each visit or reload. Going back from a recipe reuses
// the same order, so the list and your place in it don't change.
const goingBack = performance.getEntriesByType("navigation")[0]?.type === "back_forward";
const seed = (goingBack && history.state?.seed) || 1 + Math.floor(Math.random() * 2 ** 31);
const savedPosition = history.state?.y ?? 0; // read now, because update() replaces the saved state
let state = seed;
const random = () => (state = (state * 48271) % 2147483647) / 2147483647;
for (let i = items.length - 1; i > 0; i--) {
  const j = Math.floor(random() * (i + 1));
  [items[i], items[j]] = [items[j], items[i]];
}
document.getElementById("list").append(...items.map(item => item.el));

// On phones the tags sit behind a button. Chosen tags stay visible either way.
const toggle = document.getElementById("toggle");
let open = Boolean(goingBack && history.state?.open);
function showTags() {
  document.getElementById("tags").classList.toggle("closed", !open);
  toggle.setAttribute("aria-expanded", open);
  toggle.textContent = open ? "Hide tags" : "Tags";
}
toggle.hidden = false;
toggle.addEventListener("click", () => { open = !open; showTags(); update(); });
showTags();

// The address holds the filters, so going back from a recipe restores them.
const params = new URLSearchParams(location.search);
const chosen = new Set(params.getAll("tag"));
search.value = params.get("q") ?? "";

function update() {
  // "To try" recipes only show when asked for, by choosing the tag or typing it.
  const query = plain(search.value), typed = /\bto try\b/.test(query);
  const words = query.replace(/\bto try\b/g, " ").split(/\s+/).filter(Boolean);
  const wantToTry = typed || chosen.has("to try");
  let shown = 0;
  const counts = new Map(); // for each tag, how many recipes choosing it would show
  for (const { el, tags, text } of items) {
    const fits = [...chosen].every(t => tags.includes(t)) && words.every(w => text.includes(w));
    const toTry = tags.includes("to try");
    const match = fits && toTry === wantToTry;
    el.hidden = !match;
    if (match) shown++;
    if (match) for (const t of tags) counts.set(t, (counts.get(t) ?? 0) + 1);
    else if (fits && toTry) counts.set("to try", (counts.get("to try") ?? 0) + 1);
  }
  for (const b of tagButtons) {
    b.setAttribute("aria-pressed", chosen.has(b.dataset.tag));
    b.querySelector("span").textContent = counts.get(b.dataset.tag) ?? 0;
  }
  document.getElementById("count").textContent = `${shown} ${shown === 1 ? "recipe" : "recipes"}`;
  document.getElementById("none").hidden = shown > 0 || items.length === 0;
  const next = new URLSearchParams([...chosen].map(t => ["tag", t]));
  if (search.value.trim()) next.set("q", search.value);
  history.replaceState({ seed, open }, "", next.size ? `?${next}` : location.pathname);
}
for (const b of tagButtons) b.addEventListener("click", () => {
  const t = b.dataset.tag;
  if (!chosen.delete(t)) chosen.add(t);
  update();
});
for (const t of chosen) if (!tagButtons.some(b => b.dataset.tag === t)) chosen.delete(t);
search.addEventListener("input", update);
update();

// The browser would restore the scroll position before the shuffle is redone, so do it here.
history.scrollRestoration = "manual";
if (goingBack) scrollTo(0, savedPosition);
addEventListener("pageshow", e => { if (e.persisted) scrollTo(0, history.state?.y ?? 0); });
document.getElementById("list").addEventListener("click", () => history.replaceState({ seed, open, y: scrollY }, ""));
