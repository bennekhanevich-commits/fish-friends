# Fish friends

A fish tank game for phone and computer. Choose your fish, read about them and play with them. In English and Hebrew.

- **My fish**: choose from 16 kinds and keep up to 24 together. Name each one, feed it, and see its own trick (the pufferfish puffs up, the blue tang plays dead).
- **Together**: with two fish or more they can swim as a school, dance in a circle or race each other.
- **Fish book**: size, life, home, food, company and three true facts for every fish. It can read aloud.
- **Games**: snack dash, a fish race for one or two players, hide and seek, and a quiz.
- **Tank**: three kinds of water, day and night, and decorations to buy with pearls from the games and the book.

Everything is saved in the player's own browser. No account, no ads. After the first visit it also works without internet.

## Work on it

Plain HTML, CSS and JavaScript with nothing to build.

```
python3 -m http.server 8123     # then open http://localhost:8123
node tests/play.cjs             # plays the whole game on a phone, a sideways phone and a PC (needs Playwright)
```

| File | What it holds |
|---|---|
| `js/data.js` | The fish and their facts. Add a fish here and draw it in `js/art.js` |
| `js/art.js` | Every drawing, in code |
| `js/tank.js` | How the fish swim, eat and play together |
| `js/games.js` | Snack dash, race, hide and seek |
| `js/main.js` | Menus, quiz and buttons |
| `js/strings.js` | All the words, in both languages |
