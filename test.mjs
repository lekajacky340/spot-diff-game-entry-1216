// Deterministic tests for BLOOM & BUZZ's rules (Node, no browser).
// Run: node test.mjs — every test must pass before screenshots.
import { createWorld, startLevel, clickAt, tick, useHint, remaining, SCREEN_PLAY, SCREEN_LEVEL_DONE, SCREEN_VICTORY, SCREEN_OVER } from './game/src/world.js';
import { makeRng } from './game/src/random.js';
import { LEVELS, TOTAL_DIFFS, PANEL } from './game/src/config.js';
import { paintPanel, resolveElement, diffAnchor } from './game/src/scene.js';

let passed = 0;
let failed = 0;
function check(name, cond) {
  if (cond) { passed += 1; console.log(`  ok ${name}`); }
  else { failed += 1; console.log(`FAIL ${name}`); }
}

// A canvas stand-in that absorbs every call: the painter must run clean on
// both panels without a real browser.
function stubCtx() {
  const fn = () => stub;
  const stub = new Proxy(fn, {
    get: () => stub,
    set: () => true,
    apply: () => stub,
  });
  return stub;
}

function fresh(level = 0, seed = 7) {
  const w = createWorld(seed);
  startLevel(w, level);
  return w;
}

console.log('BLOOM & BUZZ deterministic tests');

