# spot-diff-game-entry-1216

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/lekajacky340/spot-diff-game-entry-1216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/lekajacky340/spot-diff-game-entry-1216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

BLOOM & BUZZ is a sunny spot-the-difference game set in one garden across
three times of day: Morning Garden, Pond Afternoon and Picnic Sunset. Two
near-identical pictures sit side by side; 30 hidden changes in all (8, 10
and 12 per level), every one a real state change — a colour, a count, a
position, a presence — never a pixel trick. Gold rings mark each find, a
daisy counter shows what is left, three hints per level spotlight a
difference that is still hiding, and streak scoring rewards a careful eye
against a ticking clock.

The scenes are painted by a small data-driven engine: every level is a list
of elements (sun, clouds, flowers, bees, frogs, fireflies), each drawn by
one canvas painter, and each difference overrides a single property of a
single element between the two panels.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Or open `game/index.html`
directly — the game runs from its own static files with no network request.

Click a difference on either picture. H = hint, R = restart the level,
M = sound, 1/2/3 = pick a level, Esc = menu. Screenshots are deterministic:
`?shot=cover|found|levels|victory&seed=7` freezes the game in that state.

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
