// Procedural Web Audio API synthesizer for CĂLINE, CĂLINE!
// Zero external audio files required — works reliably offline & online.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private arenaInterval: number | null = null;
  private arenaStep: number = 0;
  private ambientNodes: { oscs: OscillatorNode[]; gain: GainNode } | null = null;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopArenaMusic();
      this.stopAmbient();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.055);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playPop(pitch = 640) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch * 0.8, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.45, now + 0.08);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playIntroFanfare() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Heavenly ascending harp glissando + royal brass chord (C major 9)
    const harpNotes = [261.63, 329.63, 392.0, 493.88, 523.25, 587.33, 659.25, 783.99, 1046.5];
    harpNotes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.95);
    });

    // Dramatic brass swell
    [130.81, 196.0, 261.63, 329.63].forEach((freq) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + 0.2);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, now + 0.2);
      filter.frequency.exponentialRampToValueAtTime(1600, now + 0.8);
      filter.frequency.exponentialRampToValueAtTime(600, now + 1.8);
      gain.gain.setValueAtTime(0.001, now + 0.2);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.6);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.85);
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start(now + 0.2);
      osc.stop(now + 1.9);
    });
  }

  public playCorrect(combo = 1) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const semitoneBoost = Math.min(combo - 1, 7);
    const ratio = Math.pow(2, semitoneBoost / 12);
    const notes = [523.25, 659.25, 783.99, 1046.5].map((f) => f * ratio);

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 3 ? 'sine' : 'triangle';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  public playThunder() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Filtered white noise thunder crack + rumble
    const bufferSize = ctx.sampleRate * 0.9;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.28));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.exponentialRampToValueAtTime(95, now + 0.78);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);

    // Sub boom
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(95, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.5);
    subGain.gain.setValueAtTime(0.24, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    sub.connect(subGain).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.58);
  }

  public playWrong() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playThunder();
    const now = ctx.currentTime;
    // Funny dramatic descending low brass "bwomp-bwomp"
    const seq = [
      { f1: 233.08, f2: 220.0, t: 0.08, d: 0.22 },
      { f1: 196.0, f2: 164.81, t: 0.29, d: 0.42 },
    ];
    seq.forEach(({ f1, f2, t, d }) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f1, now + t);
      osc.frequency.linearRampToValueAtTime(f2, now + t + d);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(620, now + t);
      gain.gain.setValueAtTime(0.001, now + t);
      gain.gain.linearRampToValueAtTime(0.09, now + t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + d + 0.03);
    });
  }

  public playAchievement() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.07;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.52);
    });
  }

  public playEvent() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Cosmic shimmer
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.35);
    osc2.frequency.setValueAtTime(660, now);
    osc2.frequency.exponentialRampToValueAtTime(1760, now + 0.35);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.62);
    osc2.stop(now + 0.62);
  }

  public playLevelUp() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const fanfare = [
      { f: 392.0, t: 0, d: 0.14 },
      { f: 523.25, t: 0.13, d: 0.14 },
      { f: 659.25, t: 0.26, d: 0.14 },
      { f: 783.99, t: 0.4, d: 0.85 },
      { f: 1046.5, t: 0.4, d: 0.95 },
    ];
    fanfare.forEach(({ f, t, d }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + t);
      gain.gain.setValueAtTime(0.001, now + t);
      gain.gain.linearRampToValueAtTime(0.14, now + t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + d + 0.05);
    });
  }

  public playSupremeTransformation() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Rising cosmic power-up sweep
    const riser = ctx.createOscillator();
    const riserGain = ctx.createGain();
    riser.type = 'sawtooth';
    riser.frequency.setValueAtTime(110, now);
    riser.frequency.exponentialRampToValueAtTime(880, now + 1.05);
    const rf = ctx.createBiquadFilter();
    rf.type = 'lowpass';
    rf.frequency.setValueAtTime(300, now);
    rf.frequency.exponentialRampToValueAtTime(3500, now + 1.05);
    riserGain.gain.setValueAtTime(0.01, now);
    riserGain.gain.linearRampToValueAtTime(0.11, now + 0.95);
    riserGain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    riser.connect(rf).connect(riserGain).connect(ctx.destination);
    riser.start(now);
    riser.stop(now + 1.2);

    // Massive angelic major chord explosion at t = 1.0s
    const choir = [130.81, 261.63, 329.63, 392.0, 493.88, 523.25, 659.25, 783.99, 1046.5];
    choir.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      const t = now + 1.0 + i * 0.03;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 2.4);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 2.45);
    });
  }

  public playSpeechReveal() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Solemn mystical gong/chime
    [196.0, 293.66, 392.0, 587.33].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.05);
      gain.gain.setValueAtTime(0.08 / (i * 0.35 + 1), now + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.05);
      osc.stop(now + 1.55);
    });
  }

  public playTick(urgent = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = urgent ? 'square' : 'sine';
    osc.frequency.setValueAtTime(urgent ? 980 : 680, now);
    gain.gain.setValueAtTime(urgent ? 0.075 : 0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playArenaEnd(isGreat = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (isGreat) {
      this.playLevelUp();
    } else {
      const now = ctx.currentTime;
      const notes = [440, 392, 349.23, 523.25];
      notes.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.1;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.11, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.4);
      });
    }
  }

  public startArenaMusic() {
    this.stopArenaMusic();
    if (this.muted || typeof window === 'undefined') return;
    this.arenaStep = 0;
    const bassLine = [110, 110, 146.83, 130.81, 110, 110, 164.81, 146.83];
    const leadLine = [440, 0, 523.25, 587.33, 659.25, 0, 587.33, 523.25];
    this.arenaInterval = window.setInterval(() => {
      const ctx = this.ensureContext();
      if (!ctx || this.muted) return;
      const now = ctx.currentTime;
      const idx = this.arenaStep % bassLine.length;
      const bassFreq = bassLine[idx];
      const leadFreq = leadLine[idx];

      // Driving TV game show pulse
      const bOsc = ctx.createOscillator();
      const bGain = ctx.createGain();
      bOsc.type = 'triangle';
      bOsc.frequency.setValueAtTime(bassFreq, now);
      bGain.gain.setValueAtTime(0.06, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
      bOsc.connect(bGain).connect(ctx.destination);
      bOsc.start(now);
      bOsc.stop(now + 0.22);

      if (leadFreq > 0) {
        const lOsc = ctx.createOscillator();
        const lGain = ctx.createGain();
        lOsc.type = 'sine';
        lOsc.frequency.setValueAtTime(leadFreq, now);
        lGain.gain.setValueAtTime(0.025, now);
        lGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        lOsc.connect(lGain).connect(ctx.destination);
        lOsc.start(now);
        lOsc.stop(now + 0.18);
      }

      this.arenaStep++;
    }, 240);
  }

  public stopArenaMusic() {
    if (this.arenaInterval !== null) {
      window.clearInterval(this.arenaInterval);
      this.arenaInterval = null;
    }
  }

  public startAmbient() {
    if (this.muted || this.ambientNodes) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.022, ctx.currentTime + 1.2);
    gain.connect(ctx.destination);

    // Gentle ethereal fifth + major ninth pad
    const freqs = [130.81, 196.0, 293.66, 329.63];
    const oscs = freqs.map((f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      osc.connect(gain);
      osc.start();
      return osc;
    });
    this.ambientNodes = { oscs, gain };
  }

  public stopAmbient() {
    if (!this.ambientNodes) return;
    try {
      const { oscs, gain } = this.ambientNodes;
      if (this.ctx) {
        gain.gain.setValueAtTime(gain.gain.value, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.35);
      }
      setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
          } catch {
            // ignore
          }
        });
      }, 400);
    } catch {
      // ignore
    }
    this.ambientNodes = null;
  }
}

export const soundEngine = new SoundEngine();
