// BLOOM & BUZZ renderer: HUD, panels, buttons and every screen.
// Browser-only (thumbnails need document); the pure logic lives in
// world.js and is tested in Node without this file.

import { GAME_W, GAME_H, HUD_H, TIMER_H, PANEL, BOTTOM_Y, LEVELS } from './config.js';
import { paintPanel, diffAnchor } from './scene.js';
import {
  SCREEN_TITLE,
  SCREEN_LEVELS,
  SCREEN_PLAY,
  SCREEN_LEVEL_DONE,
  SCREEN_VICTORY,
  SCREEN_OVER,
  levelOf,
  remaining,
} from './world.js';
import { makeRng } from './random.js';

const CREAM = '#fff8e7';
const INK = '#2b3a2b';
const GREEN = '#3f9e3a';
const GOLD = '#ffb703';
const PINK = '#ff5d8f';
const BLUE = '#2b6cb0';

// Buttons per screen, in canvas coordinates. main.js hit-tests these.
export function screenButtons(w) {
  switch (w.screen) {
    case SCREEN_TITLE:
      return [
        { x: 390, y: 656, w: 260, h: 56, action: 'start', label: 'START GARDEN' },
        { x: 670, y: 656, w: 220, h: 56, action: 'levels', label: 'Choose a level' },
      ];
    case SCREEN_LEVELS:
      return LEVELS.map((_, i) => ({
        x: 60 + i * 410, y: 140, w: 360, h: 400, action: `level:${i}`, label: LEVELS[i].name,
      })).concat([{ x: 540, y: 580, w: 200, h: 44, action: 'menu', label: '‹ Back' }]);
    case SCREEN_PLAY:
      return [
        { x: 24, y: 600, w: 170, h: 48, action: 'hint', label: `Hint (${w.hintsLeft})` },
        { x: 210, y: 600, w: 170, h: 48, action: 'restart', label: 'Restart' },
        { x: 396, y: 600, w: 170, h: 48, action: 'menu', label: 'Menu' },
        { x: 1086, y: 600, w: 170, h: 48, action: 'sound', label: w.muted ? 'Muted' : 'Sound' },
      ];
    case SCREEN_LEVEL_DONE:
      return [
        { x: 490, y: 470, w: 300, h: 56, action: 'next', label: 'NEXT LEVEL' },
        { x: 540, y: 540, w: 200, h: 40, action: 'replay', label: 'Replay level' },
      ];
    case SCREEN_VICTORY:
      return [{ x: 490, y: 560, w: 300, h: 56, action: 'again', label: 'PLAY AGAIN' }];
    case SCREEN_OVER:
      return [
        { x: 490, y: 470, w: 300, h: 56, action: 'retry', label: 'TRY AGAIN' },
        { x: 540, y: 540, w: 200, h: 40, action: 'menu', label: 'Menu' },
      ];
    default:
      return [];
  }
}

