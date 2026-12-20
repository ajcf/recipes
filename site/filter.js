const search = document.getElementById("search");
const tagButtons = [...document.querySelectorAll(".tag")];
const items = [...document.querySelectorAll("#list li")].map(el => ({ el, tags: JSON.parse(el.dataset.tags), text: el.dataset.search }));
const plain = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

// The address holds the filters, so going back from a recipe restores them.
const params = new URLSearchParams(location.search);
const chosen = new Set(params.getAll("tag"));
search.value = params.get("q") ?? "";

function update() {
  const words = plain(search.value).split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const { el, tags, text } of items) {
    const match = [...chosen].every(t => tags.includes(t)) && words.every(w => text.includes(w));
    el.hidden = !match;
    if (match) shown++;
  }
  for (const b of tagButtons) b.setAttribute("aria-pressed", chosen.has(b.dataset.tag));
  document.getElementById("count").textContent = `${shown} ${shown === 1 ? "recipe" : "recipes"}`;
  document.getElementById("none").hidden = shown > 0 || items.length === 0;
  const next = new URLSearchParams([...chosen].map(t => ["tag", t]));
  if (search.value.trim()) next.set("q", search.value);
  history.replaceState(null, "", next.size ? `?${next}` : location.pathname);
}
for (const b of tagButtons) b.addEventListener("click", () => {
  const t = b.dataset.tag;
  if (!chosen.delete(t)) chosen.add(t);
  update();
});
for (const t of chosen) if (!tagButtons.some(b => b.dataset.tag === t)) chosen.delete(t);
search.addEventListener("input", update);
update();
