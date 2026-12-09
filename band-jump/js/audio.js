/**
 * 轻量零延迟 Web Audio API 合成音效引擎
 * 兼容 iOS Safari / Android Chrome / 桌面浏览器，首次交互自动解锁音频上下文
 */
export class SoundEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  unlock() {
    if (!this.enabled) return;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // 忽略受限环境异常
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.unlock();
      this.play('select');
    }
    return this.enabled;
  }

  _tone(freqStart, freqEnd, duration, type = 'sine', gainPeak = 0.16, delay = 0) {
    if (!this.enabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.015, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // 隔离偶发音频调度错误
    }
  }

  play(kind, combo = 1) {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    switch (kind) {
      case 'select':
        this._tone(540, 760, 0.09, 'sine', 0.13);
        break;
      case 'jump':
        this._tone(300, 680, 0.16, 'triangle', 0.15);
        break;
      case 'land':
        this._tone(523.25, 480, 0.11, 'sine', 0.16);
        this._tone(1046.5, 960, 0.08, 'sine', 0.06);
        break;
      case 'perfect': {
        // 随连跳次数逐步升调，听感清脆上头
        const step = Math.min(combo - 1, 6);
        const mult = Math.pow(1.06, step);
        this._tone(783.99 * mult, 783.99 * mult, 0.11, 'sine', 0.14, 0);
        this._tone(1046.5 * mult, 1046.5 * mult, 0.24, 'triangle', 0.15, 0.055);
        this._tone(1567.98 * mult, 1567.98 * mult, 0.22, 'sine', 0.08, 0.08);
        break;
      }
      case 'item':
        this._tone(587.33, 659.25, 0.09, 'triangle', 0.14, 0);
        this._tone(880, 987.77, 0.12, 'triangle', 0.15, 0.065);
        this._tone(1318.5, 1318.5, 0.22, 'sine', 0.12, 0.13);
        break;
      case 'shield':
        this._tone(360, 720, 0.18, 'triangle', 0.18, 0);
        this._tone(720, 1080, 0.2, 'sine', 0.14, 0.1);
        break;
      case 'win':
        this._tone(523.25, 523.25, 0.14, 'triangle', 0.15, 0);
        this._tone(659.25, 659.25, 0.14, 'triangle', 0.15, 0.09);
        this._tone(783.99, 783.99, 0.16, 'triangle', 0.16, 0.18);
        this._tone(1046.5, 1046.5, 0.42, 'sine', 0.18, 0.27);
        break;
      case 'fall':
        this._tone(420, 150, 0.34, 'sine', 0.16, 0);
        break;
      default:
        break;
    }
  }
}
