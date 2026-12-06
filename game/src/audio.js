// Every sound in Gull's End is made on the spot with Web Audio, so the game ships no sound files:
// the hush of the waves, footsteps on planks, a chime for each find, the crab's clack, the oil's
// glug and the Marigold's horn. Nothing plays until the first click, as browsers require.

let context = null;
let master = null;

function noiseBuffer(seconds) {
  const buffer = context.createBuffer(1, Math.floor(context.sampleRate * seconds), context.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 12345;
  for (let index = 0; index < data.length; index += 1) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    data[index] = (seed / 0x7fffffff) * 2 - 1;
  }
  return buffer;
}

function tone(frequency, start, duration, type = 'sine', gain = 0.2) {
  const osc = context.createOscillator();
  const amp = context.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(amp).connect(master);
  osc.start(start);
  osc.stop(start + duration + 0.05);
  return osc;
}

function noise(start, duration, frequency, gain = 0.2, q = 1) {
  const source = context.createBufferSource();
  source.buffer = noiseBuffer(duration + 0.1);
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  filter.Q.value = q;
  const amp = context.createGain();
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter).connect(amp).connect(master);
  source.start(start);
  return { filter };
}

function startWaves() {
  const source = context.createBufferSource();
  source.buffer = noiseBuffer(4);
  source.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 500;
  const swell = context.createGain();
  swell.gain.value = 0.05;
  const lfo = context.createOscillator();
  const depth = context.createGain();
  lfo.frequency.value = 0.12;
  depth.gain.value = 0.04;
  lfo.connect(depth).connect(swell.gain);
  source.connect(filter).connect(swell).connect(master);
  source.start();
  lfo.start();
}

/** Starts sound on the first click; later calls do nothing. */
export function wakeAudio() {
  if (context !== null) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  context = new AudioContext();
  master = context.createGain();
  master.gain.value = 0.7;
  master.connect(context.destination);
  startWaves();
}

const SOUNDS = {
  step(now) {
    noise(now, 0.06, 900, 0.06, 2);
  },
  pickup(now) {
    tone(784, now, 0.25, 'triangle', 0.15);
    tone(1175, now + 0.1, 0.4, 'triangle', 0.15);
  },
  chime(now) {
    [659, 784, 988, 1319].forEach((f, i) => tone(f, now + i * 0.09, 0.6, 'sine', 0.12));
  },
  unlock(now) {
    noise(now, 0.08, 2500, 0.25, 4);
    tone(140, now + 0.08, 0.2, 'square', 0.08);
  },
  clack(now) {
    noise(now, 0.04, 3200, 0.3, 6);
    noise(now + 0.09, 0.04, 2800, 0.3, 6);
  },
  sizzle(now) {
    noise(now, 0.8, 5000, 0.08, 0.5);
  },
  fizzle(now) {
    noise(now, 0.4, 6000, 0.08, 0.7);
  },
  splash(now) {
    noise(now, 0.35, 1200, 0.15, 0.8);
  },
  glug(now) {
    for (let i = 0; i < 3; i += 1) {
      const osc = tone(180, now + i * 0.22, 0.18, 'sine', 0.18);
      osc.frequency.setValueAtTime(140, now + i * 0.22);
      osc.frequency.linearRampToValueAtTime(260, now + i * 0.22 + 0.15);
    }
  },
  wipe(now) {
    for (let i = 0; i < 3; i += 1) noise(now + i * 0.18, 0.16, 1800 + i * 300, 0.07, 1.5);
  },
  whoosh(now) {
    const { filter } = noise(now, 1.4, 300, 0.25, 0.7);
    filter.frequency.linearRampToValueAtTime(2400, now + 1.2);
    [392, 494, 587, 784].forEach((f) => tone(f, now + 0.6, 2.4, 'triangle', 0.08));
  },
  horn(now) {
    tone(98, now, 2.2, 'sawtooth', 0.07);
    tone(147, now, 2.2, 'sawtooth', 0.05);
  },
};

export function playSound(name) {
  if (context === null || !SOUNDS[name]) return;
  SOUNDS[name](context.currentTime + 0.01);
}
