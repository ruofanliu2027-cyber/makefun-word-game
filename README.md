[![make.fun bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ruofanliu2027-cyber/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ruofanliu2027-cyber/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Last-Letter Loom

An original browser word game for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

**The twist:** the loom holds one golden letter, and every word you spell must
start with it. The moment you submit a word, its **last letter becomes the new
loom letter** — so each word chooses the next word's first letter. Chain words
without breaking the streak and every word in a row adds a +2 chain bonus.

## How to play

1. The loom holds one golden letter. Every word must start with it.
2. Click tiles — or type letters — to spell a word of 3–7 letters, then SUBMIT.
3. The word must be a real word from the Loom's book of everyday words.
4. Stuck? RE-WEAVE draws a fresh hand (5 points, 3 per round).
5. A round lasts 90 seconds. Long words and long chains score the most.

## Controls

- Mouse: click tiles and buttons.
- Keyboard: `A–Z` pick a letter, `Backspace` undo, `Enter` submit,
  `Shift+R` re-weave, `Space` start.

## Run it

No install, no network. Serve `game/` with any static server and open
`index.html` in desktop Chrome:

```
node serve.ts
# open http://localhost:8080
```

Screenshots are staged deterministically with `?shot=start|play|end&seed=7`
(see `shots.json`).

## Layout

- `game/index.html` — page shell
- `game/styles.css` — all styling
- `game/src/words.js` — the Loom's book of words, letter values, the bag
- `game/src/random.js` — seeded random source
- `game/src/loom.js` — the rules and the round (no DOM)
- `game/src/render.js` — builds the page and repaints it from the state
- `game/src/input.js` — mouse and keyboard input
- `game/src/shots.js` — the screenshot scenes
- `game/src/main.js` — boot and the game loop
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`
- `vendor/makefun-game.ts` — the dossier library, copied unchanged from the kit
