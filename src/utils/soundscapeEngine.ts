export type SoundId = 'brown' | 'rain' | 'wind' | 'harmonic';

interface ActiveChannel {
  gain: GainNode;
  stop: () => void;
}

class SoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private channels = new Map<SoundId, ActiveChannel>();

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.7;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, type: 'white' | 'brown'): AudioBuffer {
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);

    if (type === 'white') {
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 3.2;
    }
    return buffer;
  }

  startSound(id: SoundId, volume: number): void {
    if (this.channels.has(id)) {
      this.setVolume(id, volume);
      return;
    }

    const ctx = this.ensureContext();
    if (!this.masterGain) return;

    const channelGain = ctx.createGain();
    channelGain.gain.setValueAtTime(0.001, ctx.currentTime);
    channelGain.gain.linearRampToValueAtTime(Math.max(0.001, volume * 0.45), ctx.currentTime + 0.35);
    channelGain.connect(this.masterGain);

    if (id === 'brown') {
      const source = ctx.createBufferSource();
      source.buffer = this.createNoiseBuffer(ctx, 'brown');
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;

      source.connect(filter);
      filter.connect(channelGain);
      source.start();

      this.channels.set(id, {
        gain: channelGain,
        stop: () => {
          try {
            source.stop();
            source.disconnect();
            filter.disconnect();
          } catch {
            // ignore already stopped
          }
        },
      });
    } else if (id === 'rain') {
      const source = ctx.createBufferSource();
      source.buffer = this.createNoiseBuffer(ctx, 'white');
      source.loop = true;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.value = 1100;
      bandpass.Q.value = 0.55;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 2600;

      source.connect(bandpass);
      bandpass.connect(lowpass);
      lowpass.connect(channelGain);
      source.start();

      this.channels.set(id, {
        gain: channelGain,
        stop: () => {
          try {
            source.stop();
            source.disconnect();
            bandpass.disconnect();
            lowpass.disconnect();
          } catch {
            // ignore
          }
        },
      });
    } else if (id === 'wind') {
      const source = ctx.createBufferSource();
      source.buffer = this.createNoiseBuffer(ctx, 'brown');
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 460;
      filter.Q.value = 1.8;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.12;

      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 220;

      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      source.connect(filter);
      filter.connect(channelGain);

      source.start();
      lfo.start();

      this.channels.set(id, {
        gain: channelGain,
        stop: () => {
          try {
            source.stop();
            lfo.stop();
            source.disconnect();
            lfo.disconnect();
            lfoGain.disconnect();
            filter.disconnect();
          } catch {
            // ignore
          }
        },
      });
    } else if (id === 'harmonic') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();

      osc1.type = 'sine';
      osc1.frequency.value = 216;
      osc2.type = 'sine';
      osc2.frequency.value = 324;
      osc3.type = 'sine';
      osc3.frequency.value = 432;

      const subGain1 = ctx.createGain();
      const subGain2 = ctx.createGain();
      const subGain3 = ctx.createGain();
      subGain1.gain.value = 0.28;
      subGain2.gain.value = 0.14;
      subGain3.gain.value = 0.1;

      osc1.connect(subGain1);
      osc2.connect(subGain2);
      osc3.connect(subGain3);

      subGain1.connect(channelGain);
      subGain2.connect(channelGain);
      subGain3.connect(channelGain);

      osc1.start();
      osc2.start();
      osc3.start();

      this.channels.set(id, {
        gain: channelGain,
        stop: () => {
          try {
            osc1.stop();
            osc2.stop();
            osc3.stop();
            osc1.disconnect();
            osc2.disconnect();
            osc3.disconnect();
          } catch {
            // ignore
          }
        },
      });
    }
  }

  setVolume(id: SoundId, volume: number): void {
    const channel = this.channels.get(id);
    if (!channel || !this.ctx) return;
    channel.gain.gain.setTargetAtTime(Math.max(0.001, volume * 0.45), this.ctx.currentTime, 0.08);
  }

  stopSound(id: SoundId): void {
    const channel = this.channels.get(id);
    if (!channel || !this.ctx) return;
    const now = this.ctx.currentTime;
    channel.gain.gain.setTargetAtTime(0.0001, now, 0.08);
    window.setTimeout(() => {
      channel.stop();
      channel.gain.disconnect();
    }, 180);
    this.channels.delete(id);
  }

  stopAll(): void {
    Array.from(this.channels.keys()).forEach((id) => this.stopSound(id));
  }
}

export const soundscapeEngine = new SoundscapeEngine();
