type Cue = "hop" | "hit" | "milestone" | "ui" | "start";

export class GameSound {
  private ctx: AudioContext | null = null;
  enabled = true;

  private ensure(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!this.ctx) this.ctx = new Ctor();
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  private tone(freq: number, start: number, dur: number, gain: number, type: OscillatorType, slideTo?: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gain, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  play(cue: Cue) {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;

    if (cue === "hop") this.tone(520, t, 0.1, 0.12, "sine", 760);
    if (cue === "ui") this.tone(340, t, 0.07, 0.09, "triangle", 420);
    if (cue === "milestone") {
      this.tone(784, t, 0.12, 0.11, "sine");
      this.tone(1046, t + 0.09, 0.16, 0.11, "sine");
    }
    if (cue === "start") {
      [523, 659, 784].forEach((f, i) => this.tone(f, t + i * 0.08, 0.16, 0.11, "sine"));
    }
    if (cue === "hit") {
      this.tone(220, t, 0.28, 0.16, "sawtooth", 70);
      this.tone(110, t + 0.04, 0.34, 0.12, "square", 45);
    }
  }

  dispose() {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}