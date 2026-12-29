(() => {
  'use strict';

  // Two fully connected tanh layers and one Bernoulli output. Each parameter
  // row owns its gradient and both moments, reused across training steps.
  class Parameters {
    constructor(size) {
      this.values = new Float64Array(size);
      this.grad = new Float64Array(size);
      this.m = new Float64Array(size);
      this.v = new Float64Array(size);
    }

    update(batchSize, stepSize, varianceCorrection) {
      const { values, grad, m, v } = this;
      for (let i = 0; i < values.length; i++) {
        const g = grad[i] / batchSize;
        m[i] = 0.9 * m[i] + 0.1 * g;
        v[i] = 0.999 * v[i] + 0.001 * g * g;
        values[i] -= stepSize * m[i] / (Math.sqrt(v[i] / varianceCorrection) + 1e-8);
        grad[i] = 0;
      }
    }
  }

  window.TinyNet = class TinyNet {
    constructor(widths = [5, 4], seed = 42) {
      if (widths.length !== 2 || widths.some(n => !Number.isInteger(n) || n < 1 || n > 8)) {
        throw new RangeError('Choose two hidden layers with 1–8 neurons each.');
      }
      this.widths = [...widths];
      this.epoch = 0;
      this._params = [];
      const random = () => {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        return seed / 2147483648 - 1;
      };
      const makeRow = (n, scale) => {
        const row = new Parameters(n);
        this._params.push(row);
        for (let i = 0; i < n; i++) row.values[i] = random() * scale;
        return row;
      };
      const dims = [2, ...widths, 1];
      this._a = dims.map(n => new Float64Array(n));
      this._delta = dims.map(n => new Float64Array(n));
      this._w = dims.slice(1).map((n, i) =>
        Array.from({length: n}, () => makeRow(dims[i], Math.sqrt(6 / (dims[i] + n)))));
      this._b = dims.slice(1).map(n => makeRow(n, 0.3));
      this.weights = this._w.map(layer => layer.map(row => row.values));
      this.biases = this._b.map(row => row.values);
    }

    // Allocation-free path for painting a dense probability surface.
    predict(x, y) {
      const a = this._a, w = this.weights, b = this.biases;
      a[0][0] = x;
      a[0][1] = y;
      for (let j = 0; j < a[1].length; j++) {
        const row = w[0][j];
        a[1][j] = Math.tanh(b[0][j] + x * row[0] + y * row[1]);
      }
      let z = b[2][0];
      for (let j = 0; j < a[2].length; j++) {
        const row = w[1][j];
        let sum = b[1][j];
        for (let k = 0; k < row.length; k++) sum += a[1][k] * row[k];
        a[2][j] = Math.tanh(sum);
        z += a[2][j] * w[2][0][j];
      }
      this._logit = z;
      a[3][0] = 1 / (1 + Math.exp(-z));
      return a[3][0];
    }

    // An ablation is a separate inference snapshot. With all incoming
    // weights and the bias zeroed, the selected tanh unit always outputs 0.
    without(layer, unit) {
      const view = new TinyNet(this.widths);
      view._params.forEach((row, i) => row.values.set(this._params[i].values));
      view.weights[layer][unit].fill(0);
      view.biases[layer][unit] = 0;
      view.weights[layer + 1].forEach(row => { row[unit] = 0; });
      view.epoch = this.epoch;
      return view;
    }

    activations(x, y, copy = true) {
      this.predict(x, y);
      return copy ? this._a.map(layer => Array.from(layer)) : this._a;
    }

    measure(points) {
      if (!points.length) return { loss: 0, accuracy: 0 };
      let loss = 0, correct = 0;
      for (const {x, y, label} of points) {
        const p = this.predict(x, y);
        const z = this._logit;
        // Binary cross entropy in logit space stays finite at saturation.
        loss += Math.max(0, z) - label * z + Math.log1p(Math.exp(-Math.abs(z)));
        if ((p >= 0.5 ? 1 : 0) === label) correct++;
      }
      return { loss: loss / points.length, accuracy: correct / points.length };
    }

    train(points, steps = 1) {
      if (!points.length) return this;
      const a = this._a, d = this._delta;
      for (let step = 0; step < steps; step++) {
        for (const {x, y, label} of points) {
          d[3][0] = this.predict(x, y) - label;
          for (let l = 2; l >= 0; l--) {
            if (l) d[l].fill(0);
            for (let j = 0; j < d[l + 1].length; j++) {
              const delta = d[l + 1][j];
              const row = this._w[l][j];
              this._b[l].grad[j] += delta;
              for (let k = 0; k < a[l].length; k++) {
                row.grad[k] += delta * a[l][k];
                if (l) d[l][k] += delta * row.values[k];
              }
            }
            if (l) {
              for (let k = 0; k < a[l].length; k++) d[l][k] *= 1 - a[l][k] * a[l][k];
            }
          }
        }
        this.epoch++;
        const stepSize = 0.05 / (1 - 0.9 ** this.epoch);
        const correction = 1 - 0.999 ** this.epoch;
        for (const row of this._params) row.update(points.length, stepSize, correction);
      }
      return this;
    }
  };
})();
