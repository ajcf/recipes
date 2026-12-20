# Recipes

A personal recipe site. Each recipe is a text file in `recipes/`. Pushing to
`main` publishes the site, which is **public**.

## Adding a recipe when asked

- Given a web address: `npm run add -- <address> --tags "soups, vegan"`. If the
  site refuses, don't work around it. Ask for the recipe text to be pasted.
- Given pasted text: write the file yourself in the format below. Keep the
  wording and quantities; leave out stories and adverts. Include `source` if known.
- Before adding, search `recipes/` for the same `source`. If that file has no
  ingredients or steps, fill it in and keep its tags and notes. Never overwrite a
  complete recipe without asking.
- Suggest tags from those already in use (`grep -h '^tags:' recipes/*.md | sort | uniq -c`).
  Ask before inventing a new one.
- Given a photo: `npm run photo -- "<recipe name>" <file>`. Never copy a photo
  into `photos/` directly, because it may contain its location. Only use
  photos the owner took.
- Run `npm test && npm run build` before saying it's done. Commit or push only when asked.

## Format

`recipes/skillet-cornbread.md`:

    ---
    title: Skillet Cornbread
    tags: [bread, side]
    source: https://example.com/cornbread
    time: 35 min
    photo: skillet-cornbread.jpg
    ---
    ## Ingredients
    - 1 cup cornmeal

    ### For the glaze

    - honey

    ## Steps
    1. Heat the oven to 425°F.

    ## Notes
    Anything else.

Only `title` is required. A file with just a
`source` gets the tag "needs recipe" on the site by itself; don't write that tag
in the file unless a recipe has content but is incomplete (then remove it once fixed).
Recipes tagged `to try` are hidden on the main page until that tag is chosen; remove
the tag once one has been cooked and liked.
Put quotes around a title that contains a colon.

## Code

`lib/` reads, checks and saves recipes. `site/` is the Eleventy site. Links must
stay relative, so the site works under any address. Main page style: plain list
in random order, no dividers, italics, cooking times or photos.
