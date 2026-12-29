(() => {
  'use strict';

  const colors = ['#2649ed', '#ed6425'];
  const surfaces = new WeakMap();

  // The same seed gives each architecture exactly the same training examples.
  function dataset(id, seed = 42) {
    const points = [];
    const jitter = scale => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return (seed / 2147483648 - 1) * scale;
    };
    const add = (x, y, label) => points.push({ x, y, label });
    for (let i = 0; i < 48; i++) {
      for (let label = 0; label < 2; label++) {
        const sign = label ? -1 : 1;
        if (id === 'rings') {
          const theta = label ? (i + jitter(0.14)) * Math.PI / 24 : i * 2.39996;
          const r = label ? 0.78 + jitter(0.124) : 0.44 * Math.sqrt((i + 0.5) / 48) + jitter(0.012);
          add(r * Math.cos(theta), r * Math.sin(theta), label);
        } else if (id === 'xor') {
          const side = i < 24 ? 1 : -1;
          const x = 0.13 + (i % 24 % 5) * 0.18 + jitter(0.055);
          const y = 0.13 + Math.floor(i % 24 / 5) * 0.18 + jitter(0.055);
          add(x * side, y * side * sign, label);
        } else if (id === 'spiral') {
          // Spread samples more evenly along the outer, longer turns.
          const t = (Math.sqrt(i / 47 + 0.04) - 0.2) / (Math.sqrt(1.04) - 0.2);
          const theta = 2.08 * Math.PI * t + 0.24 + jitter(0.021);
          const r = (0.1 + 0.8 * t + jitter(0.037)) * sign;
          add(r * Math.cos(theta), r * Math.sin(theta), label);
        } else {
          const row = i % 3;
          const theta = (Math.floor(i / 3) + (row === 1 ? 0.73 : 0.27) + jitter(0.15)) * Math.PI / 16;
          const r = 0.43 + row * 0.115 + jitter(0.021);
          add(sign * (r * Math.cos(theta) - 0.265), sign * (1.58 * r * Math.sin(theta) - 0.19), label);
        }
      }
    }
    return points;
  }

  function position(canvas, event) {
    const rect = canvas.getBoundingClientRect();
    const clamp = v => Math.max(-1, Math.min(1, v));
    return {
      x: clamp(2 * (event.clientX - rect.left) / rect.width - 1),
      y: clamp(1 - 2 * (event.clientY - rect.top) / rect.height)
    };
  }

  // Map model probabilities to a diverging scale, white at the decision boundary.
  const palette = Array.from({ length: 513 }, (_, i) => {
    const strength = Math.pow(Math.abs(i / 256 - 1), 0.68);
    const tint = i < 256 ? [159, 186, 255] : [255, 193, 149];
    return tint.map(channel => 255 - (255 - channel) * strength);
  });

  // Evaluate at a modest resolution, then interpolate under the high-DPI points.
  // Moving a probe over a paused run doesn't trigger another prediction pass.
  function surface(canvas, net, size) {
    const n = Math.min(128, Math.max(64, Math.ceil(size / 2)));
    let state = surfaces.get(canvas);
    if (!state || state.grid.width !== n) {
      const grid = document.createElement('canvas');
      grid.width = grid.height = n;
      const ctx = grid.getContext('2d');
      state = { grid, ctx, pixels: ctx.createImageData(n, n) };
      surfaces.set(canvas, state);
    }
    if (state.net !== net || state.epoch !== net.epoch || net.epoch == null) {
      const data = state.pixels.data;
      let k = 0;
      for (let j = 0; j < n; j++) {
        const y = 1 - (2 * j + 1) / n;
        for (let i = 0; i < n; i++) {
          const p = net.predict((2 * i + 1) / n - 1, y);
          const rgb = palette[Math.round(p * 512)] || palette[256];
          data[k++] = rgb[0];
          data[k++] = rgb[1];
          data[k++] = rgb[2];
          data[k++] = 255;
        }
      }
      state.ctx.putImageData(state.pixels, 0, 0);
      state.net = net;
      state.epoch = net.epoch;
    }
    return state.grid;
  }

  function draw(canvas, net, points, probe = null) {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    const w = Math.round(width * ratio);
    const h = Math.round(height * ratio);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const ctx = canvas.getContext('2d');
    const size = Math.min(width, height);
    ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
    ctx.drawImage(surface(canvas, net, size), 0, 0, width, height);
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = 'rgba(255,255,255,.46)';
    ctx.beginPath();
    for (const t of [0.25, 0.5, 0.75]) {
      ctx.moveTo(width * t, 0);
      ctx.lineTo(width * t, height);
      ctx.moveTo(0, height * t);
      ctx.lineTo(width, height * t);
    }
    ctx.stroke();

    const xAt = x => (1 + x) * width / 2;
    const yAt = y => (1 - y) * height / 2;
    const r = size * 0.018;
    ctx.lineWidth = size * 0.005;
    ctx.strokeStyle = '#fff';
    for (const point of points) {
      ctx.beginPath();
      ctx.arc(xAt(point.x), yAt(point.y), r, 0, 2 * Math.PI);
      ctx.fillStyle = colors[point.label];
      ctx.fill();
      ctx.stroke();
    }

    if (probe) {
      const x = xAt(probe.x);
      const y = yAt(probe.y);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(16,28,59,.5)';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, r * 1.55, 0, 2 * Math.PI);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#102044';
      ctx.stroke();
    }
  }

  window.TinyPlot = { dataset, draw, position };
})();
