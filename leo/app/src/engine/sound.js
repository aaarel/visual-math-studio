// 100% Offline Procedural Web Audio Engine for Leo's Snowy Peaks Flight Math
// Crisp pentatonic marimba, gentle airplane whoosh, takeoff fanfare, zero harsh buzzers!

class FlightSoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    if (typeof window !== 'undefined') {
      const unlock = () => {
        if (!this.muted) this.ensureCtx();
      };
      window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    }
  }

  setMuted(m) {
    this.muted = Boolean(m);
  }

  ensureCtx() {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) this.ctx = new AudioCtx();
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  tone(freq, startOffset, duration, type = 'sine', gainVal = 0.15) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.tone(540, 0, 0.06, 'triangle', 0.1);
  }

  playPop() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.09);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playWhoosh() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.22);
    osc.frequency.exponentialRampToValueAtTime(310, now + 0.36);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.1);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  playCorrect(streak = 1) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const base = scale[Math.min(Math.max(streak - 1, 0), scale.length - 1)];
    this.tone(base, 0, 0.16, 'triangle', 0.17);
    this.tone(base * 1.25, 0.09, 0.22, 'sine', 0.16);
    if (streak >= 3) {
      this.tone(base * 1.5, 0.18, 0.28, 'triangle', 0.14);
    }
  }

  playGentleHint() {
    // Soft encouraging descending marimba tap — never harsh
    this.tone(392, 0, 0.12, 'sine', 0.11);
    this.tone(330, 0.1, 0.16, 'sine', 0.09);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => this.tone(n, i * 0.09, 0.28, 'triangle', 0.16));
    this.playWhoosh();
  }

  playEquip() {
    this.tone(659.25, 0, 0.1, 'sine', 0.13);
    this.tone(880, 0.08, 0.14, 'sine', 0.14);
    this.tone(1174.66, 0.16, 0.2, 'triangle', 0.14);
  }

  speakHe(text) {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = 'he-IL';
      utt.rate = 0.92;
      utt.pitch = 1.08;
      window.speechSynthesis.speak(utt);
    } catch {
      // Gracefully silent if TTS is unavailable offline
    }
  }
}

export const sound = new FlightSoundEngine();
