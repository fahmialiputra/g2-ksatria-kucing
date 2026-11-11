/**
 * Procedural Web Audio API Synthesizer & Indonesian Speech Narrator
 * for Petualangan Ksatria Kucing (Grade 2 SD).
 * 100% self-contained, zero external audio files required.
 * Complies with browser autoplay policies via first user gesture unlock.
 */
const AudioManager = {
  audioCtx: null,
  isMuted: false,
  isSpeaking: false,

  /**
   * Initialize audio context on first user gesture.
   */
  init() {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  },

  /**
   * Toggle global mute state.
   * @returns {boolean}
   */
  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.isMuted && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    return this.isMuted;
  },

  /**
   * Helper to synthesize a single tone.
   */
  _playTone(freq, type = 'sine', duration = 0.1, gainVal = 0.15, decay = true) {
    if (this.isMuted) return;
    try {
      this.init();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(gainVal, now);
      if (decay) {
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      }

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {
      // Fail gracefully if audio hardware is unavailable
    }
  },

  playClick() {
    this._playTone(560, 'sine', 0.045, 0.12);
  },

  playMenuClick() {
    this.playClick();
  },

  playPop() {
    if (this.isMuted) return;
    try {
      this.init();
      if (!this.audioCtx) return;
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.08);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } catch (e) {}
  },

  playDPadPress(owner = 'P1') {
    const baseFreq = owner === 'P2' ? 680 : 540;
    this._playTone(baseFreq, 'triangle', 0.06, 0.14);
  },

  playLoopAdd() {
    if (this.isMuted) return;
    const notes = [587.33, 880]; // D5 -> A5
    notes.forEach((f, idx) => {
      setTimeout(() => this._playTone(f, 'triangle', 0.08, 0.14), idx * 55);
    });
  },

  playStep(owner = 'P1') {
    const freq = owner === 'P2' ? 390 : 330;
    this._playTone(freq, 'sine', 0.06, 0.11);
  },

  playAppleEat() {
    if (this.isMuted) return;
    // Crisp apple crunch + energy up chime
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((f, idx) => {
      setTimeout(() => this._playTone(f, 'triangle', 0.1, 0.16), idx * 50);
    });
  },

  playCoinPickup() {
    if (this.isMuted) return;
    // Classic bright coin ding B5 -> E6
    this._playTone(987.77, 'sine', 0.08, 0.15);
    setTimeout(() => this._playTone(1318.51, 'sine', 0.22, 0.16), 65);
  },

  playBump() {
    if (this.isMuted) return;
    this._playTone(150, 'sawtooth', 0.14, 0.18);
  },

  playSuccess() {
    if (this.isMuted) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this._playTone(freq, 'triangle', 0.18, 0.16);
      }, idx * 75);
    });
  },

  playVictoryFanfare() {
    if (this.isMuted) return;
    const notes = [
      { f: 523.25, d: 100 },
      { f: 659.25, d: 100 },
      { f: 783.99, d: 110 },
      { f: 1046.5, d: 280 },
      { f: 987.77, d: 110 },
      { f: 1046.5, d: 420 }
    ];
    let offset = 0;
    notes.forEach((note) => {
      setTimeout(() => {
        this._playTone(note.f, 'triangle', note.d / 1000, 0.2);
      }, offset);
      offset += note.d + 25;
    });
  },

  playError() {
    if (this.isMuted) return;
    try {
      this.init();
      if (!this.audioCtx) return;
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.setValueAtTime(160, now + 0.12);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.26);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    } catch (e) {}
  },

  /**
   * Speak Indonesian text using Web Speech API with friendly Grade 2 pacing.
   * @param {string} text
   * @param {Function} [onEnd=null]
   */
  speakText(text, onEnd = null) {
    if (this.isMuted) {
      if (onEnd) onEnd();
      return;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID';
      utterance.rate = 0.92; // Clear, warm storytelling pace for Grade 2 SD
      utterance.pitch = 1.08;

      utterance.onend = () => {
        this.isSpeaking = false;
        if (onEnd) onEnd();
      };
      utterance.onerror = () => {
        this.isSpeaking = false;
        if (onEnd) onEnd();
      };

      this.isSpeaking = true;
      window.speechSynthesis.speak(utterance);
    } else {
      this.playPop();
      if (onEnd) onEnd();
    }
  },

  stopSpeaking() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.isSpeaking = false;
  },

  playSwordSwing() {
    this._playTone(280, 'triangle', 0.12, 0.2);
    setTimeout(() => this._playTone(160, 'sine', 0.1, 0.15), 40);
  },

  playEnemyHit() {
    this._playTone(120, 'square', 0.15, 0.22);
    setTimeout(() => this._playTone(80, 'sine', 0.12, 0.2), 30);
  },

  playBuffApply() {
    [440, 554, 659, 880].forEach((freq, idx) => {
      setTimeout(() => this._playTone(freq, 'sine', 0.15, 0.18), idx * 50);
    });
  },

  playDebuffApply() {
    [600, 480, 360, 240].forEach((freq, idx) => {
      setTimeout(() => this._playTone(freq, 'triangle', 0.15, 0.16), idx * 60);
    });
  },

  playLevelUp() {
    [523, 659, 784, 1046].forEach((freq, idx) => {
      setTimeout(() => this._playTone(freq, 'sine', 0.22, 0.22), idx * 80);
    });
  },

  playHintAlert() {
    this._playTone(784, 'sine', 0.18, 0.15);
    setTimeout(() => this._playTone(1046, 'sine', 0.22, 0.18), 120);
  },

  playLoseFanfare() {
    if (this.isMuted) return;
    const notes = [
      { f: 392.0, d: 130 },
      { f: 349.23, d: 130 },
      { f: 311.13, d: 150 },
      { f: 261.63, d: 340 }
    ];
    let offset = 0;
    notes.forEach((note) => {
      setTimeout(() => {
        this._playTone(note.f, 'triangle', note.d / 1000, 0.18);
      }, offset);
      offset += note.d + 30;
    });
  }
};

