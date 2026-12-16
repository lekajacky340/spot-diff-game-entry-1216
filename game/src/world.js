// BLOOM & BUZZ game state. Pure logic, no DOM: the tests run this file
// in Node. Screens: TITLE, LEVELS, PLAY, LEVEL_DONE, VICTORY, OVER.
//
// Scoring: 100 per difference, +15 per step of the current streak, and a
// time bonus of 5 per second left when a level is cleared. A wrong click
// breaks the streak but costs no points. A hint costs 50 and spotlights
// one difference that is still unfound for 2.5 seconds.

import {
  LEVELS,
  TOTAL_DIFFS,
  POINTS_FIND,
  POINTS_COMBO,
  POINTS_TIME,
  HINT_COST,
  HINTS_PER_LEVEL,
  CLICK_RADIUS,
} from './config.js';
import { diffAnchor } from './scene.js';
import { makeRng } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_LEVELS = 'levels';
export const SCREEN_PLAY = 'play';
export const SCREEN_LEVEL_DONE = 'level_done';
export const SCREEN_VICTORY = 'victory';
export const SCREEN_OVER = 'over';

export function createWorld(seed = 7) {
  return {
    seed,
    rng: makeRng(seed),
    screen: SCREEN_TITLE,
    levelIndex: 0,
    found: new Set(),
    score: 0,
    combo: 0,
    bestCombo: 0,
    misses: 0,
    timeLeft: LEVELS[0].time,
    hintsLeft: HINTS_PER_LEVEL,
    hintIndex: null,
    hintTimer: 0,
    levelScores: [0, 0, 0],
    totalScore: 0,
    levelStartScore: 0,
    pops: [], // {x, y, side, t} — expanding rings on a fresh find
    missMarks: [], // {x, y, side, t} — fading red crosses on a wrong click
    shake: 0, // seconds of board jolt left after a miss
    muted: false,
    sound: null, // set by main.js: 'find' | 'miss' | 'hint' | 'win' | 'click' | 'over'
  };
}

export function levelOf(w) {
  return LEVELS[w.levelIndex];
}

export function remaining(w) {
  return levelOf(w).diffs.length - w.found.size;
}

export function startLevel(w, index) {
  w.levelIndex = index;
  w.found = new Set();
  w.combo = 0;
  w.timeLeft = LEVELS[index].time;
  w.hintsLeft = HINTS_PER_LEVEL;
  w.hintIndex = null;
  w.hintTimer = 0;
  w.pops = [];
  w.missMarks = [];
  w.levelStartScore = w.score;
  w.screen = SCREEN_PLAY;
}

export function startGame(w) {
  w.score = 0;
  w.totalScore = 0;
  w.levelScores = [0, 0, 0];
  w.bestCombo = 0;
  w.misses = 0;
  startLevel(w, 0);
}

// The nearest still-unfound difference to a click on one panel, if the
// click lands inside that difference's own hit area (most use
// CLICK_RADIUS; a few big elements like the picnic blanket carry their own
// wider `r` so a click anywhere on them counts).
export function diffAt(w, side, x, y) {
  const level = levelOf(w);
  let best = -1;
  let bestD = Infinity;
  for (let i = 0; i < level.diffs.length; i++) {
    if (w.found.has(i)) continue;
    const a = diffAnchor(level, i, side);
    const d = Math.hypot(a.x - x, a.y - y);
    const r = level.diffs[i].r ?? CLICK_RADIUS;
    if (d <= r && d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
}

export function clickAt(w, side, x, y) {
  if (w.screen !== SCREEN_PLAY) return 'ignored';
  const i = diffAt(w, side, x, y);
  if (i >= 0) {
    w.found.add(i);
    const gain = POINTS_FIND + w.combo * POINTS_COMBO;
    w.score += gain;
    w.combo += 1;
    if (w.combo > w.bestCombo) w.bestCombo = w.combo;
    w.pops.push({ di: i, side, t: 0 });
    w.sound = 'find';
    if (w.found.size === levelOf(w).diffs.length) {
      const timeBonus = Math.max(0, Math.ceil(w.timeLeft)) * POINTS_TIME;
      w.score += timeBonus;
      w.levelScores[w.levelIndex] = w.score - w.levelStartScore;
      w.sound = 'win';
      if (w.levelIndex === LEVELS.length - 1) {
        w.totalScore = w.score;
        w.screen = SCREEN_VICTORY;
      } else {
        w.screen = SCREEN_LEVEL_DONE;
      }
      return 'level_clear';
    }
    return 'found';
  }
  w.combo = 0;
  w.misses += 1;
  w.missMarks.push({ x, y, side, t: 0 });
  w.shake = 0.35; // the board jolts on a wrong click
  w.sound = 'miss';
  return 'miss';
}

export function useHint(w) {
  if (w.screen !== SCREEN_PLAY) return false;
  if (w.hintsLeft <= 0) return false;
  const level = levelOf(w);
  const unfound = level.diffs.map((_, i) => i).filter((i) => !w.found.has(i));
  if (unfound.length === 0) return false;
  const pick = unfound[Math.floor(w.rng() * unfound.length)];
  w.hintIndex = pick;
  w.hintTimer = 2.5;
  w.hintsLeft -= 1;
  w.score = Math.max(0, w.score - HINT_COST);
  w.sound = 'hint';
  return true;
}

export function nextLevel(w) {
  if (w.screen !== SCREEN_LEVEL_DONE) return;
  startLevel(w, w.levelIndex + 1);
}

export function tick(w, dt) {
  for (const p of w.pops) p.t += dt;
  w.pops = w.pops.filter((p) => p.t < 0.6);
  for (const m of w.missMarks) m.t += dt;
  w.missMarks = w.missMarks.filter((m) => m.t < 0.9);
  if (w.shake > 0) w.shake = Math.max(0, w.shake - dt);
  if (w.hintTimer > 0) {
    w.hintTimer -= dt;
    if (w.hintTimer <= 0) w.hintIndex = null;
  }
  if (w.screen === SCREEN_PLAY) {
    w.timeLeft -= dt;
    if (w.timeLeft <= 0) {
      w.timeLeft = 0;
      w.screen = SCREEN_OVER;
      w.sound = 'over';
    }
  }
}