// 1. Same seed -> identical RNG stream.
{
  const a = makeRng(7);
  const b = makeRng(7);
  check('same seed -> identical rng', a() === b() && a() === b());
}
// 2. Diff counts per level: 8/10/12, total 30.
{
  const counts = LEVELS.map((l) => l.diffs.length);
  check('diff counts are 8/10/12', JSON.stringify(counts) === JSON.stringify([8, 10, 12]));
  check('total diffs is 30', TOTAL_DIFFS === 30);
}
// 3. Every diff targets a real element and a property that element has
//    (or a known optional prop: show/bloom/full/open/notch).
{
  const known = new Set(['rays', 'puffs', 'apples', 'c', 'show', 'petals', 'dots', 'bloom', 'y', 'wings', 'count', 'rings', 'tip', 'notch', 'full', 'open', 's', 'flip']);
  let bad = [];
  LEVELS.forEach((level, li) => {
    level.diffs.forEach((d, di) => {
      const el = level.elements[d.el];
      if (!el) bad.push(`L${li} d${di}: no element ${d.el}`);
      else if (!known.has(d.prop)) bad.push(`L${li} d${di}: unknown prop ${d.prop}`);
      else if (!(d.prop in el) && !['show', 'bloom', 'full', 'open', 'notch'].includes(d.prop)) bad.push(`L${li} d${di}: element lacks ${d.prop}`);
      if (d.a === d.b) bad.push(`L${li} d${di}: a === b`);
    });
  });
  check('all diffs valid', bad.length === 0);
  if (bad.length) console.log('   ' + bad.join('; '));
}
// 4. Anchors live inside the panel and spread across it.
{
  let out = 0;
  let spread = true;
  LEVELS.forEach((level) => {
    const xs = [];
    const ys = [];
    level.diffs.forEach((_, di) => {
      for (const side of ['L', 'R']) {
        const a = diffAnchor(level, di, side);
        xs.push(a.x);
        ys.push(a.y);
        if (a.x < 20 || a.x > PANEL.w - 20 || a.y < 20 || a.y > PANEL.h - 20) out++;
      }
    });
    if (Math.max(...xs) - Math.min(...xs) < 300 || Math.max(...ys) - Math.min(...ys) < 150) spread = false;
  });
  check('all anchors inside the panel', out === 0);
  check('anchors spread across the panel', spread);
}
// 5. Clicking a diff anchor finds it; clicking empty grass misses.
{
  const w = fresh(0);
  const a = diffAnchor(LEVELS[0], 4, 'L'); // the pink flower
  check('click on a diff finds it', clickAt(w, 'L', a.x, a.y) === 'found' && w.found.size === 1);
  check('score is 100 after first find', w.score === 100);
  check('a wrong click misses and breaks the streak', clickAt(w, 'L', 300, 430) === 'miss' && w.combo === 0);
}
// 6. Finding every difference clears the level; the last level wins.
{
  const w = fresh(0);
  LEVELS[0].diffs.forEach((_, i) => {
    const a = diffAnchor(LEVELS[0], i, 'R');
    clickAt(w, 'R', a.x, a.y);
  });
  check('clearing level 0 -> LEVEL_DONE', w.screen === SCREEN_LEVEL_DONE);
  check('time bonus added', w.score > LEVELS[0].diffs.length * 100);
  const w2 = fresh(2);
  LEVELS[2].diffs.forEach((_, i) => {
    const a = diffAnchor(LEVELS[2], i, 'L');
    clickAt(w2, 'L', a.x, a.y);
  });
  check('clearing level 2 -> VICTORY', w2.screen === SCREEN_VICTORY);
}
// 7. A hint spotlights an unfound difference and costs points.
{
  const w = fresh(1);
  w.score = 500;
  const before = w.hintsLeft;
  const ok = useHint(w);
  check('hint works', ok && w.hintsLeft === before - 1 && w.hintIndex !== null);
  check('hint costs 50', w.score === 450);
  check('hinted diff is unfound', !w.found.has(w.hintIndex));
  tick(w, 3);
  check('hint clears after 2.5s', w.hintIndex === null);
}
// 8. The clock running out ends the level.
{
  const w = fresh(0);
  tick(w, LEVELS[0].time + 1);
  check('timeout -> OVER', w.screen === SCREEN_OVER && w.timeLeft === 0);
}
// 9. The right panel really differs: overrides apply.
{
  const el = resolveElement(LEVELS[0], 4, 'R');
  check('right flower is smaller', el.s === 0.7);
  const fly = resolveElement(LEVELS[0], 8, 'R');
  check('right butterfly is bigger', fly.s === 1.4);
  const fish = resolveElement(LEVELS[1], 7, 'R');
  check('right fish faces the other way', fish.flip === true);
  const bee = resolveElement(LEVELS[0], 7, 'R');
  check('right bee is gone', bee.show === false);
  const frog = resolveElement(LEVELS[1], 6, 'R');
  check('right frog sits in the water', frog.y === 352);
}
// 9b. A big element's wide hit area catches a click on its edge.
{
  const w = fresh(2);
  check('blanket edge click finds it', clickAt(w, 'L', 205, 352) === 'found' && w.found.has(3));
  check('a miss shakes the board', (() => { const w2 = fresh(0); clickAt(w2, 'L', 300, 430); return w2.shake > 0; })());
}
// 10. Every level paints clean on a stub canvas, both panels.
{
  let threw = null;
  try {
    LEVELS.forEach((level) => {
      for (const side of ['L', 'R']) {
        paintPanel(stubCtx(), level, side, 0, new Set([0, 1]), 2);
      }
    });
  } catch (e) { threw = e; }
  check('all panels paint without throwing', threw === null);
  if (threw) console.log('   ' + threw.message);
}
// 11. index.html loads nothing over the network.
{
  const fs = await import('node:fs');
  const html = fs.readFileSync(new URL('./game/index.html', import.meta.url), 'utf8');
  const refs = [...html.matchAll(/(?:src|href)\s*=\s*"([^"]+)"/g)].map((m) => m[1]);
  check('no network references in index.html', refs.every((r) => !/^(https?:)?\/\//.test(r)));
}
// 12. Remaining counts down as differences are found.
{
  const w = fresh(2);
  check('12 remaining at start', remaining(w) === 12);
  const a = diffAnchor(LEVELS[2], 0, 'L');
  clickAt(w, 'L', a.x, a.y);
  check('11 remaining after one find', remaining(w) === 11);
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
