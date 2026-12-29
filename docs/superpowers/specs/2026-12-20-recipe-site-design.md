# Recipe site design

Status: waiting for approval

## What it's for

A personal recipe collection, edited on a laptop and browsed on a phone. It
starts from existing Chrome bookmarks and is organized by tag.

**Decided by you:** GitHub Pages; full recipe plus source link; text files as
the way to edit; import the `recipes` bookmark folder plus the recipes found
outside it; quick add by pasting text or giving a URL, including by asking Claude;
optional photos, your own only.

Everything else here is a proposal you can change.

**Not included:** editing from the phone, accounts, meal planning,
shopping lists, scaling quantities, importing bookmarks a second time.

**It has failed if** adding a recipe is a chore, or a private bookmark
or a photo's location ends up on the public site.

## Approaches considered

1. **Text files, site rebuilds on push (chosen).** Least to build and maintain.
   Needs a text editor and git.
2. **Local edit page.** Nicer for bulk tagging, more to build. Can be added
   later on the same files.
3. **Editing on the live site.** Works from a phone, but needs a GitHub access
   key stored in each browser.

## Recipe files

One file per recipe, `recipes/<name>.md`:

    ---
    title: Skillet Cornbread
    tags: [bread, side]
    source: https://example.com/cornbread
    time: 35 min
    photo: skillet-cornbread.jpg
    ---
    ## Ingredients
    - 1 cup cornmeal

    ## Steps
    1. Heat the oven to 425°F.

    ## Notes

Only `title` is required. With no tags, the site shows `untagged`. With no
ingredients, steps or notes, it gets the tag `needs recipe` automatically and a
button to the original. The tag goes away once the recipe is filled in.

## The site

See `mockup.html`.

- Style: bistro, not diner (your call). White paper with a bottle green
  surround, wine red accents and a fine brass line. The main page is a plain
  list separated by space alone: no dividers, italics, dotted lines or cooking
  times. Times appear only on recipe pages. Type is Cochin, which comes with
  Macs and iPhones; other devices fall back to a similar serif.

- Home: search by name or ingredient, tags with counts, list in a random order
  that changes on each visit.
- On phones the tags are behind a Tags button; chosen tags stay visible.
- Recipes tagged `to try` are hidden until that tag is chosen or typed in the
  search box. Other tags' numbers leave them out.
- Choosing several tags shows recipes that have all of them. Each tag's number
  follows the chosen tags and the search: it is how many recipes choosing it would show.
- Recipe: title, time, source, tags, photo if there is one, ingredients, steps,
  notes. Photos never appear on the main page, and a recipe without one has no
  empty placeholder.
- Back returns to the same filters, order and place in the list.
- Built with Eleventy, a small tool that turns text files into web pages.
  GitHub rebuilds and publishes after each push to `main`. A file with a
  mistake stops the publish with a message naming it; the old site stays up.
- Pages ask search engines not to list them. They are still public.

## Importing bookmarks (once)

1. A one-time script reads Chrome's bookmarks and writes a local review list,
   which is never committed. Subfolder names become tags.
2. You delete any line that shouldn't go on a public site. Nothing is fetched
   or added to `recipes/` before this.
3. The script fetches what's left, at a gentle pace per site, and reads
   the structured recipe data most recipe pages include.
4. Pages that can't be read become link-only recipes. A local report says why.

This happens once, so there's no handling for later runs. The script is removed
from the repo afterwards; new recipes come in through quick add.

**Expected result.** In a random sample of 60 of the 371 bookmarks in the folder,
20 gave a full recipe and 24 sites refused automated requests. The rest
had no readable recipe, failed to load, needed a login, or weren't recipes. So
expect roughly a third to arrive complete. We won't work around sites that
refuse; those can be filled in by pasting, as you cook them.

**Outside the folder.** Of the 8 matches, 6 look like recipes: mushroom broth,
one bowl brownies, eggplant pasta, borscht, orange-ginger creamsicles, pasta e
fagioli. The other two, Supercook (a search tool) and "winning provider", are
left out.

## Quick add

- **Ask Claude:** paste a recipe or URL in a session in this folder. A
  `CLAUDE.md` file will hold the format and existing-tag rules, so any new
  session knows what to do.
- **Without Claude:** copy a URL or recipe text, then run `npm run add`. It
  reads the clipboard, saves the file and prints its location. Pasted text is
  split at headings such as "Ingredients" and "Instructions"; if there are
  none, it all goes under Notes for you to arrange.

Both fill in an existing link-only recipe when the source matches, and neither
overwrites a complete one. You review and push as usual.

## Photos

- Optional, and only ones you took. The import and quick add never copy
  pictures from other sites.
- Give Claude a photo and a recipe name, or run
  `npm run photo -- <recipe> <photo file>`. It accepts iPhone (HEIC), JPEG and
  PNG files, saves a resized JPEG in `photos/`, and adds the `photo` line.
- It removes hidden details, including location, before the photo enters the
  public repo. As a safety net, publishing stops if a photo still has a location.

## Testing

Automated tests cover reading recipes from pages, splitting pasted text,
never overwriting files, the review list, and removing location from photos. The site is checked at phone and
laptop sizes, then on the live address.

## Needed from you

- Review the import list before anything is published.
- Create the GitHub repo. It must be public on a free account.
