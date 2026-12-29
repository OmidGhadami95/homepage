(() => {
  'use strict';

  const BLUE = '#2345f6', ORANGE = '#f4692a';
  const cache = new WeakMap();
  const size = 32;

  // Each hidden neuron is a tiny map of its response to the same x,y plane
  // as the main plot. Render all maps from one shared grid of forward passes.
  function maps(canvas, net, count) {
    let entry = cache.get(canvas);
    if (entry?.net === net && entry.epoch === net.epoch) return entry.sprite;
    if (!entry || entry.sprite.width !== count * size) {
      const sprite = document.createElement('canvas');
      sprite.width = count * size;
      sprite.height = size;
      const ctx = sprite.getContext('2d');
      entry = {sprite, ctx, image: ctx.createImageData(sprite.width, size)};
      cache.set(canvas, entry);
    }
    const {sprite, ctx, image} = entry;
    const data = image.data;
    for (let row = 0; row < size; row++) {
      const y = 1 - 2 * row / (size - 1);
      for (let col = 0; col < size; col++) {
        const layers = net.activations(2 * col / (size - 1) - 1, y, false);
        let offset = 4 * (row * sprite.width + col);
        for (let layer = 1; layer < layers.length; layer++) {
          for (let i = 0; i < layers[layer].length; i++) {
            let a = layers[layer][i];
            if (layer === layers.length - 1) a = 2 * a - 1;
            const strength = Math.sqrt(Math.abs(a)) * .91;
            data[offset]     = 255 - strength * (a > 0 ? 11 : 220);
            data[offset + 1] = 255 - strength * (a > 0 ? 150 : 186);
            data[offset + 2] = 255 - strength * (a > 0 ? 213 : 9);
            data[offset + 3] = 255;
            offset += 4 * size;
          }
        }
      }
    }
    ctx.putImageData(image, 0, 0);
    entry.net = net;
    entry.epoch = net.epoch;
    return sprite;
  }

  function circle(ctx, x, y, radius) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
  }

  function layout(w, h, net) {
    const counts = [2, ...net.widths, 1];
    return counts.map((count, layer) => {
      const spacing = layer === 0 ? h * .34 : h / Math.max(4.35, count);
      const r = Math.min(w * .062, spacing * .39, h * .082);
      return Array.from({length: count}, (_, i) => ({
        x: w * (.08 + layer * .28), y: h / 2 + (i - (count - 1) / 2) * spacing, r
      }));
    });
  }

  function draw(canvas, net, probe = null, phase = null) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpi = Math.min(3, window.devicePixelRatio || 1);
    const ctx = canvas.getContext('2d');
    if (canvas.width !== Math.round(w * dpi)) canvas.width = Math.round(w * dpi);
    if (canvas.height !== Math.round(h * dpi)) canvas.height = Math.round(h * dpi);
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const sprite = maps(canvas, net, net.widths[0] + net.widths[1] + 1);
    const layers = layout(w, h, net);
    const sampled = probe && net.activations(probe.x, probe.y);
    const scaleFactor = Math.max(.58, Math.min(1, w / 260, h / 215));
    const dark = document.documentElement.dataset.theme === 'dark';
    const border = dark ? '#dbe2fc' : '#202c4b';
    const pulses = [];

    net.weights.forEach((matrix, k) => {
      let scale = .15;
      for (const row of matrix) {
        for (const weight of row) scale = Math.max(scale, Math.abs(weight));
      }
      matrix.forEach((row, j) => row.forEach((weight, i) => {
        if (weight === 0) return;
        const a = layers[k][i], b = layers[k + 1][j];
        const strength = Math.abs(weight) / scale;
        const activity = sampled ? .2 + .8 * Math.abs(sampled[k][i]) : 1;
        const color = weight > 0 ? ORANGE : BLUE;
        const dx = (b.x - a.x) * .45;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.bezierCurveTo(a.x + dx, a.y, b.x - dx, b.y, b.x, b.y);
        ctx.strokeStyle = color;
        ctx.globalAlpha = (.18 + .62 * strength + (dark ? .13 : 0)) * activity;
        ctx.lineWidth = (.85 + 1.8 * strength) * scaleFactor;
        ctx.stroke();

        if (phase !== null && strength > .43) {
          const t = (phase * .9 + i * .17 + j * .41 + k * .63) % 1;
          const ease = t * t * (3 - 2 * t);
          pulses.push({
            x: a.x + ease * (b.x - a.x) + 3 * t * (1 - t) * (1 - 2 * t) * dx,
            y: a.y + ease * (b.y - a.y), color
          });
        }
      }));
    });
    ctx.globalAlpha = 1;
    for (const pulse of pulses) {
      circle(ctx, pulse.x, pulse.y, 2.5 * scaleFactor);
      ctx.fillStyle = pulse.color;
      ctx.fill();
      ctx.lineWidth = scaleFactor;
      ctx.strokeStyle = '#fff';
      ctx.stroke();
    }

    let index = 0;
    layers.forEach((layer, k) => layer.forEach(({x, y, r}, i) => {
      const activation = sampled && (k === 3 ? 2 * sampled[k][i] - 1 : sampled[k][i]);
      circle(ctx, x, y, r);
      ctx.strokeStyle = sampled ? (activation >= 0 ? ORANGE : BLUE) : border;
      ctx.lineWidth = sampled ? 2.4 * scaleFactor : Math.max(1, 1.25 * scaleFactor);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.stroke();
      if (!k) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'italic bold ' + Math.round(1.22 * r) + 'px Georgia, serif';
        ctx.fillStyle = '#172038';
        ctx.fillText(i === 0 ? 'x' : 'y', x, y - 1);
        return;
      }
      const inner = Math.max(1, r - 2.25 * scaleFactor);
      ctx.save();
      circle(ctx, x, y, inner);
      ctx.clip();
      ctx.drawImage(sprite, index++ * size, 0, size, size, x - inner, y - inner, inner * 2, inner * 2);
      ctx.restore();
      if (sampled) {
        // Points beyond the circular crop move along its rim. The outline
        // always reflects the exact activation at the probe coordinates.
        const span = inner / Math.max(1, Math.hypot(probe.x, probe.y));
        circle(ctx, x + probe.x * span, y - probe.y * span, 2 * scaleFactor);
        ctx.fillStyle = '#131c39';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = scaleFactor;
        ctx.stroke();
      }
    }));
  }

  window.TinyDiagram = {draw, layout};
})();
