/**
 * MAISON AMIRA — Pure Web Audio API Perfume Spritz & Crystal Salon Engine
 * Zero external audio files, zero idle CPU when muted.
 */

export interface AmiraSoundEngine {
  isAmbienceOn: () => boolean;
  toggleSalonAmbience: () => boolean;
  playSpritz: () => void;
  playCrystalChime: () => void;
  destroy: () => void;
}

const SALON_CHORDS_HZ: number[][] = [
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [220.0, 261.63, 329.63, 392.0], // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 392.0], // G6
];

export function createAmiraSoundEngine(): AmiraSoundEngine {
  let ctx: AudioContext | null = null;
  let ambienceOn = false;
  let destroyed = false;
  let masterGain: GainNode | null = null;
  let chordTimer: number | null = null;
  let chordIdx = 0;

  function ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || destroyed) return null;
    try {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      if (!ctx) ctx = new Ctor();
      if (ctx.state === 'suspended') void ctx.resume();
      return ctx;
    } catch {
      return null;
    }
  }

  function playSpritz(): void {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime;

    // 1. Subtle metallic atomizer click
    const clickOsc = audio.createOscillator();
    const clickGain = audio.createGain();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(1900, now);
    clickOsc.frequency.exponentialRampToValueAtTime(420, now + 0.032);
    clickGain.gain.setValueAtTime(0.08, now);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    clickOsc.connect(clickGain);
    clickGain.connect(audio.destination);
    clickOsc.start(now);
    clickOsc.stop(now + 0.04);

    // 2. Crisp 280ms high-frequency aerosol mist burst
    const dur = 0.28;
    const len = Math.floor(audio.sampleRate * dur);
    const buf = audio.createBuffer(1, len, audio.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const env = Math.pow(1 - t, 1.35) * Math.min(1, t * 18);
      data[i] = (Math.random() * 2 - 1) * env * 0.65;
    }
    const noise = audio.createBufferSource();
    noise.buffer = buf;

    const hp = audio.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(3400, now);

    const bp = audio.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(6800, now);
    bp.Q.value = 0.7;

    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.24, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.02);

    noise.connect(hp);
    hp.connect(bp);
    bp.connect(gain);
    gain.connect(audio.destination);
    noise.start(now + 0.015);
  }

  function playCrystalChime(): void {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime;
    const freqs = [880, 1318.5, 1760];
    freqs.forEach((f, i) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.02);
      gain.gain.setValueAtTime(0.0001, now + i * 0.02);
      gain.gain.linearRampToValueAtTime(0.042 / (i + 1), now + i * 0.02 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55 + i * 0.05);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now + i * 0.02);
      osc.stop(now + 0.65 + i * 0.05);
    });
  }

  function playSoftPadChord() {
    if (!ambienceOn || !ctx || !masterGain) return;
    const now = ctx.currentTime;
    const chord = SALON_CHORDS_HZ[chordIdx % SALON_CHORDS_HZ.length];
    chordIdx += 1;

    for (const freq of chord) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.018, now + 1.4);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 5.2);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 5.4);
    }
  }

  function toggleSalonAmbience(): boolean {
    if (ambienceOn) {
      ambienceOn = false;
      if (chordTimer !== null) {
        window.clearInterval(chordTimer);
        chordTimer = null;
      }
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);
      }
      return false;
    }

    const audio = ensureContext();
    if (!audio) return false;
    ambienceOn = true;
    if (!masterGain) {
      masterGain = audio.createGain();
      masterGain.connect(audio.destination);
    }
    masterGain.gain.setValueAtTime(0.85, audio.currentTime);
    playSoftPadChord();
    chordTimer = window.setInterval(playSoftPadChord, 4800);
    return true;
  }

  function destroy(): void {
    destroyed = true;
    ambienceOn = false;
    if (chordTimer !== null) {
      window.clearInterval(chordTimer);
      chordTimer = null;
    }
    if (ctx) {
      void ctx.close().catch(() => {});
      ctx = null;
    }
  }

  return {
    isAmbienceOn: () => ambienceOn,
    toggleSalonAmbience,
    playSpritz,
    playCrystalChime,
    destroy,
  };
}
