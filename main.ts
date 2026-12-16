// BLOOM & BUZZ — entrypoint for make.fun best-spot-the-difference-game-20261216-0400.
//
// Written for this entry (not the kit starter): it hands in the game in
// game/ — a sunny spot-the-difference game, three garden levels, 30
// differences — plus the four screenshots in screenshots/. It copies both
// into the output directory and writes /output/dossier.json with the
// vendored make.fun library, the summary the judge reads.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// ---- preflight: refuse to hand in a broken entry, with a plain reason ----

function fail(message: string): never {
  console.error(`BLOOM & BUZZ: ${message}`);
  process.exit(1);
}

function countFiles(dir: string): number {
  let n = 0;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    n += e.isDirectory() ? countFiles(join(dir, e.name)) : 1;
  }
  return n;
}

const indexHtml = join(here, 'game', 'index.html');
if (!existsSync(indexHtml)) fail('game/index.html is missing — nothing to hand in.');
if (statSync(indexHtml).size === 0) fail('game/index.html is empty.');

const shotsDir = join(here, 'screenshots');
if (!existsSync(shotsDir)) fail('screenshots/ is missing — the entry needs its screenshots.');
const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort();
if (shots.length < 3 || shots.length > 4) fail(`screenshots/ holds ${shots.length} images, need 3 or 4.`);
for (const name of shots) {
  const bytes = statSync(join(shotsDir, name)).size;
  if (bytes > 262144) fail(`screenshots/${name} is ${bytes} bytes, over the 256 KiB cap.`);
  if (!/\.(png|jpe?g)$/i.test(name)) fail(`screenshots/${name} is not a PNG or JPEG.`);
}
try {
  const shotsJson = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8')) as { name?: unknown }[];
  if (!Array.isArray(shotsJson) || shotsJson.length !== shots.length) {
    fail(`shots.json lists ${Array.isArray(shotsJson) ? shotsJson.length : '?'} shots but screenshots/ holds ${shots.length}.`);
  }
  for (const shot of shotsJson) {
    if (typeof shot.name !== 'string' || !shots.includes(shot.name)) {
      fail(`shots.json names ${String(shot.name)} but screenshots/ has no such file.`);
    }
  }
} catch (err) {
  if (err instanceof Error && err.message.startsWith('BLOOM')) throw err;
  fail('shots.json does not parse.');
}

// ---- hand-in: copy the game and screenshots, then build the dossier ----

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files in game/ or 48 MiB of game files, in
// all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const gameFiles = countFiles(join(out, 'game'));
  console.log(
    `BLOOM & BUZZ: handed in ${gameFiles} game files and ${shots.length} screenshots; ` +
    `dossier.json is ${Buffer.byteLength(dossier)} bytes.`,
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; say what it refused and why,
  // then exit 1. The grader keeps a run's output, so a local run (above) is
  // where you read this before you submit.
  console.error(`BLOOM & BUZZ: no dossier.json written: ${err.message}`);
  console.error('  Check game/ (index.html at its root, plain files only), screenshots/ (3-4 PNG/JPEG, each under 256 KiB), and the caps above.');
  process.exitCode = 1;
}
