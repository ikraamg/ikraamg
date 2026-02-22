// Ensō Fighters — Audio Manager
// Generates all sounds procedurally using Web Audio API (no external files)

class AudioManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.volume = 0.5;
    this.musicVolume = 0.3;
    this.initialized = false;
    this.currentMusic = null;
    this.musicNodes = [];
  }

  init() {
    if (this.initialized) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVolume;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 1;
      this.sfxGain.connect(this.masterGain);

      this.initialized = true;
    } catch (e) {
      console.warn('Audio not available');
      this.enabled = false;
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  play(sound) {
    if (!this.enabled || !this.initialized) return;
    this.resume();

    switch (sound) {
      case 'hit':       this.playHit(); break;
      case 'guard':     this.playGuard(); break;
      case 'ko':        this.playKO(); break;
      case 'jump':      this.playJump(); break;
      case 'select':    this.playSelect(); break;
      case 'confirm':   this.playConfirm(); break;
      case 'back':      this.playBack(); break;
      case 'roundStart':this.playRoundStart(); break;
      case 'whoosh':    this.playWhoosh(); break;
    }
  }

  // --- Sound effects (procedural) ---

  playHit() {
    const t = this.ctx.currentTime;
    // Impact noise burst + low thud
    const noise = this.createNoise(0.08);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, t);
    filter.frequency.exponentialRampToValueAtTime(200, t + 0.08);
    filter.Q.value = 2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(t);
    noise.stop(t + 0.1);

    // Low thud
    const osc = this.ctx.createOscillator();
    osc.frequency.setValueAtTime(100, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.1);
    const thudGain = this.ctx.createGain();
    thudGain.gain.setValueAtTime(0.3, t);
    thudGain.gain.exponentialRampToValueAtTime(0.01, t + 0.12);
    osc.connect(thudGain);
    thudGain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  playGuard() {
    const t = this.ctx.currentTime;
    // Metallic ting
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1200, t);
    osc.frequency.exponentialRampToValueAtTime(800, t + 0.15);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  playKO() {
    const t = this.ctx.currentTime;
    // Dramatic low impact + reverberant decay
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.5);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.6);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.6);

    // Bell tone
    const bell = this.ctx.createOscillator();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(440, t + 0.1);
    const bellGain = this.ctx.createGain();
    bellGain.gain.setValueAtTime(0.2, t + 0.1);
    bellGain.gain.exponentialRampToValueAtTime(0.01, t + 1.5);
    bell.connect(bellGain);
    bellGain.connect(this.sfxGain);
    bell.start(t + 0.1);
    bell.stop(t + 1.5);
  }

  playJump() {
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(600, t + 0.08);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  playSelect() {
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(500, t);
    osc.frequency.setValueAtTime(600, t + 0.05);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  playConfirm() {
    const t = this.ctx.currentTime;
    // Rising two-tone
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, t);
    osc.frequency.setValueAtTime(600, t + 0.08);
    osc.frequency.setValueAtTime(800, t + 0.16);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.25);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  playBack() {
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(500, t);
    osc.frequency.setValueAtTime(350, t + 0.08);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.12);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  playRoundStart() {
    const t = this.ctx.currentTime;
    // Temple bell (singing bowl)
    const fundamental = 220;
    for (let i = 1; i <= 3; i++) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fundamental * i, t);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.15 / i, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 2.5 / i);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 2.5 / i);
    }
  }

  playWhoosh() {
    const t = this.ctx.currentTime;
    const noise = this.createNoise(0.12);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(200, t);
    filter.frequency.exponentialRampToValueAtTime(2000, t + 0.06);
    filter.frequency.exponentialRampToValueAtTime(100, t + 0.12);
    filter.Q.value = 3;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.12);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(t);
    noise.stop(t + 0.12);
  }

  // --- Ambient Music (procedural Zen) ---

  startMusic(mapType) {
    if (!this.enabled || !this.initialized) return;
    this.stopMusic();

    const scales = {
      temple:   [220, 261.63, 293.66, 349.23, 392, 440, 523.25],  // D pentatonic-ish
      bamboo:   [196, 220, 261.63, 293.66, 349.23, 392, 440],     // G natural
      mountain: [174.61, 196, 233.08, 261.63, 293.66, 349.23],    // F
      garden:   [261.63, 293.66, 329.63, 392, 440, 523.25],       // C major penta
      void:     [146.83, 174.61, 196, 220, 261.63, 293.66]        // D minor
    };

    const scale = scales[mapType] || scales.temple;
    this.playAmbientLoop(scale, mapType);
  }

  playAmbientLoop(scale, type) {
    if (!this.enabled || !this.initialized) return;

    const t = this.ctx.currentTime;
    const noteIdx = Utils.randInt(0, scale.length - 1);
    const freq = scale[noteIdx];
    const duration = Utils.rand(1.5, 4);

    const osc = this.ctx.createOscillator();
    osc.type = type === 'void' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, t);

    // Slight vibrato for organic feel
    const vibrato = this.ctx.createOscillator();
    vibrato.frequency.value = 4 + Math.random() * 2;
    const vibratoGain = this.ctx.createGain();
    vibratoGain.gain.value = freq * 0.005;
    vibrato.connect(vibratoGain);
    vibratoGain.connect(osc.frequency);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.08, t + 0.3);
    gain.gain.linearRampToValueAtTime(0, t + duration);

    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(t);
    osc.stop(t + duration);
    vibrato.start(t);
    vibrato.stop(t + duration);

    this.musicNodes.push(osc, vibrato);

    // Schedule next note
    this.currentMusic = setTimeout(() => {
      this.playAmbientLoop(scale, type);
    }, (duration * 0.7) * 1000);
  }

  stopMusic() {
    if (this.currentMusic) {
      clearTimeout(this.currentMusic);
      this.currentMusic = null;
    }
    for (const node of this.musicNodes) {
      try { node.stop(); } catch (e) { /* already stopped */ }
    }
    this.musicNodes = [];
  }

  // --- Utility ---

  createNoise(duration) {
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    return source;
  }

  setVolume(vol) {
    this.volume = Utils.clamp(vol, 0, 1);
    if (this.masterGain) {
      this.masterGain.gain.value = this.volume;
    }
  }

  setMusicVolume(vol) {
    this.musicVolume = Utils.clamp(vol, 0, 1);
    if (this.musicGain) {
      this.musicGain.gain.value = this.musicVolume;
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.stopMusic();
    }
  }
}
