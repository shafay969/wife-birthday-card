/* ==========================================================================
   WEB AUDIO API SOUND ENGINE
   Synthesizes ambient romantic music and high-quality sound effects
   ========================================================================== */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isPlayingMusic = false;
    this.musicTimer = null;
    this.isMuted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMusic() {
    this.init();
    if (this.isPlayingMusic) {
      this.stopMusic();
    } else {
      this.playRomanticMelody();
    }
    return this.isPlayingMusic;
  }

  /* ------------------------------------------------------------------------
     Synthesize Romantic Piano & Ambient Synth Melody
     ------------------------------------------------------------------------ */
  playRomanticMelody() {
    if (this.isPlayingMusic || this.isMuted) return;
    this.isPlayingMusic = true;

    // Soft romantic chord progression in D-Major / B-Minor (D - F#m - G - A)
    const chords = [
      [293.66, 369.99, 440.00, 587.33], // D Major
      [277.18, 369.99, 440.00, 554.37], // F#m / C#
      [196.00, 293.66, 392.00, 493.88], // G Major
      [220.00, 277.18, 329.63, 440.00]  // A Major
    ];

    let chordIdx = 0;

    const playChordSequence = () => {
      if (!this.isPlayingMusic) return;

      const chord = chords[chordIdx % chords.length];
      chord.forEach((freq, i) => {
        this.playPianoNote(freq, 2.8, 0.08, i * 0.15);
      });

      chordIdx++;
      this.musicTimer = setTimeout(playChordSequence, 3200);
    };

    playChordSequence();
  }

  stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  /* ------------------------------------------------------------------------
     Play Individual Soft Piano/Bell Note
     ------------------------------------------------------------------------ */
  playPianoNote(freq, duration = 2.0, volume = 0.1, delay = 0) {
    if (this.isMuted || !this.ctx) return;

    setTimeout(() => {
      if (!this.ctx || this.ctx.state === 'closed') return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    }, delay * 1000);
  }

  /* ------------------------------------------------------------------------
     Sound Effect 1: Wax Seal Crack / Break Sound
     ------------------------------------------------------------------------ */
  playSealBreak() {
    this.init();
    if (this.isMuted) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.3);

    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.3);

    // High sparkle shimmer
    this.playPianoNote(880, 1.2, 0.15, 0.1);
    this.playPianoNote(1174.66, 1.5, 0.15, 0.25);
  }

  /* ------------------------------------------------------------------------
     Sound Effect 2: Candle Blow Whoosh & Flame Extinguish
     ------------------------------------------------------------------------ */
  playCandleBlow() {
    this.init();
    if (this.isMuted) return;

    // White noise wind/whoosh simulation
    const bufferSize = this.ctx.sampleRate * 0.5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.5);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start();
    noise.stop(this.ctx.currentTime + 0.5);
  }

  /* ------------------------------------------------------------------------
     Sound Effect 3: Celebration Chime Fanfare
     ------------------------------------------------------------------------ */
  playCelebrationFanfare() {
    this.init();
    if (this.isMuted) return;

    const arpeggio = [523.25, 659.25, 783.99, 1046.50, 1318.51];
    arpeggio.forEach((freq, idx) => {
      this.playPianoNote(freq, 2.0, 0.12, idx * 0.12);
    });
  }

  /* ------------------------------------------------------------------------
     Sound Effect 4: Fireworks Launch & Burst Pop
     ------------------------------------------------------------------------ */
  playFireworkBurst() {
    this.init();
    if (this.isMuted) return;

    // Whistle launch
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.3);

    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.3);

    // Burst pop
    setTimeout(() => {
      this.playCelebrationFanfare();
    }, 280);
  }
}

export const soundEngine = new SoundEngine();
