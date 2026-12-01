// All sound is synthesized with WebAudio: no files, no network. Each action gets its own
// short voice so planting, watering and harvesting answer the ear as fast as the eye.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}
export function isMuted() {
  return muted;
}

function ensure() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    ctx = null;
  }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.08, delay = 0, lowpass = 1200) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  plant() {
    tone(180, 0.12, 'triangle', 0.14, 90);
    noise(0.08, 0.05, 0.02, 700);
  },
  water() {
    noise(0.45, 0.09, 0, 1800);
    tone(520, 0.2, 'sine', 0.04, 380, 0.05);
  },
  harvest() {
    tone(660, 0.12, 'triangle', 0.12);
    tone(880, 0.16, 'triangle', 0.12, null, 0.07);
    tone(1320, 0.2, 'sine', 0.09, null, 0.14);
  },
  coin() {
    tone(1568, 0.09, 'square', 0.05);
    tone(2093, 0.18, 'square', 0.045, null, 0.06);
  },
  clear() {
    noise(0.12, 0.07, 0, 900);
    tone(300, 0.1, 'triangle', 0.08, 520, 0.03);
  },
  fertilize() {
    tone(240, 0.15, 'sine', 0.1, 360);
    noise(0.1, 0.04, 0.05, 600);
  },
  denied() {
    tone(160, 0.14, 'square', 0.06, 120);
  },
  buy() {
    tone(1046, 0.08, 'triangle', 0.1);
    tone(1568, 0.12, 'triangle', 0.08, null, 0.05);
  },
  dayEnd() {
    tone(392, 0.3, 'sine', 0.1);
    tone(330, 0.4, 'sine', 0.09, null, 0.18);
    tone(262, 0.55, 'sine', 0.09, null, 0.36);
  },
  fanfare() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.12, null, i * 0.11));
    tone(1318, 0.5, 'sine', 0.1, null, 0.46);
  },
  stageUp() {
    tone(880, 0.1, 'sine', 0.06, 1174);
  },
};
