// audio.js — WebAudio ambience and effects, all synthesised, no assets.
// Rain hiss, a slow harbour pad, tram bells, UI clicks and puzzle chimes.

export class AmbientAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  // Browsers require a user gesture before audio; called on first click/key.
  ensureStarted() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.9;
    this.master.connect(this.ctx.destination);
    this.startRain();
    this.startHarbourPad();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.9;
    return this.muted;
  }

  startRain() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {           // pinkish noise, softened
      const white = Math.random() * 2 - 1;
      last = last * 0.72 + white * 0.28;
      data[i] = last * 0.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer; src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 1400;
    const gain = ctx.createGain(); gain.gain.value = 0.055;
    src.connect(filter).connect(gain).connect(this.master);
    src.start();
    // Slow swells so the rain breathes instead of sitting flat.
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.018;
    lfo.connect(lfoGain).connect(gain.gain); lfo.start();
  }

  startHarbourPad() {
    // A slow two-chord pad (D minor add9 -> Bb major7), quiet under the rain.
    const chords = [[146.83, 220.0, 293.66, 329.63], [116.54, 174.61, 233.08, 293.66]];
    let step = 0;
    const playChord = () => {
      if (!this.ctx) return;
      const ctx = this.ctx, t = ctx.currentTime;
      for (const freq of chords[step % chords.length]) {
        const osc = ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = freq;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.016, t + 2.4);
        gain.gain.linearRampToValueAtTime(0, t + 7.5);
        osc.connect(gain).connect(this.master);
        osc.start(t); osc.stop(t + 7.6);
      }
      step++;
      this.padTimer = setTimeout(playChord, 7000);
    };
    playChord();
  }

  tone(freq, dur, type = 'sine', vol = 0.08, when = 0, slideTo = null) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime + when;
    const osc = ctx.createOscillator(); osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  click()   { this.tone(660, 0.07, 'triangle', 0.05); }
  step()    { this.tone(120 + Math.random() * 40, 0.05, 'sine', 0.018); }
  pickup()  { this.tone(523.25, 0.16, 'triangle', 0.07); this.tone(783.99, 0.22, 'triangle', 0.07, 0.09); }
  success() { [392, 523.25, 659.25].forEach((f, i) => this.tone(f, 0.5, 'triangle', 0.07, i * 0.11)); }
  refusal() { this.tone(196, 0.22, 'triangle', 0.06); this.tone(164.81, 0.3, 'triangle', 0.06, 0.13); }
  bell()    { this.tone(1318.5, 1.4, 'sine', 0.09); this.tone(1975.5, 0.9, 'sine', 0.04); this.tone(1318.5, 1.4, 'sine', 0.08, 0.55); }
  whistle() { this.tone(2093, 0.34, 'sine', 0.07, 0, 2349); this.tone(2637, 0.3, 'sine', 0.035, 0.02, 2960); }
  creak()   { this.tone(90, 0.5, 'sawtooth', 0.025, 0, 60); }
  splash()  { this.tone(320, 0.28, 'sine', 0.05, 0, 90); }
}
