// audio.js — every sound in Gravy Run is synthesised here with the Web Audio API: a gobble, a knife
// whoosh, a thud, an oven roar and a short fanfare. No audio files, no network: just oscillators.

export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
    master = context.createGain();
    master.gain.value = 0.35;
    master.connect(context.destination);
    return context;
  }

  // The browser only lets a page make sound after a gesture, so the first click or key opens it.
  function unlock() {
    const ctx = ensure();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function tone({ type = 'sine', from, to, duration, gain = 0.5, curve = 'exponential' }) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(from, now);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), now + duration);
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(gain, now + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    if (curve === 'linear') amp.gain.linearRampToValueAtTime(0.0001, now + duration);
    osc.connect(amp).connect(master);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  function noise({ duration = 0.18, gain = 0.3, cutoff = 1800, sweep = 400 }) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const frames = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(cutoff, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(120, sweep), ctx.currentTime + duration);
    const amp = ctx.createGain();
    amp.gain.value = gain;
    source.connect(filter).connect(amp).connect(master);
    source.start();
  }

  return {
    unlock,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted: () => muted,
    gobble() {
      tone({ type: 'sawtooth', from: 320, to: 190, duration: 0.16, gain: 0.22 });
      tone({ type: 'square', from: 520, to: 300, duration: 0.1, gain: 0.09 });
    },
    jump() {
      tone({ type: 'triangle', from: 240, to: 620, duration: 0.18, gain: 0.2 });
      noise({ duration: 0.1, gain: 0.09, cutoff: 900, sweep: 2600 });
    },
    land() {
      noise({ duration: 0.1, gain: 0.14, cutoff: 420, sweep: 160 });
    },
    whoosh() {
      noise({ duration: 0.22, gain: 0.24, cutoff: 2600, sweep: 700 });
    },
    clang() {
      tone({ type: 'square', from: 1400, to: 900, duration: 0.12, gain: 0.16 });
    },
    hit() {
      tone({ type: 'sawtooth', from: 160, to: 60, duration: 0.3, gain: 0.35 });
      noise({ duration: 0.24, gain: 0.3, cutoff: 600, sweep: 120 });
    },
    spot() {
      tone({ type: 'square', from: 700, to: 700, duration: 0.09, gain: 0.16 });
      tone({ type: 'square', from: 900, to: 900, duration: 0.09, gain: 0.16 });
    },
    hide() {
      noise({ duration: 0.3, gain: 0.12, cutoff: 700, sweep: 300 });
    },
    escaped() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((freq, index) => {
        setTimeout(() => tone({ type: 'triangle', from: freq, to: freq, duration: 0.28, gain: 0.26 }), index * 130);
      });
    },
    caught() {
      const notes = [392, 330, 262, 196];
      notes.forEach((freq, index) => {
        setTimeout(() => tone({ type: 'sine', from: freq, to: freq * 0.98, duration: 0.3, gain: 0.3 }), index * 150);
      });
    },
  };
}
