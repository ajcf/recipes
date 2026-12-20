import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
const root = new URL("..", import.meta.url).pathname;
function build(files, photos = mkdtempSync(join(tmpdir(), "ph-"))) {
  const d = mkdtempSync(join(tmpdir(), "site-"));
  for (const [f, t] of Object.entries(files)) writeFileSync(join(d, f), t);
  const out = join(mkdtempSync(join(tmpdir(), "out-")), "_site");
  execFileSync("npx", ["eleventy", "--quiet", `--output=${out}`], { cwd: root, stdio: "pipe", env: { ...process.env, RECIPES_DIR: d, PHOTOS_DIR: photos } });
  return f => readFileSync(join(out, f), "utf8");
}
test("builds the list and recipe pages", () => {
  const read = build({
    "stew.md": "---\ntitle: Tom & \"Jerry\" {{ 7*7 }}\ntags: [meat, to try it]\nsource: https://www.a.com/x\n---\n## Ingredients\n- 1 <script>alert(1)</script>\n\n## Extra\nhello\n",
    "link.md": "---\ntitle: Link\nsource: https://a.com/y\n---\n" });
  const home = read("index.html"), stew = read("r/stew/index.html"), link = read("r/link/index.html");
  assert.match(home, /noindex/); assert.match(home, /2 recipes/); assert.match(home, /untagged, needs recipe/); assert.match(link, /\?tag=needs%20recipe/); assert.doesNotMatch(stew, /needs%20recipe/);
  assert.match(home, /href="r\/stew\/"/);
  assert.match(stew, /<title>Tom &amp; &quot;Jerry&quot; {{ 7\*7 }}<\/title>/);
  assert.doesNotMatch(stew, /<script>alert/); assert.match(stew, /<h2>Extra/); assert.match(stew, /\?tag=to%20try%20it/);
  assert.match(link, /Open the original/);
});
test("shows a photo on the recipe page only, and stops if it is missing", async () => {
  const photos = mkdtempSync(join(tmpdir(), "ph-"));
  await sharp({ create: { width: 20, height: 10, channels: 3, background: "red" } }).jpeg().toFile(join(photos, "a.jpg"));
  const a = { "a.md": "---\ntitle: A\nphoto: a.jpg\n---\n" };
  const read = build(a, photos);
  assert.match(read("r/a/index.html"), /photos\/a\.jpg" width="20" height="10"/);
  assert.ok(read("photos/a.jpg").length); assert.doesNotMatch(read("index.html"), /<img/);
  assert.throws(() => build(a), e => /a\.md/.test(String(e.stderr) + String(e.stdout)));
});
test("to try recipes are left out of the count and other tags' numbers", () => {
  const home = build({ "a.md": "---\ntitle: A\ntags: [meat]\n---\n", "b.md": "---\ntitle: B\ntags: [meat, to try]\n---\n" })("index.html");
  assert.match(home, />1 recipe</); assert.match(home, /meat <span>1</); assert.match(home, /to try <span>1</);
});
test("builds with no recipes yet", () => assert.match(build({})("index.html"), /0 recipes/));
test("a mistake stops the build and names the file", () =>
  assert.throws(() => build({ "oops.md": "---\ntags: x\n---\n" }), e => /oops\.md/.test(String(e.stderr) + String(e.stdout))));
