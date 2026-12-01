# Kebun Tunas — Sprout Season

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/faaatopoa-byte/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/faaatopoa-byte/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A small gardening game for the browser. You tend twenty beds through four seasons of
28 days each. Plant seeds, keep the soil watered, feed beds that have gone tired, brush
off aphids, pull weeds, and pick every crop when it ripens. Steady watering earns up to
three stars at harvest, and a crop sold in its favourite season pays half again. Earn
600 coins in one year and the garden names you Master Gardener.

Built for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).

## How to play

- Click a seed in the shop panel to select it, then click a bed to plant. Buy adds a seed.
- Tools: 1 Plant, 2 Water, 3 Harvest, 4 Fertilize (4c), 5 Clear aphids and weeds.
- Arrow keys or WASD move the gardener between beds. Enter uses the tool on her bed.
- Q and E change the selected seed, B buys one, Space ends the day, M mutes the sound.
- Watch the soil: the blue bar is moisture, the gold pips are fertility. Both carry
  over from day to day. Rain waters every bed for free, so check tomorrow's forecast
  before you spend the morning watering.

## The crops

| Crop | Days | Sells for | Favourite season |
| --- | --- | --- | --- |
| Carrot | 3 | 11c | Spring |
| Clover | 4 | 7c | Spring, Autumn (also restores soil) |
| Chili | 5 | 19c | Summer |
| Tomato | 6 | 24c | Summer |
| Sunflower | 7 | 34c | Summer |
| Corn | 8 | 38c | Summer, Autumn |
| Pumpkin | 12 | 72c | Autumn |

## Run it locally

```
node serve.ts
```

Then open http://localhost:8080. The game is plain static files under `game/`: no
build step, no network requests, sound synthesized with WebAudio.

## Layout

- `game/src/config.js` — crops, seasons, tools, layout, palette
- `game/src/state.js` — garden state and the seeded random generator
- `game/src/growth.js` — the overnight tick: soil, growth, aphids, calendar
- `game/src/tools.js` — plant, water, harvest, fertilize, clear, and the seed shop
- `game/src/render.js` — beds, crops at five stages, the gardener, particles
- `game/src/hud.js` — season calendar, inventory panel, tool bar, summary cards
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesized sound effects
- `game/src/shots.js` — the staged scenes behind the screenshots
- `game/src/main.js` — boot and the frame loop

## License

MIT. See [LICENSE](LICENSE).
