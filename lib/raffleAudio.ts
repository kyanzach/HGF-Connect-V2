/**
 * lib/raffleAudio.ts — Joyful Christmas & Stage Celebration Sound Engine (Web Audio API)
 *
 * 1. Joyful Christmas Background Music (bright major-key celesta bells + warm festive pads + sleigh-bell jingles)
 * 2. Exciting Game-Show Snare + Sleigh-Bell Drum Roll build-up
 * 3. Triumphant, Happy Winner Reveal Fanfare (bright brass chord + sparkling harp/bell arpeggio + festive cheer shimmer)
 * 4. Optional custom MP3/WAV track loader so stage operators can drop in any local Christmas track
 */

export class StageSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;

  // Joyful Christmas music loop state
  private musicActive = false;
  private musicTimer: number | null = null;
  private musicStep = 0;

  // Optional custom HTMLAudioElement (if operator uploads a local MP3)
  private customAudio: HTMLAudioElement | null = null;
  private customAudioUrl: string | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.04);
    }
    if (this.customAudio) {
      this.customAudio.muted = muted;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public loadCustomTrack(file: File): string {
    if (this.customAudio) {
      this.customAudio.pause();
    }
    if (this.customAudioUrl) {
      URL.revokeObjectURL(this.customAudioUrl);
    }
    const url = URL.createObjectURL(file);
    this.customAudioUrl = url;
    const audio = new Audio(url);
    audio.loop = true;
    audio.volume = 0.72;
    audio.muted = this.muted;
    this.customAudio = audio;
    return file.name;
  }

  public clearCustomTrack() {
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }
    if (this.customAudioUrl) {
      URL.revokeObjectURL(this.customAudioUrl);
      this.customAudioUrl = null;
    }
  }

  /**
   * Bright bell/celesta note for joyful Christmas melody
   */
  private playChristmasBell(time: number, freq: number, dur = 0.45, vol = 0.14) {
    if (!this.ctx || !this.masterGain) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = "sine";
    osc2.type = "triangle";
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 2, time); // bright octave sparkle

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.value = 0.22;

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc1.connect(gain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + dur + 0.04);
    osc2.stop(time + dur + 0.04);
  }

  /**
   * Warm major-key acoustic bass/pad pulse
   */
  private playWarmChordNote(time: number, freq: number, dur = 0.7, vol = 0.07) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);
    filter.type = "lowpass";
    filter.frequency.value = 900;

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + dur + 0.05);
  }

  /**
   * Crisp festive sleigh-bell jingle shake
   */
  private playSleighBell(time: number, vol = 0.06) {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.07);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 7200;
    bp.Q.value = 3.5;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + 0.068);

    noise.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
  }

  /**
   * Happy, upbeat Christmas background music loop (Jingle Bells / festive major melody in C Major)
   */
  public startChristmasMusic(resumeFromPause = false) {
    if (this.musicActive) return;
    this.musicActive = true;

    if (this.customAudio) {
      if (!resumeFromPause) {
        this.customAudio.currentTime = 0;
      }
      this.customAudio.play().catch(() => {});
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    // Classic joyful Jingle Bells motif in C major (frequencies in Hz, 0 = rest)
    const E5 = 659.25, G5 = 783.99, C5 = 523.25, D5 = 587.33, F5 = 698.46;
    const C3 = 130.81, F3 = 174.61, G3 = 196.0, E3 = 164.81, A3 = 220.0;

    const melody: Array<{ n: number; bass?: number; chord?: number[] }> = [
      { n: E5, bass: C3, chord: [261.63, 329.63, 392.0] },
      { n: E5 },
      { n: E5, bass: G3 },
      { n: 0 },
      { n: E5, bass: C3, chord: [261.63, 329.63, 392.0] },
      { n: E5 },
      { n: E5, bass: G3 },
      { n: 0 },
      { n: E5, bass: C3, chord: [261.63, 329.63, 392.0] },
      { n: G5 },
      { n: C5, bass: E3 },
      { n: D5 },
      { n: E5, bass: C3, chord: [261.63, 329.63, 392.0] },
      { n: 0 },
      { n: 0, bass: G3 },
      { n: 0 },
      { n: F5, bass: F3, chord: [261.63, 349.23, 440.0] },
      { n: F5 },
      { n: F5, bass: A3 },
      { n: F5 },
      { n: F5, bass: C3, chord: [261.63, 329.63, 392.0] },
      { n: E5 },
      { n: E5, bass: G3 },
      { n: E5 },
      { n: E5, bass: G3, chord: [246.94, 293.66, 392.0] },
      { n: D5 },
      { n: D5, bass: G3 },
      { n: E5 },
      { n: D5, bass: G3, chord: [246.94, 293.66, 392.0] },
      { n: 0 },
      { n: G5, bass: G3 },
      { n: 0 },
    ];

    if (!resumeFromPause) {
      this.musicStep = 0;
    }
    const stepMs = 265; // Cheerful upbeat tempo (~113 BPM)

    const tick = () => {
      if (!this.musicActive || !this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const ev = melody[this.musicStep % melody.length];

      if (ev.n > 0) {
        this.playChristmasBell(now, ev.n, 0.42, 0.13);
      }
      if (ev.bass) {
        this.playWarmChordNote(now, ev.bass, 0.52, 0.09);
      }
      if (ev.chord) {
        ev.chord.forEach((f) => this.playWarmChordNote(now, f, 0.85, 0.045));
      }
      // Festive sleigh bells on every beat!
      if (this.musicStep % 2 === 0) {
        this.playSleighBell(now, 0.055);
      }

      this.musicStep++;
    };

    tick();
    this.musicTimer = window.setInterval(tick, stepMs);
  }

  public pauseChristmasMusic() {
    this.musicActive = false;
    if (this.customAudio) {
      this.customAudio.pause();
    }
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public resumeChristmasMusic() {
    this.startChristmasMusic(true);
  }

  public stopChristmasMusic() {
    this.pauseChristmasMusic();
    this.musicStep = 0;
    if (this.customAudio) {
      this.customAudio.currentTime = 0;
    }
  }

  /**
   * Bright game-show tick during dramatic deceleration
   */
  public playTick(pitch = 980, volume = 0.16) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.65, now + 0.055);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  private playSnareHit(time: number, volume: number, brightness = 2200) {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.08);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(brightness, time);
    filter.Q.value = 1.4;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.075);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
  }

  /**
   * Exciting, upbeat Christmas game-show snare + sleigh-bell drum roll with bright ascending chime build!
   */
  public playDrumRoll(durationMs = 6800) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const startTime = ctx.currentTime;
    const durationSec = durationMs / 1000;
    const rollEnd = durationSec - 0.35;

    // Bright ascending major scale glockenspiel tension climb (C5 → C6!)
    const climbNotes = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
    climbNotes.forEach((freq, i) => {
      const t = startTime + (i / climbNotes.length) * (rollEnd - 0.4);
      this.playChristmasBell(t, freq, 0.35, 0.08 + i * 0.012);
    });

    // Accelerating crisp snare + festive sleigh bells
    let t = 0;
    let step = 0;
    while (t < rollEnd) {
      const progress = t / rollEnd;
      const vol = 0.08 + progress * 0.3;
      this.playSnareHit(startTime + t, vol, 1600 + progress * 2400);

      if (step % 3 === 0) {
        this.playSleighBell(startTime + t, 0.05 + progress * 0.08);
      }

      const interval = Math.max(0.036, 0.135 - progress * 0.1);
      t += interval;
      step++;
    }
  }

  /**
   * Joyful, super-exciting Christmas Celebration Winner Fanfare!
   * (Ta-da! Bright C-Major triumphant trumpet fanfare + cascading golden bells + festive applause shimmer!)
   */
  public playWinnerFanfare() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // 1. Bright celebratory cymbal & confetti pop shimmer
    const crashSize = Math.floor(ctx.sampleRate * 1.5);
    const crashBuf = ctx.createBuffer(1, crashSize, ctx.sampleRate);
    const cData = crashBuf.getChannelData(0);
    for (let i = 0; i < crashSize; i++) {
      cData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (crashSize * 0.35));
    }
    const crash = ctx.createBufferSource();
    crash.buffer = crashBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 3400;
    const cGain = ctx.createGain();
    cGain.gain.setValueAtTime(0.28, now);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
    crash.connect(hp);
    hp.connect(cGain);
    cGain.connect(this.masterGain);
    crash.start(now);

    // 2. Joyful Major Game-Show Victory Brass Fanfare (C5 - E5 - G5 - C6!! + full triumphant C-major chord!)
    const melody = [
      { freq: 523.25, start: 0.0, dur: 0.16, vol: 0.24 },   // C5
      { freq: 659.25, start: 0.13, dur: 0.16, vol: 0.24 },  // E5
      { freq: 783.99, start: 0.26, dur: 0.18, vol: 0.26 },  // G5
      { freq: 1046.5, start: 0.42, dur: 1.45, vol: 0.3 },   // C6!!
    ];

    for (const n of melody) {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = "triangle";
      osc2.type = "sawtooth";
      osc1.frequency.setValueAtTime(n.freq, now + n.start);
      osc2.frequency.setValueAtTime(n.freq * 1.002, now + n.start);

      const sawGain = ctx.createGain();
      sawGain.gain.value = 0.35;

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2600, now + n.start);
      filter.frequency.exponentialRampToValueAtTime(4200, now + n.start + 0.1);

      gain.gain.setValueAtTime(0.001, now + n.start);
      gain.gain.linearRampToValueAtTime(n.vol, now + n.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);

      osc1.connect(filter);
      osc2.connect(sawGain);
      sawGain.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc1.start(now + n.start);
      osc2.start(now + n.start);
      osc1.stop(now + n.start + n.dur + 0.05);
      osc2.stop(now + n.start + n.dur + 0.05);
    }

    // 3. Full warm triumphant chord underneath the big C6 hit
    [261.63, 329.63, 392.0, 523.25].forEach((f) => {
      this.playWarmChordNote(now + 0.42, f, 1.5, 0.12);
    });

    // 4. Sparkling cascading Christmas celebration chimes & sleigh bells!
    const chimes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0];
    chimes.forEach((f, idx) => {
      const t = now + 0.46 + idx * 0.07;
      this.playChristmasBell(t, f, 0.75, 0.14);
      if (idx % 2 === 0) this.playSleighBell(t, 0.08);
    });
  }

  public dispose() {
    this.stopChristmasMusic();
    this.clearCustomTrack();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
