// BLOOM & BUZZ — a sunny garden spot-the-difference game.
// Configuration: canvas geometry, the three levels, and every difference.
//
// A level is a list of scene elements. Each element is drawn by one painter
// in scene.js, keyed by `kind`. A difference overrides a single property of
// a single element between the two panels: the left panel always shows the
// base value (`a`), the right panel shows `b`. A difference is therefore a
// real state change — a colour, a count, a position, a presence — never a
// pixel trick. `ax`/`ay` give the right-panel anchor when the difference
// itself moves the element (a position change); otherwise both markers sit
// on the element's own x/y.

export const GAME_W = 1280;
export const GAME_H = 720;
export const HUD_H = 64;
export const TIMER_H = 10;
export const PANEL = { x1: 20, x2: 660, y: 76, w: 600, h: 440 };
export const BOTTOM_Y = 532;

export const POINTS_FIND = 100;
export const POINTS_COMBO = 15; // extra per step of the current streak
export const POINTS_TIME = 5; // per second left when a level is cleared
export const HINT_COST = 50;
export const HINTS_PER_LEVEL = 3;
export const CLICK_RADIUS = 30;

// Tiers: 1 = spotted at a glance, 2 = needs a careful look, 3 = easy to miss.
export const LEVELS = [
  {
    id: 'garden',
    name: 'Morning Garden',
    sub: 'Sunshine, bees and one very proud snail',
    time: 90,
    sky: ['#79c6f2', '#dff4ff'],
    ground: ['#82cc52', '#4f9e35'],
    hill: '#6db844',
    elements: [
      { kind: 'sun', x: 88, y: 78, s: 44, rays: 8 },
      { kind: 'cloud', x: 300, y: 64, s: 1.0, puffs: 3 },
      { kind: 'cloud', x: 482, y: 112, s: 0.7, puffs: 2 },
      { kind: 'tree', x: 522, y: 208, s: 1.0, apples: 3 },
      { kind: 'flower', x: 122, y: 362, s: 1.0, c: '#ff6b9d', petals: 6 },
      { kind: 'flower', x: 222, y: 392, s: 0.9, c: '#b388ff', petals: 6 },
      { kind: 'flower', x: 332, y: 372, s: 1.0, c: '#ff8c42', petals: 6 },
      { kind: 'bee', x: 420, y: 182, s: 1.0, show: true },
      { kind: 'butterfly', x: 182, y: 172, s: 1.0, c: '#ff9f1c' },
      { kind: 'mushroom', x: 92, y: 302, s: 1.0, dots: 5 },
      { kind: 'snail', x: 502, y: 402, s: 1.0 },
      { kind: 'bird', x: 252, y: 122, s: 1.0 },
      { kind: 'bush', x: 58, y: 242, s: 1.0 },
      { kind: 'tuft', x: 160, y: 420, s: 1.0 },
      { kind: 'tuft', x: 400, y: 418, s: 0.8 },
      { kind: 'pebble', x: 280, y: 424, s: 1.0 },
      { kind: 'flower', x: 452, y: 352, s: 0.8, c: '#ff5d8f', petals: 6 },
    ],
    diffs: [
      { el: 0, prop: 'rays', a: 8, b: 6, tier: 1 },
      { el: 1, prop: 'puffs', a: 3, b: 2, tier: 2 },
      { el: 3, prop: 'apples', a: 3, b: 2, tier: 2 },
      { el: 4, prop: 's', a: 1.0, b: 0.7, tier: 1 },
      { el: 7, prop: 'show', a: true, b: false, tier: 1 },
      { el: 8, prop: 's', a: 1.0, b: 1.4, tier: 1 },
      { el: 6, prop: 'petals', a: 6, b: 5, tier: 3 },
      { el: 9, prop: 'dots', a: 5, b: 4, tier: 3 },
    ],
  },
  {
    id: 'pond',
    name: 'Pond Afternoon',
    sub: 'Frogs, fish and one dragonfly too many',
    time: 100,
    sky: ['#a8dff7', '#eaf9ff'],
    ground: ['#8fd35a', '#57a83c'],
    hill: '#79c94f',
    elements: [
      { kind: 'sun', x: 522, y: 72, s: 38, rays: 7 },
      { kind: 'cloud', x: 150, y: 62, s: 0.9, puffs: 3 },
      { kind: 'bird', x: 322, y: 102, s: 1.0, show: true },
      { kind: 'pond', x: 300, y: 332, s: 1.0 },
      { kind: 'lily', x: 200, y: 322, s: 1.0, bloom: true },
      { kind: 'lily', x: 402, y: 362, s: 0.9, bloom: false },
      { kind: 'frog', x: 200, y: 312, s: 1.0 },
      { kind: 'fish', x: 332, y: 382, s: 1.0, c: '#ff8c42', flip: false },
      { kind: 'fish', x: 452, y: 342, s: 0.8, c: '#ffd93d' },
      { kind: 'dragonfly', x: 482, y: 182, s: 1.0, wings: 4 },
      { kind: 'reed', x: 92, y: 302, s: 1.0, count: 5 },
      { kind: 'reed', x: 542, y: 312, s: 0.9, count: 4 },
      { kind: 'turtle', x: 522, y: 402, s: 1.0, show: true },
      { kind: 'ripple', x: 300, y: 402, s: 1.0, rings: 3 },
      { kind: 'cattail', x: 142, y: 282, s: 1.0, tip: '#8b5a2b' },
      { kind: 'pad', x: 282, y: 352, s: 1.0, notch: false },
      { kind: 'tuft', x: 60, y: 420, s: 1.0 },
      { kind: 'pebble', x: 180, y: 424, s: 1.0 },
    ],
    diffs: [
      { el: 2, prop: 'show', a: true, b: false, tier: 1 },
      { el: 4, prop: 'bloom', a: true, b: false, tier: 2 },
      { el: 6, prop: 'y', a: 312, b: 352, tier: 1, ax: 200, ay: 352 },
      { el: 7, prop: 'flip', a: false, b: true, tier: 1 },
      { el: 9, prop: 'wings', a: 4, b: 2, tier: 2 },
      { el: 10, prop: 'count', a: 5, b: 4, tier: 2 },
      { el: 12, prop: 'show', a: true, b: false, tier: 1 },
      { el: 13, prop: 'rings', a: 3, b: 2, tier: 3 },
      { el: 14, prop: 'tip', a: '#8b5a2b', b: '#4f9e35', tier: 3 },
      { el: 15, prop: 'notch', a: false, b: true, tier: 3 },
    ],
  },
  {
    id: 'picnic',
    name: 'Picnic Sunset',
    sub: 'Golden light, fireflies and a missing hat',
    time: 110,
    sky: ['#ffb347', '#ffd9a0'],
    ground: ['#9ccb5e', '#5d9e42'],
    hill: '#86bd4e',
    elements: [
      { kind: 'sun', x: 482, y: 122, s: 50, rays: 8, c: '#ff9d00' },
      { kind: 'cloud', x: 150, y: 82, s: 1.0, puffs: 3, c: '#ffffff' },
      { kind: 'star', x: 92, y: 62, s: 1.0, show: true },
      { kind: 'blanket', x: 300, y: 352, s: 1.0, c: '#e63946' },
      { kind: 'basket', x: 232, y: 332, s: 1.0, apples: 3 },
      { kind: 'cup', x: 382, y: 342, s: 1.0, full: true },
      { kind: 'book', x: 452, y: 372, s: 1.0, open: true },
      { kind: 'hat', x: 162, y: 382, s: 1.0, show: true },
      { kind: 'flower', x: 522, y: 392, s: 0.9, c: '#ff6b9d', petals: 6, show: true },
      { kind: 'ant', x: 300, y: 412, s: 1.0, count: 3 },
      { kind: 'firefly', x: 122, y: 182, s: 1.0, count: 5 },
      { kind: 'bird', x: 352, y: 92, s: 1.0, show: true },
      { kind: 'bird', x: 422, y: 72, s: 0.8, show: true },
      { kind: 'tree', x: 82, y: 252, s: 0.9, apples: 2 },
      { kind: 'tuft', x: 200, y: 420, s: 1.0 },
      { kind: 'pebble', x: 480, y: 424, s: 1.0 },
    ],
    diffs: [
      { el: 0, prop: 'y', a: 122, b: 162, tier: 1, ax: 482, ay: 162 },
      { el: 1, prop: 'c', a: '#ffffff', b: '#ffb6c1', tier: 3 },
      { el: 2, prop: 'show', a: true, b: false, tier: 3 },
      { el: 3, prop: 'c', a: '#e63946', b: '#4361ee', tier: 1, r: 95 },
      { el: 4, prop: 'apples', a: 3, b: 2, tier: 2 },
      { el: 5, prop: 'full', a: true, b: false, tier: 2 },
      { el: 6, prop: 'open', a: true, b: false, tier: 2 },
      { el: 7, prop: 'show', a: true, b: false, tier: 1 },
      { el: 8, prop: 'show', a: true, b: false, tier: 1 },
      { el: 9, prop: 'count', a: 3, b: 2, tier: 3 },
      { el: 10, prop: 'count', a: 5, b: 3, tier: 2 },
      { el: 12, prop: 'show', a: true, b: false, tier: 2 },
    ],
  },
];

// Total differences across the three levels: 8 + 10 + 12 = 30.
export const TOTAL_DIFFS = LEVELS.reduce((n, l) => n + l.diffs.length, 0);
