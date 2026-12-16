// Screenshot mode for BLOOM & BUZZ. `?shot=<name>&seed=<n>` sets the
// game up in a fixed, deterministic state so the four screenshots are
// real renders of the game's own code, taken by its maker:
//   cover   — the title screen over the Morning Garden panels
//   found   — mid-play: 4 differences found (gold rings on both panels),
//             4 still hiding, counter reading FOUND 4 / 8
//   levels  — the level-select screen with its three scene thumbnails
//   victory — the all-clear screen: confetti, total score, every level done
// Animation time is frozen at 0 in shot mode, so every render is identical.

import {
  SCREEN_TITLE,
  SCREEN_LEVELS,
  SCREEN_PLAY,
  SCREEN_VICTORY,
  startLevel,
} from './world.js';

export function applyShot(w, name) {
  switch (name) {
    case 'cover':
      w.screen = SCREEN_TITLE;
      w.levelIndex = 0;
      break;
    case 'found': {
      startLevel(w, 0);
      // four finds spread across the panel: sun rays, the smaller flower, the
      // bee and the bigger butterfly — markers in the sky, the flower bed and
      // the middle of the scene, with four differences still unfound.
      w.found = new Set([0, 3, 4, 5]);
      w.score = 480;
      w.combo = 2;
      w.bestCombo = 2;
      w.timeLeft = 62;
      break;
    }
    case 'levels':
      w.screen = SCREEN_LEVELS;
      w.levelIndex = 0;
      w.levelScores = [1250, 1300, 0];
      break;
    case 'victory':
      w.screen = SCREEN_VICTORY;
      w.levelIndex = 2;
      w.found = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
      w.score = 3850;
      w.totalScore = 3850;
      w.bestCombo = 9;
      w.misses = 2;
      w.levelScores = [1250, 1300, 1300];
      break;
    default:
      break;
  }
  return w;
}
