# Eatin' Good Tonight

Recipes as text files, published as a small site with search and tags.

- **Edit:** change a file in `recipes/`, then commit and push. The site updates in a minute or two.
- **Add:** copy a recipe's web address or text, then run `npm run add`. Add tags with `npm run add -- --tags "soups, vegan"`.
- **Fill in a recipe that didn't import:** choose the "needs recipe" tag, open the original, copy its text, then run `npm run add -- --source "<its web address>"`. The tag goes away by itself.
- **Add a photo:** `npm run photo -- "Recipe name" photo.heic`. Always use this; it removes the photo's location.
- **Preview:** `npm start`, then open the address it prints.

First time on a computer: install Node 22 or newer, then run `npm install`.
