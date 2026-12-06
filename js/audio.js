// Mobile-friendly Web Audio engine backed by preloaded ArrayBuffers (zero-latency polyphony)
export class SoundEngine {
  constructor() {
    this.rawBuffers = new Map();
    this.decodedBuffers = new Map();
    this.decodingPromises = new Map();
    this.lastPlayedAt = new Map();
    this.audioCtx = null;
    this.muted = false;
    this.unlocked = false;
  }

  registerRawBuffer(key, arrayBuffer) {
    if (arrayBuffer && arrayBuffer.byteLength > 0) {
      this.rawBuffers.set(key, arrayBuffer);
    }
  }

  ensureContext() {
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        try {
          this.audioCtx = new Ctx();
        } catch {
          this.audioCtx = null;
        }
      }
    }
    return this.audioCtx;
  }

  unlock() {
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!this.unlocked) {
      this.unlocked = true;
      // Trigger silent buffer & kick off background decode of all preloaded audio bytes
      try {
        const silent = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silent;
        src.connect(ctx.destination);
        src.start(0);
      } catch {
        // Ignore Safari gesture restrictions
      }
      for (const key of this.rawBuffers.keys()) {
        this.decodeKey(key);
      }
    }
  }

  decodeKey(key) {
    if (this.decodedBuffers.has(key)) {
      return Promise.resolve(this.decodedBuffers.get(key));
    }
    if (this.decodingPromises.has(key)) {
      return this.decodingPromises.get(key);
    }
    const ctx = this.ensureContext();
    const raw = this.rawBuffers.get(key);
    if (!ctx || !raw) {
      return Promise.resolve(null);
    }
    const copy = raw.slice(0);
    const p = ctx
      .decodeAudioData(copy)
      .then((buf) => {
        this.decodedBuffers.set(key, buf);
        this.decodingPromises.delete(key);
        return buf;
      })
      .catch(() => {
        this.decodingPromises.delete(key);
        return null;
      });
    this.decodingPromises.set(key, p);
    return p;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  play(key, volume = 0.75, cooldownMs = 55) {
    if (this.muted) {
      return;
    }
    const now = performance.now();
    const prev = this.lastPlayedAt.get(key) ?? -Infinity;
    if (now - prev < cooldownMs) {
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const buffer = this.decodedBuffers.get(key);
    if (!buffer) {
      this.decodeKey(key);
      return;
    }
    this.lastPlayedAt.set(key, now);
    try {
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      src.buffer = buffer;
      gain.gain.value = Math.max(0, Math.min(1, volume));
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(0);
    } catch {
      // Isolate rare WebAudio playback hiccups
    }
  }
}
