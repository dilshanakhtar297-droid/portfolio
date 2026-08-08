/**
 * Procedural Web Audio Ambient Soundscape & Harmonic Synthesizer
 * Generates an ethereal, warm, cinematic ambient drone with subtle harmonic shifts.
 */

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.masterGain = null;
    this.padGain = null;
    this.filter = null;
    this.oscillators = [];
    this.isMuted = true;
    this.currentFreq = 330;
    this.onStateChangeCallbacks = [];
  }

  onStateChange(cb) {
    this.onStateChangeCallbacks.push(cb);
  }

  notifyStateChange() {
    this.onStateChangeCallbacks.forEach(cb => cb(!this.isMuted));
  }

  init() {
    if (this.ctx) return;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContextClass();

    // Master Output with soft limiter compressor
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0, this.ctx.currentTime);

    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.setValueAtTime(-24, this.ctx.currentTime);
    this.compressor.knee.setValueAtTime(30, this.ctx.currentTime);
    this.compressor.ratio.setValueAtTime(12, this.ctx.currentTime);
    this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
    this.compressor.release.setValueAtTime(0.25, this.ctx.currentTime);

    this.masterGain.connect(this.compressor);
    this.compressor.connect(this.ctx.destination);

    this.setupAmbientDrone();
  }

  setupAmbientDrone() {
    if (!this.ctx) return;

    this.padGain = this.ctx.createGain();
    this.padGain.gain.setValueAtTime(0.25, this.ctx.currentTime);

    // Warm resonant lowpass filter
    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.setValueAtTime(380, this.ctx.currentTime);
    this.filter.Q.setValueAtTime(2.5, this.ctx.currentTime);

    // Detuned warm cinematic drone frequencies (A2, E3, A3, C#4)
    const baseFreqs = [110, 110.35, 164.81, 220, 277.18];

    baseFreqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, this.ctx.currentTime);

      const oscGain = this.ctx.createGain();
      oscGain.gain.setValueAtTime(0.2, this.ctx.currentTime);

      osc.connect(oscGain);
      oscGain.connect(this.filter);
      osc.start();
      this.oscillators.push({ osc, baseFreq: f });
    });

    // Slow organic LFO to breathe warmth into the filter
    this.lfo = this.ctx.createOscillator();
    this.lfo.frequency.setValueAtTime(0.08, this.ctx.currentTime);
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(120, this.ctx.currentTime);

    this.lfo.connect(lfoGain);
    lfoGain.connect(this.filter.frequency);
    this.lfo.start();

    this.filter.connect(this.padGain);
    this.padGain.connect(this.masterGain);
  }

  toggleAudio() {
    if (!this.ctx) {
      this.init();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.isMuted = !this.isMuted;

    if (this.isMuted) {
      this.masterGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.4);
      this.isPlaying = false;
    } else {
      this.masterGain.gain.setTargetAtTime(0.18, this.ctx.currentTime, 0.8);
      this.isPlaying = true;
    }

    this.notifyStateChange();
    return !this.isMuted;
  }

  // Smooth subtle pitch transition when exploring identity sections
  transitionToIdentity(freq = 330) {
    if (!this.ctx || this.isMuted) return;

    this.currentFreq = freq;
    const now = this.ctx.currentTime;
    const ratio = freq / 330;

    this.oscillators.forEach(({ osc, baseFreq }) => {
      const targetF = Math.max(55, Math.min(880, baseFreq * (0.85 + ratio * 0.15)));
      osc.frequency.setTargetAtTime(targetF, now, 1.2);
    });

    if (this.filter) {
      const targetCutoff = 300 + (freq * 0.4);
      this.filter.frequency.setTargetAtTime(targetCutoff, now, 1.0);
    }
  }

  // Subtle interactive chime on button hover
  playHoverChime() {
    if (!this.ctx || this.isMuted) return;

    const chime = this.ctx.createOscillator();
    const chimeGain = this.ctx.createGain();

    chime.type = 'sine';
    chime.frequency.setValueAtTime(880, this.ctx.currentTime);
    chime.frequency.exponentialRampToValueAtTime(1760, this.ctx.currentTime + 0.15);

    chimeGain.gain.setValueAtTime(0.03, this.ctx.currentTime);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.25);

    chime.connect(chimeGain);
    chimeGain.connect(this.masterGain);

    chime.start();
    chime.stop(this.ctx.currentTime + 0.25);
  }
}
