import assert from 'node:assert/strict';
import test from 'node:test';

test('active sounds update volume without duplicating playback and stopAll cleans up every channel', async () => {
  const contexts = [];
  const timers = [];

  const createParam = () => ({
    value: 0,
    events: [],
    setValueAtTime(value, time) {
      this.events.push({ type: 'set', value, time });
    },
    linearRampToValueAtTime(value, time) {
      this.events.push({ type: 'ramp', value, time });
    },
    setTargetAtTime(value, time, constant) {
      this.events.push({ type: 'target', value, time, constant });
    },
  });

  const createNode = () => ({
    disconnected: 0,
    connect() {},
    disconnect() {
      this.disconnected += 1;
    },
  });

  class FakeAudioContext {
    constructor() {
      this.state = 'running';
      this.sampleRate = 10;
      this.currentTime = 5;
      this.destination = {};
      this.gains = [];
      this.oscillators = [];
      this.sources = [];
      contexts.push(this);
    }

    createGain() {
      const node = { ...createNode(), gain: createParam() };
      this.gains.push(node);
      return node;
    }

    createOscillator() {
      const node = {
        ...createNode(),
        frequency: createParam(),
        startCount: 0,
        stopCount: 0,
        start() {
          this.startCount += 1;
        },
        stop() {
          this.stopCount += 1;
        },
      };
      this.oscillators.push(node);
      return node;
    }

    createBufferSource() {
      const node = {
        ...createNode(),
        startCount: 0,
        stopCount: 0,
        start() {
          this.startCount += 1;
        },
        stop() {
          this.stopCount += 1;
        },
      };
      this.sources.push(node);
      return node;
    }

    createBiquadFilter() {
      return { ...createNode(), frequency: createParam(), Q: createParam() };
    }

    createBuffer(_channels, length) {
      return { getChannelData: () => new Float32Array(length) };
    }
  }

  const previousWindow = globalThis.window;
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      AudioContext: FakeAudioContext,
      setTimeout(callback, delay) {
        timers.push({ callback, delay });
        return timers.length;
      },
    },
  });

  try {
    const { soundscapeEngine } = await import('../src/utils/soundscapeEngine.ts');

    soundscapeEngine.startSound('harmonic', 0.5);
    soundscapeEngine.startSound('harmonic', 0.8);

    assert.equal(contexts.length, 1);
    assert.equal(contexts[0].oscillators.length, 3);
    assert.ok(
      contexts[0].gains[1].gain.events.some(
        ({ type, value }) => type === 'target' && value === 0.8 * 0.45
      )
    );

    soundscapeEngine.startSound('wind', 0.4);
    soundscapeEngine.stopAll();

    assert.equal(timers.length, 2);
    assert.deepEqual(timers.map(({ delay }) => delay), [180, 180]);
    assert.ok(contexts[0].oscillators.every(({ stopCount }) => stopCount === 0));
    assert.ok(contexts[0].sources.every(({ stopCount }) => stopCount === 0));

    timers.forEach(({ callback }) => callback());

    assert.ok(contexts[0].oscillators.every(({ stopCount }) => stopCount === 1));
    assert.ok(contexts[0].sources.every(({ stopCount }) => stopCount === 1));
  } finally {
    if (previousWindow === undefined) {
      delete globalThis.window;
    } else {
      Object.defineProperty(globalThis, 'window', {
        configurable: true,
        value: previousWindow,
      });
    }
  }
});
