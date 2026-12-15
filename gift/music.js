// We Wish You a Merry Christmas. Each row is one 3/4 bar, in eighth notes.
// The final g is the pickup to the first bar.
const pitches = { g: 67, a: 69, b: 71, C: 72, D: 74, E: 76, F: 77, G: 79 };
const score = [
  ['C.CDCb', 48, 55, 64], ['a.a.a.', 53, 60, 57],
  ['D.DEDC', 50, 57, 66], ['b.g.g.', 43, 50, 59],
  ['E.EFED', 52, 59, 68], ['C.a.gg', 45, 52, 60],
  ['a.D.b.', 50, 55, 59], ['C...g.', 48, 55, 64],
  ['C.C.C.', 48, 55, 64], ['b...b.', 43, 50, 62],
  ['C.b.a.', 53, 60, 57], ['g...D.', 43, 50, 59],
  ['E.D.C.', 48, 55, 64], ['G.g.gg', 45, 52, 60],
  ['a.D.b.', 50, 55, 59], ['C...g.', 48, 55, 64],
];

function makeLoop(context) {
  const rate = 22050, beat = Math.round(rate * 60 / 102);
  const length = score.length * 3 * beat;
  const buffer = context.createBuffer(2, length, rate);
  const left = buffer.getChannelData(0), right = buffer.getChannelData(1);
  const notes = new Map();
  function strike(key, time, level) {
    if (!notes.has(key)) {
      const wave = new Float32Array(rate * 2.4);
      const omega = 2 * Math.PI * 440 * 2 ** ((key - 69) / 12);
      for (let i = 0; i < wave.length; i++) {
        const t = i / rate, phase = omega * t, decay = Math.exp(-3.5 * t);
        wave[i] = Math.min(1, t / 0.006) * decay * (Math.sin(phase) +
          decay * (0.28 * Math.sin(2.003 * phase) + 0.12 * Math.sin(4.08 * phase)));
      }
      notes.set(key, wave);
    }
    // Wrap the ringing tails into the next phrase for a seamless loop.
    const start = Math.round(time * beat) % length;
    const wave = notes.get(key);
    for (let i = 0; i < wave.length; i++) {
      const j = (start + i) % length, sample = level * wave[i];
      left[j] += sample;
      right[j] += sample;
      left[(j + 1786) % length] += sample * 0.13;
      right[(j + 2579) % length] += sample * 0.12;
    }
  }
  score.forEach(([melody, ...chord], bar) => {
    const downbeat = 1 + bar * 3;
    [...melody].forEach((note, i) => {
      if (note !== '.') strike(pitches[note], downbeat + i / 2, i % 2 ? 0.21 : 0.28);
    });
    chord.forEach((key, i) => strike(key, downbeat + i + 0.02, i ? 0.09 : 0.14));
  });
  return buffer;
}

export function createMusicBox() {
  let context, gain, pauseTimer, playing = false, volume = 0.65;
  const fade = () => gain.gain.setTargetAtTime(playing ? volume : 0, context.currentTime, 0.012);
  return {
    async play() {
      clearTimeout(pauseTimer);
      if (!context) {
        context = new (window.AudioContext || window.webkitAudioContext)();
        gain = context.createGain();
        gain.gain.value = 0;
        gain.connect(context.destination);
        const source = context.createBufferSource();
        source.buffer = makeLoop(context);
        source.loop = true;
        source.connect(gain);
        source.start();
      }
      playing = true;
      fade();
      await context.resume();
    },
    pause() {
      if (!playing) return;
      playing = false;
      fade();
      pauseTimer = setTimeout(() => context.suspend().catch(() => {}), 90);
    },
    setVolume(v) {
      volume = Math.max(0, Math.min(1, Number(v) || 0));
      if (gain) fade();
    },
  };
}
