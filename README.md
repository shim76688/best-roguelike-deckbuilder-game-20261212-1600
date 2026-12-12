# Lanternfall

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/shim76688/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/shim76688/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder about the last lantern in a drowned clocktower.

You are **Wren, keeper of the last lantern**. The tower flooded, the great
Heart Bell went silent, and something vast now tolls in the dark below.
Descend ten floors of branching rooms — fights, elites, rests, a drowned
peddler's shop, sunken strongboxes and strange events — building a deck of
sparks, oil and bell-tones as you go. Every creature telegraphs its intent
(ATTACK / BLOCK / BUFF / HEX) before it acts, so each turn is a small puzzle:
block the crushing toll, or spend the energy finishing the moth first?

## What's in a run

- **Branching map** — nine flooded floors of rooms, then the Heart Bell
  Titan. Your road is yours: chase elites for relics, or rest and upgrade.
- **Intent-driven combat** — draw 5, spend 3 energy, play cards by click or
  keys `1`-`9`, end turn with `E`. Damage numbers, block, and statuses
  (Ember burn, Vulnerable, Weak, Strength) all resolve in the open.
- **A deck that becomes a plan** — 36 cards across common/uncommon/rare:
  stack Ember then detonate it, turn Block into bell-damage, exhaust cards
  for draw and energy, or lean on Powers that bend every turn.
- **12 relics** that rewrite the rules, a shop (cards, relics, healing,
  card removal), rest sites (heal or upgrade), and events with real choices.
- **Seeded runs** — `?seed=anything` reproduces a tower exactly; no two
  descents deal the same road.
- Original art and sound, drawn and synthesised in code (inline SVG +
  WebAudio). No network, no libraries, no assets.

## Play it

```sh
node serve.ts          # then open http://localhost:8080
```

Any static file server pointed at `game/` works too. Screenshot staging
states live at `?shot=combat`, `?shot=map`, `?shot=reward`, `?shot=boss`
(see `shots.json`).

## Layout

- `game/index.html` + `game/style.css` — page shell and the flooded-tower look
- `game/src/cards.js` — the 36-card catalogue and 12 relics
- `game/src/enemies.js` — bestiary, intent patterns, the two-phase boss
- `game/src/map.js` — branching room-map generation
- `game/src/combat.js` — piles, energy, statuses, powers, relic hooks
- `game/src/render.js` — SVG figures/icons and one builder per screen
- `game/src/audio.js` — WebAudio synth effects
- `game/src/rng.js` — seeded randomness
- `game/src/main.js` — run flow, rooms, shop/rest/events, keyboard
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`

MIT licensed. Built for the make.fun roguelike deckbuilder bounty linked above.
