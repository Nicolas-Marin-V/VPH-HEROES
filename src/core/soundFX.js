export const SoundFX = {
  muted: false,
  ctx: null,

  _getContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  },

  _playTone(freq, type = 'sine', duration = 0.12, delay = 0, volume = 0.12) {
    if (this.muted) return;
    const ctx = this._getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  },

  // Pop suave al tocar tarjetas o botones
  click() {
    this._playTone(520, 'sine', 0.06, 0, 0.08);
  },

  // Dos notas ascendentes alegres (acierto)
  correct() {
    this._playTone(587.33, 'triangle', 0.14, 0, 0.15);    // D5
    this._playTone(880.00, 'triangle', 0.24, 0.11, 0.16); // A5
  },

  // Tono amable y neutro (error educativo o "No estoy seguro/a")
  learn() {
    this._playTone(440.00, 'sine', 0.16, 0, 0.11);    // A4
    this._playTone(493.88, 'sine', 0.22, 0.13, 0.11); // B4
  },

  // Fanfarria corta al reclamar insignia
  badge() {
    this._playTone(523.25, 'triangle', 0.14, 0, 0.15);    // C5
    this._playTone(659.25, 'triangle', 0.14, 0.10, 0.15); // E5
    this._playTone(783.99, 'triangle', 0.14, 0.20, 0.15); // G5
    this._playTone(1046.50, 'triangle', 0.35, 0.30, 0.18); // C6
  }
};