# Fish friends

A fish tank game for phone and computer. Choose your fish, read about them and play with them. In English and Hebrew.

**Play it here: https://bennekhanevich-commits.github.io/fish-friends/**

- **My fish**: choose from 16 kinds and keep up to 24 together. Name each one, feed it, and see its own trick (the spiny puffer puffs up, the blue tang plays dead).
- **Together**: with two fish or more they can swim as a school, dance in a circle or race each other.
- **Fish book**: size, life, home, food, company and three true facts for every fish. It can read aloud.
- **Games**: snack dash, a fish race for one or two players, hide and seek, and a quiz.
- **Tank**: coral reef, seagrass or deep sea, day and night, and decorations to buy with pearls from the games and the book.

Everything is saved in the player's own browser. No account, no ads. After the first visit it also works without internet.

## Photos

The fish, corals and backgrounds are real photos from iNaturalist, shared under CC BY 4.0 or CC0. We removed the backgrounds, turned the animals to face one way and softened the scenery. Every photographer is named in the game (Tank, Photos) and in `js/photos.js`.

## Endless fish book

The book shows six fish to start with. The search bar finds more than 37,000 real species, in Hebrew, English or by scientific name. Names, photos and text come live from iNaturalist and Wikipedia, each with its credit, so the search needs the internet. `tests/search.cjs` checks it.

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
| `js/photos.js` | Who took each photo, its licence and its source |
| `js/tank.js` | How the fish swim, eat and play together |
| `js/games.js` | Snack dash, race, hide and seek |
| `js/main.js` | Menus, quiz and buttons |
| `js/strings.js` | All the words, in both languages |
