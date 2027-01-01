# Fish friends

A fish tank game for phone and computer. Choose your fish, read about them and play with them. In English and Hebrew.

**Play it here: https://bennekhanevich-commits.github.io/fish-friends/**

- **My fish**: choose from 16 kinds and keep up to 24 together. Name each one, feed it, and see its own trick (the spiny puffer puffs up, the blue tang plays dead).
- **Together**: with two fish or more they can swim as a school, dance in a circle or race each other.
- **Fish book**: size, life, home, food, company and three true facts for every fish. It can read aloud.
- **Any fish in your tank**: search for a fish and press "To my tank". The game cuts it out of a real photo right in the browser, and it swims, eats and plays like the rest.
- **Real food**: in "Be this fish" every fish hunts what its kind really eats, and its own special food counts three.
- **Games**: snack dash, a fish race for one or two players, hide and seek, and a quiz.
- **Tank**: coral reef, seagrass or deep sea, day and night, and decorations to buy with pearls from the games and the book.

Everything is saved in the player's own browser. No account, no ads. After the first visit it also works without internet.

## Photos

The fish, corals and backgrounds are real photos from iNaturalist, shared under CC BY 4.0 or CC0. We removed the backgrounds, turned the animals to face one way and softened the scenery. Every photographer is named in the game (Tank, Photos) and in `js/photos.js`.

## Endless fish book

The book shows six fish to start with. The search bar finds more than 37,000 real species, in Hebrew, English or by scientific name. Names, photos and text come live from iNaturalist and Wikipedia, each with its credit, so the search needs the internet. `tests/search.cjs` checks it.

## Bringing a searched fish to the tank

`js/wild.js` looks through the free photos of that fish, and `js/cutout.js` scores them and removes the background with a small model in `cut/` (about 16 MB, downloaded the first time a fish is added). A fish that runs off the edge of its photo is not used; if no photo shows a whole one, the real photo travels in a bubble. Photos whose licence forbids changes are skipped. The fish are kept in the browser. Foods come from the family each fish belongs to (`js/food.js`), not from a study of each single species. `tests/wild.cjs` checks all this.

## Work on it

Plain HTML, CSS and JavaScript with nothing to build.

```
python3 -m http.server 8123     # then open http://localhost:8123
node tests/play.cjs             # plays the whole game on a phone, a sideways phone and a PC (needs Playwright)
```

| File | What it holds |
|---|---|
| `js/data.js` | The fish and their facts. Add a fish here, its photo in `img/fish` and its credit in `js/photos.js` |
| `js/art.js` | Loads the photos, bends the fish as they swim, paints the tank |
| `js/search.js` | Searches every known fish on iNaturalist for the fish book |
| `js/wild.js`, `js/cutout.js`, `js/cut-worker.js` | Cut a searched fish out of its photo and keep it |
| `js/food.js` | What every kind of fish eats |
| `js/photos.js` | Who took each photo, its licence and its source |
| `js/tank.js` | How the fish swim, eat and play together |
| `js/games.js` | Snack dash, race, hide and seek |
| `js/main.js` | Menus, quiz and buttons |
| `js/strings.js` | All the words, in both languages |
