// 100% Offline Procedural Web Audio API Sound Engine (warm marimba/kalimba & sparkle effects)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    if (typeof window !== 'undefined') {
      const unlock = () => {
        if (!this.muted) this._ensureCtx();
      };
      window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    }
  }

  _ensureCtx() {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = !!muted;
  }

  isMuted() {
    return this.muted;
  }

  _tone(freq, startTime, duration, type = 'sine', gainPeak = 0.16) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(gainPeak, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  playClick() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    this._tone(587.33, ctx.currentTime, 0.07, 'triangle', 0.1);
  }

  playPop() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playSnap() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this._tone(880, now, 0.06, 'sine', 0.11);
    this._tone(1318.5, now + 0.03, 0.09, 'triangle', 0.09);
  }

  playCorrect(streak = 1) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Escalating pentatonic scale based on streak
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const baseIdx = Math.min(Math.max(0, streak - 1), pentatonic.length - 3);
    this._tone(pentatonic[baseIdx], now, 0.15, 'triangle', 0.16);
    this._tone(pentatonic[baseIdx + 1], now + 0.07, 0.18, 'triangle', 0.17);
    this._tone(pentatonic[baseIdx + 2], now + 0.14, 0.28, 'sine', 0.19);
  }

  playGentleHint() {
    // Warm, non-punishing soft marimba nudge (never an angry buzzer!)
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this._tone(392.0, now, 0.14, 'sine', 0.11);
    this._tone(349.23, now + 0.11, 0.2, 'sine', 0.1);
  }

  playVictory() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, i) => {
      this._tone(n, now + i * 0.09, 0.34, 'triangle', 0.18);
      this._tone(n * 0.5, now + i * 0.09, 0.3, 'sine', 0.08);
    });
  }

  playPurchase() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [659.25, 987.77, 1318.51].forEach((n, i) => {
      this._tone(n, now + i * 0.065, 0.22, 'sine', 0.15);
    });
  }
}

export const sound = new SoundEngine();
