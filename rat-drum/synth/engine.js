/*
  Rat drum synth
  Makes the same sounds as the files in samples
*/

const SAMPLE_RATE = 48000;
const TWO_PI = 2 * Math.PI;

// Mersenne Twister, gives the same numbers as Python's random module
class PythonRandom {
  constructor(seed) {
    this.state = new Uint32Array(624);
    this.index = 624;
    this.seed(seed);
  }

  seed(seed) {
    const state = this.state;
    state[0] = 19650218;
    for (let i = 1; i < 624; i++) {
      const previous = state[i - 1] ^ (state[i - 1] >>> 30);
      state[i] = Math.imul(previous, 1812433253) + i;
    }

    let i = 1;
    for (let k = 0; k < 624; k++) {
      const previous = state[i - 1] ^ (state[i - 1] >>> 30);
      state[i] = (state[i] ^ Math.imul(previous, 1664525)) + seed;
      i++;
      if (i === 624) {
        state[0] = state[623];
        i = 1;
      }
    }
    for (let k = 0; k < 623; k++) {
      const previous = state[i - 1] ^ (state[i - 1] >>> 30);
      state[i] = (state[i] ^ Math.imul(previous, 1566083941)) - i;
      i++;
      if (i === 624) {
        state[0] = state[623];
        i = 1;
      }
    }
    state[0] = 0x80000000;
  }

  refill() {
    const state = this.state;
    for (let i = 0; i < 624; i++) {
      const y = (state[i] & 0x80000000) | (state[(i + 1) % 624] & 0x7fffffff);
      let next = state[(i + 397) % 624] ^ (y >>> 1);
      if (y % 2 !== 0) {
        next ^= 0x9908b0df;
      }
      state[i] = next;
    }
    this.index = 0;
  }

  nextInt() {
    if (this.index >= 624) {
      this.refill();
    }
    let y = this.state[this.index];
    this.index++;
    y ^= y >>> 11;
    y ^= (y << 7) & 0x9d2c5680;
    y ^= (y << 15) & 0xefc60000;
    y ^= y >>> 18;
    return y >>> 0;
  }

  next() {
    const a = this.nextInt() >>> 5;
    const b = this.nextInt() >>> 6;
    return (a * 67108864 + b) / 9007199254740992;
  }
}

class RatEngine {
  constructor() {
    this.rate = SAMPLE_RATE;
    this.lengths = { bd: 13440, sd: 10560, hh: 3120, oh: 11040, tick: 5280 };
    this.voices = Object.keys(this.lengths);
    this.noise = {};
    this.createNoise();
  }

  createNoise() {
    const random = new PythonRandom(74);
    // the samples were made after 60 other random numbers
    for (let i = 0; i < 60; i++) {
      random.next();
    }
    for (const voice of this.voices) {
      const buffer = new Float64Array(this.lengths[voice]);
      for (let i = 0; i < buffer.length; i++) {
        buffer[i] = 2 * random.next() - 1;
      }
      this.noise[voice] = buffer;
    }
  }

  getParam(options, name, defaultValue) {
    const value = Number(options[name]);
    if (!Number.isFinite(value)) {
      return defaultValue;
    }
    return Math.max(0, Math.min(1, value));
  }

  kick(time, decay, noise, pitch, edge) {
    const phase = TWO_PI * pitch * (51 * time + 2.9 * (1 - Math.exp(-53 * time)));
    const tone = Math.sin(phase) * Math.exp(-15 * decay);
    const click = edge * noise * 0.4 * Math.exp(-700 * decay);
    return tone + click;
  }

  snare(time, decay, noise, low, body, pitch, edge) {
    const phase = TWO_PI * pitch * (185 * time + 0.5 * (1 - Math.exp(-60 * time)));
    const rattle = (low - body) * Math.exp(-18 * decay);
    const snap = 0.2 * noise * Math.exp(-42 * decay);
    const tone = 0.52 * Math.sin(phase) * Math.exp(-32 * decay);
    return edge * (rattle + snap) + tone;
  }

  hat(time, decay, noise, low, pitch, edge, speed) {
    const ring = Math.sin(39377 * time * pitch) * Math.sin(24321 * time * pitch);
    return (noise - low + edge * 0.09 * ring) * Math.exp(-decay * speed);
  }

  tick(time, decay, body, pitch, edge) {
    const tone = edge * 0.28 * Math.sin(1784 * time * pitch);
    return (body + tone) * Math.exp(-50 * decay);
  }

  createVariation(amount, seed) {
    if (amount === 0) {
      return null;
    }
    if (seed === undefined || seed === null) {
      seed = Math.floor(Math.random() * 4294967296);
    }
    return new PythonRandom(seed);
  }

  getSample(voice, { time, decay, noise, low, body, pitch, edge }) {
    switch (voice) {
      case 'bd':
        return this.kick(time, decay, noise, pitch, edge);
      case 'sd':
        return this.snare(time, decay, noise, low, body, pitch, edge);
      case 'hh':
        return this.hat(time, decay, noise, low, pitch, edge, 80);
      case 'oh':
        return this.hat(time, decay, noise, low, pitch, edge, 22);
      case 'tick':
        return this.tick(time, decay, body, pitch, edge);
    }
  }

  render(voice, options = {}) {
    const source = this.noise[voice];
    if (!source) {
      throw new Error('Unknown voice: ' + voice);
    }

    const material = this.getParam(options, 'material', 0.5);
    const tension = this.getParam(options, 'tension', 0.5);
    const decayAmount = this.getParam(options, 'decay', 0.5);
    const variation = this.getParam(options, 'variation', 0);

    const edge = Math.pow(2, 3 * (material - 0.5));
    const pitch = Math.pow(2, 2 * tension - 1);
    const stretch = Math.pow(2, 3 * (decayAmount - 0.5));
    const random = this.createVariation(variation, options.seed);

    const filter = Math.min(0.96, (0.6 * Math.sqrt(pitch)) / Math.sqrt(edge));
    const output = new Float32Array(Math.round(source.length * stretch));
    let low = 0;
    let body = 0;
    let peak = 1;

    for (let i = 0; i < output.length; i++) {
      let noise = source[i % source.length];
      if (random) {
        noise += variation * (2 * random.next() - 1 - noise);
      }
      low += filter * (noise - low);
      body += 0.14 * (low - body);

      const time = i / SAMPLE_RATE;
      const decay = time / stretch;
      const value = this.getSample(voice, { time, decay, noise, low, body, pitch, edge });
      output[i] = Math.trunc(value * 19000);
      peak = Math.max(peak, Math.abs(output[i]));
    }

    return this.normalize(output, peak);
  }

  normalize(output, peak) {
    const gain = (0.9 * 32767) / peak;
    for (let i = 0; i < output.length; i++) {
      output[i] = Math.floor(output[i] * gain) / 32768;
    }
    return output;
  }
}

function ratEngine() {
  return new RatEngine();
}
