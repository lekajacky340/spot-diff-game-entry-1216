// BLOOM & BUZZ bootstrap: canvas, input, the game loop and shot mode.
// Static files only — no network request after the page loads.

import { GAME_W, GAME_H, PANEL, LEVELS } from './config.js';
import {
  createWorld,
  startGame,
  startLevel,
  nextLevel,
  clickAt,
  useHint,
  tick,
  SCREEN_TITLE,
  SCREEN_LEVELS,
  SCREEN_PLAY,
  SCREEN_LEVEL_DONE,
  SCREEN_VICTORY,
  SCREEN_OVER,
} from './world.js';
import { render, screenButtons } from './render.js';
import { applyShot } from './shots.js';
import { play, unlock, setMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');
const SHOT_MODE = shot !== null;

const w = createWorld(seed);
if (shot) applyShot(w, shot);

function toCanvas(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - r.left) / r.width) * GAME_W,
    y: ((ev.clientY - r.top) / r.height) * GAME_H,
  };
}

function panelAt(p) {
  if (p.y >= PANEL.y && p.y <= PANEL.y + PANEL.h) {
    if (p.x >= PANEL.x1 && p.x <= PANEL.x1 + PANEL.w) return { side: 'L', x: p.x - PANEL.x1, y: p.y - PANEL.y };
    if (p.x >= PANEL.x2 && p.x <= PANEL.x2 + PANEL.w) return { side: 'R', x: p.x - PANEL.x2, y: p.y - PANEL.y };
  }
  return null;
}

function doAction(action) {
  switch (action) {
    case 'start':
      play('click');
      startGame(w);
      break;
    case 'levels':
      play('click');
      w.screen = SCREEN_LEVELS;
      break;
    case 'menu':
      play('click');
      w.screen = SCREEN_TITLE;
      w.levelIndex = 0;
      break;
    case 'next':
      play('click');
      nextLevel(w);
      break;
    case 'replay':
      play('click');
      startLevel(w, w.levelIndex);
      break;
    case 'retry':
      play('click');
      startLevel(w, w.levelIndex);
      break;
    case 'again':
      play('click');
      startGame(w);
      break;
    case 'hint':
      useHint(w);
      break;
    case 'restart':
      play('click');
      startLevel(w, w.levelIndex);
      break;
    case 'sound':
      w.muted = !w.muted;
      setMuted(w.muted);
      break;
    default:
      if (action.startsWith('level:')) {
        play('click');
        startLevel(w, Number(action.slice(6)));
      }
      break;
  }
}

canvas.addEventListener('click', (ev) => {
  unlock();
  const p = toCanvas(ev);
  for (const b of screenButtons(w)) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      doAction(b.action);
      return;
    }
  }
  if (w.screen === SCREEN_PLAY) {
    const hit = panelAt(p);
    if (hit) clickAt(w, hit.side, hit.x, hit.y);
  } else if (w.screen === SCREEN_TITLE) {
    startGame(w);
  }
});

window.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && (w.screen === SCREEN_TITLE || w.screen === SCREEN_LEVELS)) {
    startGame(w);
  } else if (ev.key === 'h' || ev.key === 'H') {
    useHint(w);
  } else if (ev.key === 'r' || ev.key === 'R') {
    if (w.screen === SCREEN_PLAY) startLevel(w, w.levelIndex);
  } else if (ev.key === 'm' || ev.key === 'M') {
    w.muted = !w.muted;
    setMuted(w.muted);
  } else if (ev.key === 'Escape') {
    w.screen = SCREEN_TITLE;
  } else if (['1', '2', '3'].includes(ev.key) && w.screen === SCREEN_LEVELS) {
    startLevel(w, Number(ev.key) - 1);
  }
});

// Sound effects follow the world's sound flag.
let lastSound = null;
function drainSound() {
  if (w.sound && w.sound !== lastSound) {
    play(w.sound);
    lastSound = w.sound;
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  tick(w, dt);
  drainSound();
  ctx.save();
  if (w.shake > 0) {
    // the board jolts briefly after a wrong click
    const m = w.shake * 20;
    ctx.translate(Math.sin(now / 28) * m, Math.cos(now / 23) * m);
  }
  render(ctx, w, now / 1000);
  ctx.restore();
  requestAnimationFrame(frame);
}

if (SHOT_MODE) {
  // One frozen render: animation time 0, so the screenshot is identical
  // every time it is taken.
  render(ctx, w, 0);
  document.title = `BLOOM & BUZZ — shot ${shot}`;
} else {
  requestAnimationFrame(frame);
}

// Exposed for debugging and for the screenshot script.
window.__game = w;