function button(ctx, b, primary = false) {
  ctx.fillStyle = primary ? GREEN : '#ffffff';
  ctx.strokeStyle = primary ? '#2f7a26' : '#c9b896';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = primary ? '#ffffff' : INK;
  ctx.font = `bold ${b.h > 50 ? 22 : 18}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
}

// Mini two-panel thumbnails for the level-select cards, cached per level.
const thumbs = new Map();
function thumbFor(levelIndex) {
  if (typeof document === 'undefined') return null;
  if (thumbs.has(levelIndex)) return thumbs.get(levelIndex);
  const level = LEVELS[levelIndex];
  const c = document.createElement('canvas');
  c.width = 600;
  c.height = 220;
  const ctx = c.getContext('2d');
  ctx.save();
  ctx.scale(0.5, 0.5);
  paintPanel(ctx, level, 'L', 0, new Set(), null);
  ctx.restore();
  ctx.save();
  ctx.translate(300, 0);
  ctx.scale(0.5, 0.5);
  paintPanel(ctx, level, 'R', 0, new Set(), null);
  ctx.restore();
  thumbs.set(levelIndex, c);
  return c;
}

// Deterministic confetti for the victory screen.
const CONFETTI = (() => {
  const rng = makeRng(99);
  const colors = ['#ff6b9d', '#ffd93d', '#4cc9f0', '#80ed99', '#ff9f1c', '#b388ff'];
  return Array.from({ length: 90 }, () => ({
    x: rng() * GAME_W,
    y: rng() * GAME_H,
    c: colors[Math.floor(rng() * colors.length)],
    s: 5 + rng() * 7,
    r: rng() * Math.PI,
    v: 40 + rng() * 60,
  }));
})();

function drawConfetti(ctx, t) {
  for (const p of CONFETTI) {
    const y = (p.y + t * p.v) % (GAME_H + 20);
    ctx.save();
    ctx.translate(p.x, y - 10);
    ctx.rotate(p.r + t);
    ctx.fillStyle = p.c;
    ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
    ctx.restore();
  }
}

function drawPanels(ctx, w, t) {
  const level = levelOf(w);
  for (const side of ['L', 'R']) {
    const px = side === 'L' ? PANEL.x1 : PANEL.x2;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(px, PANEL.y, PANEL.w, PANEL.h, 14);
    ctx.clip();
    ctx.translate(px, PANEL.y);
    paintPanel(ctx, level, side, t, w.found, w.hintIndex);
    ctx.restore();
    ctx.strokeStyle = '#c9b896';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(px, PANEL.y, PANEL.w, PANEL.h, 14);
    ctx.stroke();
  }
  // captions under the panels
  ctx.fillStyle = '#6b7a6b';
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('A — the original', PANEL.x1 + PANEL.w / 2, PANEL.y + PANEL.h + 14);
  ctx.fillText('B — spot what changed', PANEL.x2 + PANEL.w / 2, PANEL.y + PANEL.h + 14);
}

function drawHud(ctx, w) {
  const level = levelOf(w);
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, GAME_W, HUD_H);
  ctx.fillStyle = '#e8dcc3';
  ctx.fillRect(0, HUD_H, GAME_W, 2);
  // daisy logo + title
  ctx.fillStyle = '#ffd93d';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(34 + Math.cos(a) * 9, 36 + Math.sin(a) * 9, 6, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ff9f1c';
  ctx.beginPath();
  ctx.arc(34, 36, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('BLOOM & BUZZ', 56, 37);
  // level name, centred
  ctx.font = '20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5b7a5b';
  ctx.fillText(`${w.levelIndex + 1} · ${level.name}`, GAME_W / 2, 37);
  // counter + score, right
  ctx.textAlign = 'right';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText(`FOUND ${w.found.size} / ${level.diffs.length}`, GAME_W - 180, 30);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = '#5b7a5b';
  ctx.fillText(`Score ${w.score}`, GAME_W - 180, 54);
  // timer bar
  const frac = Math.max(0, w.timeLeft / level.time);
  ctx.fillStyle = '#d9c9a3';
  ctx.fillRect(0, HUD_H + 2, GAME_W, TIMER_H);
  ctx.fillStyle = frac > 0.5 ? GREEN : frac > 0.25 ? '#ff9f1c' : '#e63946';
  ctx.fillRect(0, HUD_H + 2, GAME_W * frac, TIMER_H);
  ctx.fillStyle = INK;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.ceil(w.timeLeft)}s`, GAME_W - 24, HUD_H + TIMER_H + 22);
}

function drawBottom(ctx, w) {
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, BOTTOM_Y, GAME_W, GAME_H - BOTTOM_Y);
  ctx.fillStyle = '#e8dcc3';
  ctx.fillRect(0, BOTTOM_Y, GAME_W, 2);
  ctx.fillStyle = '#6b7a6b';
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Click a difference on either picture  •  H = hint (−50)  •  R = restart  •  M = sound', GAME_W / 2, BOTTOM_Y + 22);
  // level dots
  for (let i = 0; i < LEVELS.length; i++) {
    const x = GAME_W / 2 - 40 + i * 40;
    ctx.fillStyle = i < w.levelIndex ? GREEN : i === w.levelIndex ? GOLD : '#d5cdb4';
    ctx.beginPath();
    ctx.arc(x, BOTTOM_Y + 52, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const b of screenButtons(w)) {
    button(ctx, b, b.action === 'hint');
  }
}

