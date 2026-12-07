/**
 * lib/raffleAudio.ts — Cinema-Grade Stage Sound Engine (Web Audio API)
 *
 * Zero external dependencies, zero broken URLs, instant stage playback:
 * 1. Coronation Suspense Bed (Miss Universe-style dramatic tension pad + heartbeat sub-bass + pulse)
 * 2. Accelerating Snare Drum Roll + Timpani Swell during the 3D spin
 * 3. Grand Winner Reveal Brass Fanfare + Cymbal Crash + Golden Shimmer Chimes
 * 4. Optional custom MP3/WAV track loader so stage operators can drop in any local track
 */

export class StageSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;

  // Continuous coronation suspense bed nodes
  private bedActive = false;
  private bedGain: GainNode | null = null;
  private bedOscs: OscillatorNode[] = [];
  private bedPulseTimer: number | null = null;

  // Drumroll timers
  private rollTimers: number[] = [];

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
    audio.volume = 0.75;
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

  public hasCustomTrack(): boolean {
    return Boolean(this.customAudio);
  }

  /**
   * Miss Universe-style dramatic coronation suspense underscore
   * (deep D-minor orchestral string pad + heartbeat timpani pulse)
   */
  public startSuspenseBed() {
    if (this.bedActive) return;
    this.bedActive = true;

    if (this.customAudio) {
      this.customAudio.currentTime = 0;
      this.customAudio.play().catch(() => {});
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const bedGain = ctx.createGain();
    bedGain.gain.setValueAtTime(0.001, now);
    bedGain.gain.exponentialRampToValueAtTime(0.22, now + 1.8);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, now);
    filter.Q.value = 2.2;

    filter.connect(bedGain);
    bedGain.connect(this.masterGain);
    this.bedGain = bedGain;

    // Rich cinematic D-minor9 suspense chord (D2, A2, D3, F3, A3, E4)
    const freqs = [73.42, 110.0, 146.83, 174.61, 220.0, 329.63];
    this.bedOscs = freqs.map((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx < 2 ? "triangle" : "sawtooth";
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * (3 + idx * 1.2), now);
      const subGain = ctx.createGain();
      subGain.gain.value = idx < 2 ? 0.28 : 0.09;
      osc.connect(subGain);
      subGain.connect(filter);
      osc.start(now);
      return osc;
    });

    // Slow dramatic heartbeat pulse every 1.2s (like pageant coronation tension)
    const triggerHeartbeat = () => {
      if (!this.bedActive || !this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      this.playTimpaniHit(t, 58, 0.24);
      this.playTimpaniHit(t + 0.24, 52, 0.14);
      // Gentle filter swell
      filter.frequency.cancelScheduledValues(t);
      filter.frequency.setValueAtTime(420, t);
      filter.frequency.linearRampToValueAtTime(680, t + 0.5);
      filter.frequency.linearRampToValueAtTime(420, t + 1.15);
    };

    triggerHeartbeat();
    this.bedPulseTimer = window.setInterval(triggerHeartbeat, 1250);
  }

  public stopSuspenseBed() {
    this.bedActive = false;
    if (this.customAudio) {
      this.customAudio.pause();
    }
    if (this.bedPulseTimer !== null) {
      window.clearInterval(this.bedPulseTimer);
      this.bedPulseTimer = null;
    }
    if (this.bedGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.bedGain.gain.cancelScheduledValues(now);
      this.bedGain.gain.setTargetAtTime(0.0001, now, 0.2);
    }
    const oscsToStop = this.bedOscs;
    this.bedOscs = [];
    window.setTimeout(() => {
      oscsToStop.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {}
      });
    }, 650);
  }

  /**
   * Plays a single crisp tick (used during dramatic deceleration)
   */
  public playTick(pitch = 880, volume = 0.16) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.55, now + 0.055);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  private playTimpaniHit(time: number, freq: number, volume: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * 1.4, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.14);
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.42);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.45);
  }

  private playSnareHit(time: number, volume: number, brightness = 1800) {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.09);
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
    filter.Q.value = 1.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.085);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
  }

  /**
   * Cinematic 7-second accelerating snare + timpani drum roll with rising tension riser,
   * ending in a breathless silence right before the winner reveal!
   */
  public playDrumRoll(durationMs = 7000) {
    this.stopDrumRoll();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const startTime = ctx.currentTime;
    const durationSec = durationMs / 1000;

    // Rising orchestral shimmer tension riser
    const riserOsc = ctx.createOscillator();
    const riserGain = ctx.createGain();
    const riserFilter = ctx.createBiquadFilter();
    riserOsc.type = "sawtooth";
    riserOsc.frequency.setValueAtTime(146.83, startTime); // D3
    riserOsc.frequency.exponentialRampToValueAtTime(440.0, startTime + durationSec - 0.35); // A4
    riserFilter.type = "lowpass";
    riserFilter.frequency.setValueAtTime(300, startTime);
    riserFilter.frequency.exponentialRampToValueAtTime(2400, startTime + durationSec - 0.35);
    riserGain.gain.setValueAtTime(0.005, startTime);
    riserGain.gain.exponentialRampToValueAtTime(0.16, startTime + durationSec - 0.4);
    riserGain.gain.linearRampToValueAtTime(0.0001, startTime + durationSec - 0.15);

    riserOsc.connect(riserFilter);
    riserFilter.connect(riserGain);
    riserGain.connect(this.masterGain);
    riserOsc.start(startTime);
    riserOsc.stop(startTime + durationSec);

    // Schedule accelerating snare + timpani hits (leaves final 400ms as breathless silence!)
    const rollEnd = durationSec - 0.42;
    let t = 0;
    let step = 0;
    while (t < rollEnd) {
      const progress = t / rollEnd; // 0 → 1
      const vol = 0.08 + progress * 0.34;
      const brightness = 1200 + progress * 2200;
      this.playSnareHit(startTime + t, vol, brightness);

      if (step % 4 === 0) {
        this.playTimpaniHit(startTime + t, 65 + progress * 25, 0.14 + progress * 0.22);
      }

      // Interval tightens from 140ms down to 36ms
      const interval = Math.max(0.036, 0.145 - progress * 0.11);
      t += interval;
      step++;
    }
  }

  public stopDrumRoll() {
    this.rollTimers.forEach((id) => window.clearTimeout(id));
    this.rollTimers = [];
  }

  /**
   * Grand coronation brass fanfare + cymbal crash + sparkling golden chimes
   */
  public playWinnerFanfare() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // 1. Cymbal crash burst
    const crashSize = Math.floor(ctx.sampleRate * 1.4);
    const crashBuf = ctx.createBuffer(1, crashSize, ctx.sampleRate);
    const cData = crashBuf.getChannelData(0);
    for (let i = 0; i < crashSize; i++) {
      cData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (crashSize * 0.32));
    }
    const crash = ctx.createBufferSource();
    crash.buffer = crashBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 3200;
    const cGain = ctx.createGain();
    cGain.gain.setValueAtTime(0.32, now);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);
    crash.connect(hp);
    hp.connect(cGain);
    cGain.connect(this.masterGain);
    crash.start(now);

    // 2. Deep timpani impact
    this.playTimpaniHit(now, 73.42, 0.55);

    // 3. Triumphant D-major fanfare brass melody + chord (D4 → F#4 → A4 → D5!)
    const fanfareNotes = [
      { freq: 293.66, start: 0.0, dur: 0.22, vol: 0.24 },
      { freq: 369.99, start: 0.16, dur: 0.22, vol: 0.24 },
      { freq: 440.0, start: 0.32, dur: 0.24, vol: 0.26 },
      { freq: 587.33, start: 0.5, dur: 1.5, vol: 0.3 },
    ];

    for (const n of fanfareNotes) {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc1.type = "sawtooth";
      osc2.type = "triangle";
      osc1.frequency.setValueAtTime(n.freq, now + n.start);
      osc2.frequency.setValueAtTime(n.freq * 1.003, now + n.start);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1600, now + n.start);
      filter.frequency.exponentialRampToValueAtTime(2800, now + n.start + 0.12);

      gain.gain.setValueAtTime(0.001, now + n.start);
      gain.gain.linearRampToValueAtTime(n.vol, now + n.start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc1.start(now + n.start);
      osc2.start(now + n.start);
      osc1.stop(now + n.start + n.dur + 0.05);
      osc2.stop(now + n.start + n.dur + 0.05);
    }

    // 4. Sparkling golden victory chimes
    const chimes = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0];
    chimes.forEach((f, idx) => {
      const t = now + 0.52 + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.9);
    });
  }

  public dispose() {
    this.stopSuspenseBed();
    this.stopDrumRoll();
    this.clearCustomTrack();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
