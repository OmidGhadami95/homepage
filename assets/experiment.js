(() => {
  const panel = document.querySelector('.sf-panel');
  if (!panel) return;

  // github.com/OmidGhadami95/active-rag-scifact, code/evidence/observed_final.json
  // One gate decision per claim (every fifth digit in paired). Times are the
  // means of three 30-claim timing runs, separate from the quality evaluation.
  const mask = '010001111101111100011010101000100010000101101100000000010100011111000011100111011011001011111110001110000111010010000000110100100001100001011000101100110000111110000100100000001010011010001101001101111011100000001100111111000110000000011001000000010000110001001010011011000111111010111101110000000011';
  const policies = {
    never:  { accuracy: '44.3%', f1: '0.428', time: '0.141 s' },
    gate:   { accuracy: '56.0%', f1: '0.546', time: '0.502 s' },
    always: { accuracy: '69.7%', f1: '0.668', time: '1.254 s' }
  };
  const controls = panel.querySelector('.sf-policies');
  const grid = panel.querySelector('.sf-dots');
  const dots = Array.from(mask, () => document.createElement('span'));
  grid.append(...dots);

  function update() {
    const current = controls.querySelector('input:checked');
    const mode = current.value;
    let count = 0;
    dots.forEach((dot, index) => {
      const selected = mode === 'always' || (mode === 'gate' && mask[index] === '1');
      if (selected) count++;
      dot.classList.toggle('sf-searched', selected);
    });
    panel.querySelector('[data-sf-policy]').textContent = current.parentElement.textContent + '. ';
    panel.querySelector('[data-sf-count]').textContent = count;
    for (const [metric, value] of Object.entries(policies[mode])) {
      panel.querySelector('[data-sf-' + metric + ']').textContent = value;
    }
  }

  controls.addEventListener('change', update);
  window.addEventListener('pageshow', update);
  update();
  controls.hidden = false;
  grid.hidden = false;
})();