function overlayCard(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(43,58,43,0.45)';
  ctx.fillRect(0, 0, GAME_W, GAME_H);
  ctx.fillStyle = CREAM;
  ctx.strokeStyle = '#c9b896';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();
}

export function render(ctx, w, t) {
  ctx.clearRect(0, 0, GAME_W, GAME_H);
  ctx.fillStyle = '#f4ecd8';
  ctx.fillRect(0, 0, GAME_W, GAME_H);

  if (w.screen === SCREEN_TITLE) {
    drawHud(ctx, { ...w, found: new Set(), score: 0, levelIndex: 0, timeLeft: LEVELS[0].time });
    const tw = { ...w, screen: SCREEN_PLAY, levelIndex: 0, found: new Set(), hintIndex: null };
    drawPanels(ctx, tw, 0);
    ctx.fillStyle = 'rgba(255,248,231,0.92)';
    ctx.beginPath();
    ctx.roundRect(330, BOTTOM_Y + 8, 620, 108, 16);
    ctx.fill();
    ctx.strokeStyle = '#c9b896';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Find every difference between A and B', GAME_W / 2, BOTTOM_Y + 38);
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillStyle = '#5b7a5b';
    ctx.fillText('3 sunny levels  •  30 differences  •  a ticking clock', GAME_W / 2, BOTTOM_Y + 70);
    ctx.fillText('Click a difference and a gold ring marks the find.', GAME_W / 2, BOTTOM_Y + 96);
    for (const b of screenButtons(w)) button(ctx, b, b.action === 'start');
    return;
  }

  if (w.screen === SCREEN_LEVELS) {
    drawHud(ctx, { ...w, found: new Set(), score: w.score, levelIndex: 0, timeLeft: LEVELS[0].time });
    ctx.fillStyle = INK;
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Choose a level', GAME_W / 2, 116);
    LEVELS.forEach((level, i) => {
      const x = 60 + i * 410;
      const y = 140;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#c9b896';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, 360, 400, 16);
      ctx.fill();
      ctx.stroke();
      const thumb = thumbFor(i);
      if (thumb) ctx.drawImage(thumb, x + 10, y + 10, 340, 125);
      ctx.fillStyle = INK;
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(level.name, x + 180, y + 175);
      ctx.font = '17px system-ui, sans-serif';
      ctx.fillStyle = '#5b7a5b';
      ctx.fillText(level.sub, x + 180, y + 205);
      ctx.fillText(`${level.diffs.length} differences  •  ${level.time}s`, x + 180, y + 235);
      ctx.fillText(`Best this session: ${w.levelScores[i] || '—'}`, x + 180, y + 265);
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.fillStyle = GREEN;
      ctx.fillText(i === w.levelIndex ? 'PLAY THIS LEVEL' : 'Click card to play', x + 180, y + 320);
    });
    for (const b of screenButtons(w)) {
      if (b.action === 'menu') button(ctx, b);
    }
    return;
  }

  // PLAY and the overlays share the board.
  drawHud(ctx, w);
  drawPanels(ctx, w, t);
  drawBottom(ctx, w);

  // expanding rings on fresh finds, mirrored on both panels
  for (const p of w.pops) {
    const level = levelOf(w);
    for (const side of ['L', 'R']) {
      const a = diffAnchor(level, p.di, side);
      const px = (side === 'L' ? PANEL.x1 : PANEL.x2) + a.x;
      const py = PANEL.y + a.y;
      ctx.strokeStyle = `rgba(255,183,3,${1 - p.t / 0.6})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(px, py, 26 + p.t * 40, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // fading red crosses on wrong clicks
  for (const m of w.missMarks) {
    const px = (m.side === 'L' ? PANEL.x1 : PANEL.x2) + m.x;
    const py = PANEL.y + m.y;
    ctx.strokeStyle = `rgba(230,57,70,${1 - m.t / 0.9})`;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px - 10, py - 10);
    ctx.lineTo(px + 10, py + 10);
    ctx.moveTo(px + 10, py - 10);
    ctx.lineTo(px - 10, py + 10);
    ctx.stroke();
  }

  if (w.screen === SCREEN_LEVEL_DONE) {
    const level = levelOf(w);
    const gained = w.levelScores[w.levelIndex];
    ctx.fillStyle = 'rgba(34,51,31,0.45)';
    ctx.fillRect(0, 0, GAME_W, GAME_H);
    overlayCard(ctx, 400, 170, 480, 340);
    ctx.fillStyle = INK;
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LEVEL CLEAR!', GAME_W / 2, 225);
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillStyle = '#5b7a5b';
    ctx.fillText(`${level.name} — all ${level.diffs.length} differences found`, GAME_W / 2, 265);
    ctx.fillStyle = INK;
    ctx.fillText(`Level score  ${gained}`, GAME_W / 2, 310);
    ctx.fillText(`Best streak  ${w.bestCombo}  •  Misses  ${w.misses}`, GAME_W / 2, 345);
    ctx.fillText(`Total score  ${w.score}`, GAME_W / 2, 380);
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillStyle = '#5b7a5b';
    ctx.fillText(`Next up: ${LEVELS[w.levelIndex + 1].name}`, GAME_W / 2, 425);
    for (const b of screenButtons(w)) button(ctx, b, b.action === 'next');
    return;
  }

  if (w.screen === SCREEN_VICTORY) {
    ctx.fillStyle = 'rgba(34,51,31,0.45)';
    ctx.fillRect(0, 0, GAME_W, GAME_H);
    drawConfetti(ctx, t);
    overlayCard(ctx, 380, 150, 520, 380);
    ctx.fillStyle = INK;
    ctx.font = 'bold 36px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('YOU FOUND THEM ALL!', GAME_W / 2, 215);
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillStyle = '#5b7a5b';
    ctx.fillText(`All ${30} differences across 3 sunny levels`, GAME_W / 2, 258);
    ctx.fillStyle = INK;
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(`Total score  ${w.totalScore}`, GAME_W / 2, 310);
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(`Best streak  ${w.bestCombo}  •  Misses  ${w.misses}`, GAME_W / 2, 350);
    ctx.fillText(`Levels cleared  3 / 3`, GAME_W / 2, 382);
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillStyle = '#5b7a5b';
    ctx.fillText('Thanks for playing in the garden — come back tomorrow!', GAME_W / 2, 430);
    for (const b of screenButtons(w)) button(ctx, b, true);
    return;
  }

  if (w.screen === SCREEN_OVER) {
    const level = levelOf(w);
    ctx.fillStyle = 'rgba(34,51,31,0.45)';
    ctx.fillRect(0, 0, GAME_W, GAME_H);
    overlayCard(ctx, 400, 170, 480, 340);
    ctx.fillStyle = '#e63946';
    ctx.font = 'bold 36px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("TIME'S UP!", GAME_W / 2, 225);
    ctx.fillStyle = INK;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(`${level.name} — you found ${w.found.size} of ${level.diffs.length}`, GAME_W / 2, 270);
    ctx.fillText(`${remaining(w)} differences are still hiding in the grass.`, GAME_W / 2, 305);
    ctx.fillText(`Score so far  ${w.score}`, GAME_W / 2, 350);
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillStyle = '#5b7a5b';
    ctx.fillText('Tip: use a hint (H) — it spotlights one difference.', GAME_W / 2, 395);
    for (const b of screenButtons(w)) button(ctx, b, b.action === 'retry');
  }
}
