# Recipe Site Implementation Plan

**Goal:** A tag-filtered recipe site on GitHub Pages, built from text files, with quick add, photos and a one-time bookmark import.

**Architecture:** `lib/` holds all reading, checking and writing of recipes. Eleventy gets its data from `lib/`, never by treating recipe files as templates. Scripts are thin wrappers over `lib/`.

**Tech stack:** Node 22, Eleventy 3, cheerio, markdown-it, sharp, yaml, node:test.

**Spec:** `docs/superpowers/specs/2026-12-20-recipe-site-design.md`

## Global constraints

- Links inside the site are relative, so it works under any repo name.
- Recipe text is never rendered as raw HTML; `source` must be http or https.
- Photos contain no EXIF, XMP or IPTC data.
- Nothing is fetched or written to `recipes/` from bookmarks before the review.
- The fetcher identifies itself honestly and does not work around refusals.

## Review focus

- A hand-made file with a typo in its header: the build names the file.
- A section with an unexpected heading: still shown, never dropped.
- Accented names: searching "creme" finds "Crème".
- Pasted text with no headings: kept whole under Notes.
- A link-only recipe with your own notes or tags: filling it in keeps them.

## Tasks

1. **Recipe files:** `lib/recipe.js` - `parseRecipe(text, filename)`,
   `formatRecipe(recipe)`, `loadRecipes(dir)`, `slugify(text)`.
   Test: `test/recipe.test.js`.
2. **Site:** `eleventy.config.js`, `site/` (home, recipe page, style, filter
   script), `.github/workflows/publish.yml`. Test: `test/site.test.js` builds
   it and checks the output.
3. **Reading recipes:** `lib/extract.js` - `extractRecipe(html)`;
   `lib/paste.js` - `parsePaste(text)`; `lib/fetch-page.js` - `fetchPage(url)`.
   Tests: `test/extract.test.js`, `test/paste.test.js`.
4. **Quick add:** `lib/save.js` - `saveRecipe(dir, recipe)` returning
   `{status: "added" | "filled" | "exists", file}`; `scripts/add.js`.
   Test: `test/save.test.js`.
5. **Photos:** `lib/photos.js` - `preparePhoto(input, output)`,
   `checkPhotos(dir)`; `scripts/photo.js`. Test: `test/photos.test.js`.
6. **Import (removed after use):** `scripts/import/` - `list.js` writes
   `import-review.txt`, `run.js` reads it and writes `import-report.txt`.
   Both files are ignored by git. Test: `scripts/import/import.test.js`.
7. **Instructions:** `CLAUDE.md`, `README.md`.
