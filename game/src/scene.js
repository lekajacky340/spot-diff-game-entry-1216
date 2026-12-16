// BLOOM & BUZZ scene painters. Every element kind has one painter that
// draws it with plain canvas 2D primitives — no images, no files, no
// network. All coordinates are panel-local (0..600, 0..440) and every
// painter tolerates missing props by falling back to defaults, so a
// difference that overrides one property can never break the draw.
//
// paintPanel(ctx, level, side, t, found, hintId) draws one whole panel:
// sky, hills, every element (the right side applies the level's diff
// overrides), the A/B tag, gold rings on found differences and a pulsing
// pink ring on the hinted one. `t` is animation time in seconds; shots
// pass t = 0 so renders are deterministic.

import { PANEL } from './config.js';

const TAU = Math.PI * 2;

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// One painter per element kind. `el` carries its props; `t` animates.
const PAINTERS = {
  sun(ctx, el, t) {
    const r = el.s * 0.9;
    const rays = el.rays ?? 8;
    // soft glow so the sun sits in the sky instead of pasted on it
    const glow = ctx.createRadialGradient(el.x, el.y, r * 0.4, el.x, el.y, r * 2.4);
    glow.addColorStop(0, 'rgba(255,217,61,0.35)');
    glow.addColorStop(1, 'rgba(255,217,61,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(el.x, el.y, r * 2.4, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * TAU + t * 0.05;
      line(ctx, el.x + Math.cos(a) * (r + 6), el.y + Math.sin(a) * (r + 6),
        el.x + Math.cos(a) * (r + 18), el.y + Math.sin(a) * (r + 18));
    }
    ctx.fillStyle = el.c ?? '#ffd93d';
    circle(ctx, el.x, el.y, r);
    // a sleepy smile — the sun is the garden's mascot
    ctx.fillStyle = '#8b5a2b';
    circle(ctx, el.x - r * 0.35, el.y - r * 0.15, r * 0.09);
    circle(ctx, el.x + r * 0.35, el.y - r * 0.15, r * 0.09);
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(el.x, el.y + r * 0.1, r * 0.35, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  },

  cloud(ctx, el) {
    const s = el.s ?? 1;
    const puffs = el.puffs ?? 3;
    ctx.fillStyle = el.c ?? '#ffffff';
    const baseY = el.y;
    for (let i = 0; i < puffs; i++) {
      const px = el.x + (i - (puffs - 1) / 2) * 34 * s;
      const pr = (i === 1 && puffs === 3 ? 26 : 20) * s;
      circle(ctx, px, baseY - (i === 1 && puffs === 3 ? 8 : 0) * s, pr);
    }
    ellipse(ctx, el.x, baseY + 8 * s, (puffs * 20 + 14) * s, 16 * s);
  },

  tree(ctx, el) {
    const s = el.s ?? 1;
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(el.x - 9 * s, el.y - 10 * s, 18 * s, 62 * s);
    ctx.fillStyle = '#3f9e3a';
    circle(ctx, el.x - 30 * s, el.y - 18 * s, 30 * s);
    circle(ctx, el.x + 30 * s, el.y - 18 * s, 30 * s);
    circle(ctx, el.x, el.y - 42 * s, 34 * s);
    ctx.fillStyle = '#5cb85c';
    circle(ctx, el.x - 12 * s, el.y - 30 * s, 20 * s);
    // apples sit at fixed spots; the count is the difference
    const spots = [[-28, -28], [26, -34], [2, -8]];
    ctx.fillStyle = '#e63946';
    for (let i = 0; i < (el.apples ?? 0); i++) {
      circle(ctx, el.x + spots[i][0] * s, el.y + spots[i][1] * s, 7 * s);
    }
  },

  flower(ctx, el, t) {
    const s = el.s ?? 1;
    const petals = el.petals ?? 6;
    const sway = Math.sin(t * 1.2 + el.x) * 2;
    ctx.strokeStyle = '#3f9e3a';
    ctx.lineWidth = 4 * s;
    line(ctx, el.x, el.y + 26 * s, el.x + sway, el.y - 4 * s);
    ctx.fillStyle = '#3f9e3a';
    ellipse(ctx, el.x - 8 * s, el.y + 12 * s, 8 * s, 4 * s);
    ctx.fillStyle = el.c ?? '#ff6b9d';
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * TAU;
      ellipse(ctx, el.x + sway + Math.cos(a) * 11 * s, el.y - 8 * s + Math.sin(a) * 11 * s, 8 * s, 8 * s);
    }
    ctx.fillStyle = '#ffd93d';
    circle(ctx, el.x + sway, el.y - 8 * s, 7 * s);
  },

  bee(ctx, el, t) {
    const s = el.s ?? 1;
    const bob = Math.sin(t * 3 + el.x * 0.1) * 3;
    const y = el.y + bob;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ellipse(ctx, el.x - 8 * s, y - 8 * s, 8 * s, 5 * s);
    ellipse(ctx, el.x + 8 * s, y - 8 * s, 8 * s, 5 * s);
    ctx.fillStyle = '#ffd93d';
    ellipse(ctx, el.x, y, 12 * s, 9 * s);
    ctx.fillStyle = '#222222';
    ctx.fillRect(el.x - 4 * s, y - 9 * s, 3 * s, 18 * s);
    ctx.fillRect(el.x + 3 * s, y - 9 * s, 3 * s, 18 * s);
    ctx.fillStyle = '#222222';
    circle(ctx, el.x + 11 * s, y - 2 * s, 1.8 * s);
  },

  butterfly(ctx, el, t) {
    const s = el.s ?? 1;
    const flap = 0.75 + 0.25 * Math.sin(t * 6 + el.x);
    const y = el.y + Math.sin(t * 2 + el.x) * 4;
    ctx.fillStyle = el.c ?? '#ff9f1c';
    ellipse(ctx, el.x - 12 * s, y - 6 * s, 12 * s * flap, 9 * s);
    ellipse(ctx, el.x + 12 * s, y - 6 * s, 12 * s * flap, 9 * s);
    ellipse(ctx, el.x - 9 * s, y + 8 * s, 8 * s * flap, 6 * s);
    ellipse(ctx, el.x + 9 * s, y + 8 * s, 8 * s * flap, 6 * s);
    ctx.fillStyle = '#ffffff';
    circle(ctx, el.x - 12 * s, y - 6 * s, 3 * s);
    circle(ctx, el.x + 12 * s, y - 6 * s, 3 * s);
    ctx.strokeStyle = '#5b3a1a';
    ctx.lineWidth = 3 * s;
    line(ctx, el.x, y - 12 * s, el.x, y + 12 * s);
  },

  mushroom(ctx, el) {
    const s = el.s ?? 1;
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.moveTo(el.x - 8 * s, el.y + 16 * s);
    ctx.lineTo(el.x - 6 * s, el.y - 4 * s);
    ctx.lineTo(el.x + 6 * s, el.y - 4 * s);
    ctx.lineTo(el.x + 8 * s, el.y + 16 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.arc(el.x, el.y - 2 * s, 20 * s, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    const dots = el.dots ?? 5;
    const spots = [[-11, -12], [0, -18], [11, -12], [-5, -6], [6, -6]];
    for (let i = 0; i < dots; i++) {
      circle(ctx, el.x + spots[i][0] * s, el.y + spots[i][1] * s, 3 * s);
    }
  },

  snail(ctx, el) {
    const s = el.s ?? 1;
    ctx.fillStyle = '#c98a5e';
    ellipse(ctx, el.x, el.y + 8 * s, 20 * s, 9 * s);
    ctx.fillStyle = '#b5651d';
    circle(ctx, el.x - 2 * s, el.y - 6 * s, 14 * s);
    ctx.strokeStyle = '#7a3f0f';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.arc(el.x - 2 * s, el.y - 6 * s, 8 * s, 0, 4.5);
    ctx.stroke();
    ctx.strokeStyle = '#c98a5e';
    line(ctx, el.x + 14 * s, el.y + 2 * s, el.x + 18 * s, el.y - 8 * s);
    ctx.fillStyle = '#222222';
    circle(ctx, el.x + 18 * s, el.y - 8 * s, 1.8 * s);
  },

  bird(ctx, el, t) {
    const s = el.s ?? 1;
    const flap = Math.sin(t * 4 + el.x) * 3;
    ctx.strokeStyle = '#3a3a3a';
    ctx.lineWidth = 2.5 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(el.x - 14 * s, el.y + flap);
    ctx.quadraticCurveTo(el.x - 7 * s, el.y - 6 * s, el.x, el.y + flap);
    ctx.quadraticCurveTo(el.x + 7 * s, el.y - 6 * s, el.x + 14 * s, el.y + flap);
    ctx.stroke();
  },

  bush(ctx, el) {
    const s = el.s ?? 1;
    ctx.fillStyle = '#4f9e35';
    circle(ctx, el.x - 22 * s, el.y + 6 * s, 18 * s);
    circle(ctx, el.x + 22 * s, el.y + 6 * s, 18 * s);
    circle(ctx, el.x, el.y - 8 * s, 22 * s);
    ctx.fillStyle = '#6db844';
    circle(ctx, el.x - 8 * s, el.y - 2 * s, 10 * s);
  },

  tuft(ctx, el) {
    const s = el.s ?? 1;
    ctx.strokeStyle = '#3f9e3a';
    ctx.lineWidth = 2.5 * s;
    ctx.lineCap = 'round';
    line(ctx, el.x - 6 * s, el.y, el.x - 9 * s, el.y - 12 * s);
    line(ctx, el.x, el.y, el.x, el.y - 15 * s);
    line(ctx, el.x + 6 * s, el.y, el.x + 9 * s, el.y - 12 * s);
  },

  pebble(ctx, el) {
    const s = el.s ?? 1;
    ctx.fillStyle = '#b8b8b8';
    ellipse(ctx, el.x, el.y, 10 * s, 7 * s);
    ctx.fillStyle = '#d5d5d5';
    ellipse(ctx, el.x - 2 * s, el.y - 2 * s, 5 * s, 3 * s);
  },

  pond(ctx, el, t) {
    const s = el.s ?? 1;
    ctx.fillStyle = '#4aa8dd';
    ellipse(ctx, el.x, el.y, 190 * s, 52 * s);
    ctx.fillStyle = '#7cc7ec';
    ellipse(ctx, el.x, el.y - 4 * s, 170 * s, 42 * s);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.ellipse(el.x - 40 * s, el.y - 12 * s, 60 * s, 12 * s, -0.15, 0.3, 2.2);
    ctx.stroke();
    const w = Math.sin(t * 1.5) * 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.ellipse(el.x + 60 * s, el.y + 14 * s + w, 40 * s, 8 * s, 0, 0, TAU);
    ctx.stroke();
  },

  lily(ctx, el) {
    const s = el.s ?? 1;
    ctx.fillStyle = '#3f9e3a';
    circle(ctx, el.x, el.y, 26 * s);
    ctx.fillStyle = '#57b24a';
    circle(ctx, el.x - 6 * s, el.y - 4 * s, 16 * s);
    if (el.bloom) {
      ctx.fillStyle = '#ff8fab';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU - Math.PI / 2;
        ellipse(ctx, el.x + Math.cos(a) * 9 * s, el.y - 6 * s + Math.sin(a) * 9 * s, 6 * s, 6 * s);
      }
      ctx.fillStyle = '#ffd93d';
      circle(ctx, el.x, el.y - 6 * s, 5 * s);
    }
  },

  frog(ctx, el) {
    const s = el.s ?? 1;
    ctx.fillStyle = '#57b24a';
    ellipse(ctx, el.x, el.y, 20 * s, 14 * s);
    circle(ctx, el.x - 10 * s, el.y - 12 * s, 7 * s);
    circle(ctx, el.x + 10 * s, el.y - 12 * s, 7 * s);
    ctx.fillStyle = '#ffffff';
    circle(ctx, el.x - 10 * s, el.y - 13 * s, 4 * s);
    circle(ctx, el.x + 10 * s, el.y - 13 * s, 4 * s);
    ctx.fillStyle = '#222222';
    circle(ctx, el.x - 10 * s, el.y - 13 * s, 2 * s);
    circle(ctx, el.x + 10 * s, el.y - 13 * s, 2 * s);
    ctx.strokeStyle = '#2f7a26';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.arc(el.x, el.y + 2 * s, 8 * s, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  },

  fish(ctx, el, t) {
    const s = el.s ?? 1;
    const dir = el.flip ? -1 : 1;
    const wiggle = Math.sin(t * 3 + el.x) * 2;
    ctx.fillStyle = el.c ?? '#ff8c42';
    ellipse(ctx, el.x, el.y + wiggle, 18 * s, 10 * s);
    ctx.beginPath();
    ctx.moveTo(el.x - 16 * s * dir, el.y + wiggle);
    ctx.lineTo(el.x - 28 * s * dir, el.y - 8 * s + wiggle);
    ctx.lineTo(el.x - 28 * s * dir, el.y + 8 * s + wiggle);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    circle(ctx, el.x + 9 * s * dir, el.y - 2 * s + wiggle, 3 * s);
    ctx.fillStyle = '#222222';
    circle(ctx, el.x + 10 * s * dir, el.y - 2 * s + wiggle, 1.6 * s);
  },

  dragonfly(ctx, el, t) {
    const s = el.s ?? 1;
    const hover = Math.sin(t * 5 + el.x) * 3;
    const y = el.y + hover;
    const wings = el.wings ?? 4;
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    const pairs = wings / 2;
    for (let p = 0; p < pairs; p++) {
      const wy = y - 6 * s + p * 10 * s;
      ellipse(ctx, el.x - 12 * s, wy, 12 * s, 4 * s);
      ellipse(ctx, el.x + 12 * s, wy, 12 * s, 4 * s);
    }
    ctx.strokeStyle = '#2b6cb0';
    ctx.lineWidth = 3 * s;
    line(ctx, el.x, y - 14 * s, el.x, y + 14 * s);
    ctx.fillStyle = '#2b6cb0';
    circle(ctx, el.x, y - 15 * s, 4 * s);
  },

  reed(ctx, el) {
    const s = el.s ?? 1;
    const count = el.count ?? 5;
    ctx.strokeStyle = '#3f9e3a';
    ctx.lineWidth = 3 * s;
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const x = el.x + (i - (count - 1) / 2) * 12 * s;
      const h = 34 * s + (i % 2) * 8 * s;
      line(ctx, x, el.y + 18 * s, x, el.y + 18 * s - h);
    }
  },

  turtle(ctx, el) {
    const s = el.s ?? 1;
    ctx.fillStyle = '#57b24a';
    ellipse(ctx, el.x, el.y + 6 * s, 22 * s, 12 * s);
    ctx.fillStyle = '#3f9e3a';
    ctx.beginPath();
    ctx.arc(el.x, el.y + 2 * s, 16 * s, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2f7a26';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.arc(el.x, el.y + 2 * s, 9 * s, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#57b24a';
    circle(ctx, el.x + 20 * s, el.y - 2 * s, 7 * s);
    circle(ctx, el.x + 22 * s, el.y - 3 * s, 1.8 * s);
    ctx.fillStyle = '#222222';
    circle(ctx, el.x + 22 * s, el.y - 3 * s, 1.8 * s);
  },

  ripple(ctx, el) {
    const s = el.s ?? 1;
    const rings = el.rings ?? 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2 * s;
    for (let i = 0; i < rings; i++) {
      ctx.beginPath();
      ctx.ellipse(el.x, el.y, (12 + i * 12) * s, (5 + i * 5) * s, 0, 0, TAU);
      ctx.stroke();
    }
  },

  cattail(ctx, el) {
    const s = el.s ?? 1;
    ctx.strokeStyle = '#3f9e3a';
    ctx.lineWidth = 4 * s;
    line(ctx, el.x, el.y + 20 * s, el.x, el.y - 22 * s);
    ctx.fillStyle = el.tip ?? '#8b5a2b';
    ctx.beginPath();
    ctx.ellipse(el.x, el.y - 26 * s, 6 * s, 14 * s, 0, 0, TAU);
    ctx.fill();
  },

  pad(ctx, el) {
    const s = el.s ?? 1;
    ctx.fillStyle = '#3f9e3a';
    circle(ctx, el.x, el.y, 20 * s);
    ctx.fillStyle = '#57b24a';
    circle(ctx, el.x - 4 * s, el.y - 3 * s, 12 * s);
    if (el.notch) {
      // a wedge bitten out of the pad — the pond shows through
      ctx.fillStyle = '#7cc7ec';
      ctx.beginPath();
      ctx.moveTo(el.x, el.y);
      ctx.lineTo(el.x + 20 * s, el.y - 8 * s);
      ctx.lineTo(el.x + 20 * s, el.y + 8 * s);
      ctx.closePath();
      ctx.fill();
    }
  },

  blanket(ctx, el) {
    const s = el.s ?? 1;
    const w = 190 * s;
    const h = 62 * s;
    const x = el.x - w / 2;
    const y = el.y - h / 2;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10 * s);
    ctx.fill();
    const c = el.c ?? '#e63946';
    const cell = w / 6;
    ctx.fillStyle = c;
    for (let r = 0; r < 2; r++) {
      for (let col = 0; col < 6; col++) {
        if ((r + col) % 2 === 0) ctx.fillRect(x + col * cell, y + r * (h / 2), cell, h / 2);
      }
    }
    ctx.strokeStyle = c;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10 * s);
    ctx.stroke();
  },

  basket(ctx, el) {
    const s = el.s ?? 1;
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.arc(el.x, el.y - 6 * s, 22 * s, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#b5651d';
    ctx.beginPath();
    ctx.moveTo(el.x - 30 * s, el.y - 6 * s);
    ctx.lineTo(el.x + 30 * s, el.y - 6 * s);
    ctx.lineTo(el.x + 22 * s, el.y + 22 * s);
    ctx.lineTo(el.x - 22 * s, el.y + 22 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 2 * s;
    line(ctx, el.x - 26 * s, el.y + 6 * s, el.x + 26 * s, el.y + 6 * s);
    const apples = el.apples ?? 3;
    ctx.fillStyle = '#e63946';
    const spots = [[-14, -16], [0, -20], [14, -16]];
    for (let i = 0; i < apples; i++) {
      circle(ctx, el.x + spots[i][0] * s, el.y + spots[i][1] * s, 7 * s);
    }
  },

  cup(ctx, el) {
    const s = el.s ?? 1;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(el.x - 12 * s, el.y - 12 * s);
    ctx.lineTo(el.x + 12 * s, el.y - 12 * s);
    ctx.lineTo(el.x + 8 * s, el.y + 14 * s);
    ctx.lineTo(el.x - 8 * s, el.y + 14 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(el.x - 12 * s, el.y - 12 * s);
    ctx.lineTo(el.x + 12 * s, el.y - 12 * s);
    ctx.lineTo(el.x + 8 * s, el.y + 14 * s);
    ctx.lineTo(el.x - 8 * s, el.y + 14 * s);
    ctx.closePath();
    ctx.stroke();
    if (el.full) {
      ctx.fillStyle = '#ff9f1c';
      ctx.fillRect(el.x - 9 * s, el.y - 8 * s, 18 * s, 6 * s);
    }
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 3 * s;
    line(ctx, el.x + 4 * s, el.y - 10 * s, el.x + 10 * s, el.y - 24 * s);
  },

  book(ctx, el) {
    const s = el.s ?? 1;
    if (el.open) {
      ctx.fillStyle = '#fff8e7';
      ctx.beginPath();
      ctx.roundRect(el.x - 26 * s, el.y - 12 * s, 26 * s, 24 * s, 3 * s);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(el.x, el.y - 12 * s, 26 * s, 24 * s, 3 * s);
      ctx.fill();
      ctx.strokeStyle = '#9a8c7a';
      ctx.lineWidth = 1.5 * s;
      for (let i = 0; i < 3; i++) {
        line(ctx, el.x - 22 * s, el.y - 6 * s + i * 6 * s, el.x - 4 * s, el.y - 6 * s + i * 6 * s);
        line(ctx, el.x + 4 * s, el.y - 6 * s + i * 6 * s, el.x + 22 * s, el.y - 6 * s + i * 6 * s);
      }
    } else {
      ctx.fillStyle = '#4361ee';
      ctx.beginPath();
      ctx.roundRect(el.x - 24 * s, el.y - 14 * s, 48 * s, 28 * s, 3 * s);
      ctx.fill();
      ctx.fillStyle = '#ffd93d';
      ctx.fillRect(el.x - 18 * s, el.y - 4 * s, 36 * s, 3 * s);
    }
  },

  hat(ctx, el) {
    const s = el.s ?? 1;
    ctx.fillStyle = '#f2d398';
    ellipse(ctx, el.x, el.y + 4 * s, 26 * s, 9 * s);
    ctx.beginPath();
    ctx.arc(el.x, el.y + 2 * s, 14 * s, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e63946';
    ctx.fillRect(el.x - 14 * s, el.y - 2 * s, 28 * s, 5 * s);
  },

  ant(ctx, el, t) {
    const s = el.s ?? 1;
    const count = el.count ?? 3;
    const march = Math.sin(t * 2) * 2;
    ctx.fillStyle = '#222222';
    for (let i = 0; i < count; i++) {
      const x = el.x + (i - (count - 1) / 2) * 14 * s + march;
      circle(ctx, x, el.y, 3.5 * s);
      circle(ctx, x + 4 * s, el.y - 1 * s, 2.5 * s);
    }
  },

  firefly(ctx, el, t) {
    const s = el.s ?? 1;
    const count = el.count ?? 5;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU;
      const x = el.x + Math.cos(a) * 34 * s;
      const y = el.y + Math.sin(a) * 20 * s + Math.sin(t * 2 + i) * 2;
      const glow = 0.55 + 0.45 * Math.sin(t * 3 + i * 1.7);
      ctx.save();
      ctx.globalAlpha = glow;
      ctx.fillStyle = '#ffe66d';
      ctx.shadowColor = '#ffe66d';
      ctx.shadowBlur = 12;
      circle(ctx, x, y, 4 * s);
      ctx.restore();
    }
  },

  star(ctx, el, t) {
    const s = el.s ?? 1;
    const tw = 0.7 + 0.3 * Math.sin(t * 3);
    ctx.save();
    ctx.globalAlpha = tw;
    ctx.fillStyle = '#ffe66d';
    ctx.shadowColor = '#ffe66d';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(el.x, el.y - 12 * s);
    ctx.quadraticCurveTo(el.x, el.y, el.x + 12 * s, el.y);
    ctx.quadraticCurveTo(el.x, el.y, el.x, el.y + 12 * s);
    ctx.quadraticCurveTo(el.x, el.y, el.x - 12 * s, el.y);
    ctx.quadraticCurveTo(el.x, el.y, el.x, el.y - 12 * s);
    ctx.fill();
    ctx.restore();
  },
};

// The element as a side sees it: the left panel is the base element, the
// right panel applies every difference that targets this element.
export function resolveElement(level, index, side) {
  const base = level.elements[index];
  if (side === 'L') return base;
  const el = { ...base };
  for (const d of level.diffs) {
    if (d.el === index) el[d.prop] = d.b;
  }
  return el;
}

export function diffAnchor(level, diffIndex, side) {
  const d = level.diffs[diffIndex];
  const el = level.elements[d.el];
  if (side === 'R' && d.ax !== undefined) return { x: d.ax, y: d.ay };
  return { x: el.x, y: el.y };
}

// Draw one whole panel into ctx, already translated to the panel origin.
export function paintPanel(ctx, level, side, t, foundSet, hintIndex) {
  const W = PANEL.w;
  const H = PANEL.h;
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  sky.addColorStop(0, level.sky[0]);
  sky.addColorStop(1, level.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H * 0.62);
  // ground + hills (hills shade from the hill colour down to the deep ground)
  const ground = ctx.createLinearGradient(0, H * 0.55, 0, H);
  ground.addColorStop(0, level.ground[0]);
  ground.addColorStop(1, level.ground[1]);
  ctx.fillStyle = ground;
  ctx.fillRect(0, H * 0.55, W, H * 0.45);
  const hillShade = ctx.createLinearGradient(0, H * 0.45, 0, H * 0.8);
  hillShade.addColorStop(0, level.hill);
  hillShade.addColorStop(1, level.ground[1]);
  ctx.fillStyle = hillShade;
  ctx.beginPath();
  ctx.ellipse(W * 0.22, H * 0.62, W * 0.42, H * 0.16, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(W * 0.85, H * 0.66, W * 0.4, H * 0.14, 0, 0, TAU);
  ctx.fill();

  // elements, back to front as listed
  for (let i = 0; i < level.elements.length; i++) {
    const el = resolveElement(level, i, side);
    if (el.show === false) continue;
    const paint = PAINTERS[el.kind];
    if (paint) paint(ctx, el, t);
  }

  // panel tag
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  ctx.roundRect(10, 10, 30, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#2b6cb0';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(side, 25, 26);

  // markers on found differences — they gently pulse so a find feels alive
  for (const di of foundSet) {
    const a = diffAnchor(level, di, side);
    const pulse = 1 + 0.06 * Math.sin(t * 4);
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(a.x, a.y, 26 * pulse, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(a.x, a.y, 20 * pulse, 0, TAU);
    ctx.stroke();
    // little check at the ring's top-right
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x + 10, a.y - 14);
    ctx.lineTo(a.x + 16, a.y - 8);
    ctx.lineTo(a.x + 26, a.y - 20);
    ctx.stroke();
  }

  // hint ring on the hinted difference
  if (hintIndex !== null && hintIndex !== undefined) {
    const a = diffAnchor(level, hintIndex, side);
    const pulse = 26 + 4 * Math.sin(t * 6);
    ctx.strokeStyle = '#ff5d8f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(a.x, a.y, pulse, 0, TAU);
    ctx.stroke();
  }
}
