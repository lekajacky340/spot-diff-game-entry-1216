// BLOOM & BUZZ sounds: tiny WebAudio synth, no audio files, no network.
// The context is created on the first user gesture (browsers block audio
// before one); every function is a no-op until then or while muted.

let ctx = null;
let muted = false;

export function setMuted(m) {
  muted = m;
}

export function isMuted() {
  return muted;
}

function ensure() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, at, dur, type = 'sine', vol = 0.12) {
  const ac = ensure();
  if (!ac || muted) return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, ac.currentTime + at);
  g.gain.linearRampToValueAtTime(vol, ac.currentTime + at + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  o.connect(g).connect(ac.destination);
  o.start(ac.currentTime + at);
  o.stop(ac.currentTime + at + dur + 0.05);
}

export function play(name) {
  if (muted) return;
  switch (name) {
    case 'find':
      tone(660, 0, 0.12);
      tone(880, 0.09, 0.18);
      break;
    case 'miss':
      tone(160, 0, 0.18, 'sawtooth', 0.06);
      break;
    case 'hint':
      tone(520, 0, 0.1, 'triangle');
      tone(780, 0.08, 0.14, 'triangle');
      break;
    case 'win':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.22));
      break;
    case 'over':
      [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.24, 'triangle'));
      break;
    case 'click':
      tone(440, 0, 0.06, 'triangle', 0.06);
      break;
    default:
      break;
  }
}

// Call once from a user gesture so later sounds are allowed.
export function unlock() {
  ensure();
}
