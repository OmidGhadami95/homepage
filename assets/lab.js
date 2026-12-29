(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const lab = byId('lab'), holder = byId('playground');
  const map = byId('map'), network = byId('network');
  const studio = byId('studio'), expand = byId('expand'), guide = byId('guide');
  const run = byId('run'), step = byId('step'), seek = byId('seek');
  const prediction = byId('prediction'), goal = byId('goal');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const last = Number(seek.max);
  const limits = {spiral: 8, rings: 4, moons: 4, xor: 4};
  let data = 'spiral', points = TinyPlot.dataset(data), color = 0;
  const originalSize = points.length;
  let net = new TinyNet(), probe = null, running = false;
  let muted = null;
  const units = byId('units');
  let requested = 0, nextEpochAt = 0, result;

  function announce(message) {
    byId('announcement').textContent = message;
  }

  function paint(time = performance.now()) {
    const view = muted?.model || net;
    TinyPlot.draw(map, view, points, probe);
    TinyDiagram.draw(network, view, probe, running && !reduceMotion.matches ? time / 1000 : null);
    prediction.hidden = !probe;
    if (probe) {
      const p = view.predict(probe.x, probe.y);
      prediction.textContent = (p >= .5 ? 'Orange ' : 'Blue ') + (100 * Math.max(p, 1-p)).toFixed(1) + '%';
      prediction.classList.toggle('below', probe.y > .4);
    }
  }

  function setRunning(state) {
    running = state;
    run.toggleAttribute('data-running', running);
    run.querySelector('span').textContent = running ? 'Pause' : net.epoch === last ? 'Replay' : 'Train';
    cancelAnimationFrame(requested);
    if (state) {
      nextEpochAt = 0;
      requested = requestAnimationFrame(tick);
    }
  }

  // Replaying from the same initialization makes both the scrubber and
  // the comparison between architectures reproducible.
  function show(epoch, rebuild = false) {
    if (muted) {
      muted.button.setAttribute('aria-pressed', 'false');
      muted = null;
      byId('unmute').hidden = true;
    }
    if (rebuild || epoch < net.epoch) net = new TinyNet(net.widths);
    net.train(points, epoch - net.epoch);
    result = net.measure(points);
    byId('epoch').textContent = epoch;
    seek.value = epoch;
    step.disabled = epoch === last;
    byId('loss').textContent = result.loss.toFixed(3);
    byId('accuracy').textContent = (result.accuracy * 100).toFixed(1) + '%';
    byId('dot-count').textContent = points.length + ' training dots';
    const custom = points.length - originalSize;
    const total = net.widths[0] + net.widths[1];
    const won = !custom && total <= limits[data] && result.accuracy === 1;
    const challenge = goal.parentElement;
    if (won && !challenge.classList.contains('won')) {
      announce('Solved! Every dot is correct with ' + total + ' hidden neurons.');
      if (!reduceMotion.matches && challenge.animate) {
        challenge.animate([{transform:'translateY(0)'},{transform:'translateY(-4px)'},{transform:'translateY(0)'}], {duration:350});
      }
    }
    challenge.classList.toggle('won', won);
    goal.textContent = custom ? 'Custom data · ' + points.length + ' training dots'
      : won ? 'Solved! All ' + points.length + ' dots correct with ' + total + ' hidden neurons.'
      : 'Get 100% accuracy with ' + limits[data] + ' hidden neurons or fewer.';
    byId('undo').disabled = !custom;
    byId('restore').hidden = !custom;
    if (!running || epoch >= last) setRunning(false);
    paint();
  }

  function tick(time) {
    if (time >= nextEpochAt) {
      show(Math.min(last, net.epoch + 1));
      nextEpochAt = time + 43;
      if (!running) summarize();
    }
    if (running) requested = requestAnimationFrame(tick);
  }

  function summarize() {
    announce(data + ', layers ' + net.widths.join(' and ') + ', epoch ' + net.epoch +
      ', training accuracy ' + byId('accuracy').textContent + ', loss ' + byId('loss').textContent +
      (goal.parentElement.classList.contains('won') ? '. Challenge solved.' : '.'));
  }

  function change(epoch, rebuild = false) {
    setRunning(false);
    show(epoch, rebuild);
    summarize();
  }

  function toggleUnit(button, layer, unit) {
    stop();
    if (muted?.button === button) return change(net.epoch);
    if (muted) muted.button.setAttribute('aria-pressed', 'false');
    muted = {button, model:net.without(layer, unit)};
    button.setAttribute('aria-pressed', 'true');
    byId('unmute').hidden = false;
    byId('restore').hidden = true;
    const after = muted.model.measure(points);
    byId('loss').textContent = after.loss.toFixed(3);
    byId('accuracy').textContent = (100 * after.accuracy).toFixed(1) + '%';
    goal.parentElement.classList.remove('won');
    const count = r => Math.round(r.accuracy * points.length);
    goal.textContent = 'L' + (layer+1) + ' neuron ' + (unit+1) + ' off · ' +
      count(result) + ' → ' + count(after) + ' correct';
    announce(goal.textContent + '. Accuracy ' + byId('accuracy').textContent);
    paint();
  }

  byId('unmute').onclick = () => {
    muted?.button.focus({preventScroll:true});
    change(net.epoch);
  };

  function positionUnits() {
    const w = network.clientWidth, h = network.clientHeight;
    if (!w || !h) return;
    const coords = TinyDiagram.layout(w,h,net).slice(1,3).flat();
    Array.from(units.children).forEach((b,i) => {
      const pos = coords[i];
      b.style.left = pos.x + 'px';
      b.style.top = pos.y + 'px';
      b.style.width = Math.min(2*pos.r + 5, h / net.widths[b.dataset.column]) + 'px';
    });
  }

  function refreshArchitecture() {
    units.replaceChildren();
    net.widths.forEach((n, layer) => {
      for (let i=0; i<n; i++) {
        const b = document.createElement('button');
        b.dataset.column = layer;
        b.setAttribute('aria-pressed','false');
        b.setAttribute('aria-label','Mute layer ' + (layer+1) + ', neuron ' + (i+1));
        b.title = 'Toggle neuron ' + (i+1) + ' in layer ' + (layer+1);
        b.onclick = () => toggleUnit(b, layer, i);
        units.append(b);
      }
    });
    positionUnits();
    net.widths.forEach((n, i) => { byId('n' + i).textContent = n; });
    network.setAttribute('aria-label', 'Inputs x and y, hidden layers with ' + net.widths.join(' and ') + ' neurons and one probability output.');
    for (const b of lab.querySelectorAll('[data-layer]')) {
      const n = net.widths[b.dataset.layer] + Number(b.dataset.inc);
      b.disabled = n < 1 || n > 8;
    }
  }

  lab.querySelectorAll('[data-layer]').forEach(b => {
    b.onclick = () => {
      const dims = net.widths.slice(), epoch = net.epoch;
      dims[b.dataset.layer] += Number(b.dataset.inc);
      net = new TinyNet(dims);
      refreshArchitecture();
      change(epoch);
    };
  });

  for (const key of ['set','color']) {
    const buttons = lab.querySelectorAll('[data-' + key + ']');
    buttons.forEach(b => {
      b.onclick = () => {
        if (b.getAttribute('aria-pressed') === 'true') return;
        buttons.forEach(other => other.setAttribute('aria-pressed', String(b === other)));
        if (key === 'set') {
          data = b.dataset.set;
          points = TinyPlot.dataset(data);
          probe = null;
          change(net.epoch, true);
        } else {
          color = Number(b.dataset.color);
        }
      };
    });
  }

  run.onclick = () => {
    if (muted) show(net.epoch);
    if (!running && net.epoch === last) show(0);
    setRunning(!running);
    if (!running) { paint(); summarize(); }
  };
  step.onclick = () => change(Math.min(net.epoch + 1, last));
  byId('rewind').onclick = () => change(0);
  seek.oninput = () => change(Number(seek.value));

  function addPoint(at) {
    if (points.length >= originalSize + 128) {
      goal.textContent = 'Dot limit reached. Undo a dot to add another.';
      announce(goal.textContent);
      return;
    }
    points.push({...at, label:color});
    change(net.epoch, true);
  }
  byId('undo').onclick = () => {
    if (points.length > originalSize) points.pop();
    change(net.epoch, true);
  };
  byId('restore').onclick = () => {
    points.length = originalSize;
    change(net.epoch, true);
  };
  map.addEventListener('pointermove', e => {
    if (e.pointerType !== 'touch') {
      probe = TinyPlot.position(map, e);
      paint();
    }
  });
  function clearProbe() { probe = null; paint(); }
  map.onpointerleave = map.onblur = clearProbe;
  map.onclick = e => {
    const at = e.detail ? TinyPlot.position(map, e) : probe || {x:0,y:0};
    addPoint(at);
  };
  const moves = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,1], ArrowDown:[0,-1]};
  map.onkeydown = e => {
    if (e.key === 'Escape' && probe) { e.preventDefault(); clearProbe(); return; }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat) addPoint(probe || {x:0,y:0});
      return;
    }
    if (!Object.hasOwn(moves, e.key)) return;
    e.preventDefault();
    const [dx,dy] = moves[e.key];
    const bound = v => Math.max(-.98, Math.min(.98, v));
    probe = {x:bound((probe?.x || 0) + dx*.05), y:bound((probe?.y || 0) + dy*.05)};
    paint();
    announce('x ' + probe.x.toFixed(2) + ', y ' + probe.y.toFixed(2) + ', ' + prediction.textContent);
  };

  function stop() {
    if (running) { setRunning(false); paint(); }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  byId('help').onclick = () => { stop(); guide.showModal(); };
  guide.querySelector('button').onclick = () => guide.close();
  for (const dialog of [guide, studio]) {
    dialog.addEventListener('click', event => {
      const rect = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
    });
  }
  function resizeLabel(isOpen) {
    const text = isOpen ? 'Close expanded playground' : 'Expand playground';
    expand.title = text;
    expand.setAttribute('aria-label', text);
    expand.firstElementChild.className = isOpen ? 'bi bi-x-lg' : 'bi bi-arrows-angle-expand';
  }
  let opener;
  const launch = document.querySelector('.play-link');
  function toggleStudio(event) {
    if (studio.open) return studio.close();
    opener = event.currentTarget;
    holder.style.height = holder.offsetHeight + 'px';
    studio.append(lab);
    resizeLabel(true);
    studio.showModal();
    expand.focus({preventScroll:true});
    paint();
  }
  launch.onclick = expand.onclick = toggleStudio;
  const inlineLaunch = document.querySelector('.lab-note button');
  if (inlineLaunch) inlineLaunch.onclick = toggleStudio;
  studio.onclose = () => {
    holder.append(lab);
    holder.style.height = '';
    resizeLabel(false);
    opener.focus({preventScroll:true});
    paint();
  };
  const observeLab = new ResizeObserver(() => {positionUnits(); paint();});
  observeLab.observe(map);
  observeLab.observe(network);
  new MutationObserver(() => paint()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  refreshArchitecture();
  show(Number(seek.value));
})();
