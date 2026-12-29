# Omid Ghadami

[Academic homepage](https://omidghadami95.github.io/homepage/) · Ph.D. student in Electrical and Computer Engineering at Old Dominion University.

Research interests on [Google Scholar](https://scholar.google.com/citations?hl=en&user=BzxHbp8AAAAJ) include Deep Learning, Computer Vision, NLP, Trustworthy AI and Applied Machine Learning.

## Running the site

Serve the repository root with `python3 -m http.server 8000` and visit http://localhost:8000/. GitHub Pages serves the static files directly. All dependencies are local, including the fonts and their licenses in `assets/fonts/`. The homepage opens in the dark Prism theme and remembers color and motion preferences. Training data and user-added points stay in the browser.

## Scroll artwork

The background in `assets/signal.js` follows one drawing from a lens to a stack of feature maps, attention links, a neural network, a folded surface and the handwritten OG signature. The curves illustrate the research themes. The separate playground runs the trainable model.

The drawing uses Canvas 2D. Its geometry comes from the actual section positions, so filtering papers or opening the thesis changes the scroll distances. A low-resolution mask keeps strokes away from text and controls. When adding an interactive panel, include its selector in `masks()` if text runs across the drawing.

Scrolling schedules one frame at a time. At rest, a smaller canvas animates only the local illustration. The pause button freezes the clock. Training, open dialogs and hidden tabs suspend automatic rendering.

At Contact, the strands of the folded surface converge at the first point of the O, measured from the Brush lettering in `assets/brush.js`. The tip of the last strand follows the pen as it begins to write. One clock controls the approach, strokes, single glint and fade. The animation stops until the signature leaves the viewport and returns. Reduced motion shows a static signature. The header uses a heavier version of the same strokes.

The interactive figure at the top uses a separate perspective renderer in `assets/prism.js`. Drag or press the arrow keys to rotate the model. Network, Surface and Orbit project the same 1,000 points in different arrangements. The figure stops rendering automatically when it leaves the viewport. Prism is served at the canonical site URL. The three earlier alternatives in `preview/` retain their own styles, scripts and noindex directive.

The chapter progression takes inspiration from [Scrollama](https://github.com/russellsamora/scrollama) and the shape transitions from [Cinematic Hero](https://github.com/mstyli04/cinematic-hero). The artwork and renderer are original and require no external scripts.

## Neural playground

Choose Spiral, Rings, Moons or XOR. Use + and − to change either hidden layer. Press Train, step one epoch at a time or drag the slider to replay the experiment. Tap a neuron to see the same network with that unit silenced. Tap again to restore it.

- `assets/core.js` implements two fully connected tanh layers with 1–8 neurons each, a sigmoid output, binary cross-entropy and full-batch Adam. One epoch means one update over all points. A temporary ablation uses a separate model with one unit's contribution zeroed, keeping the trained model intact.
- `assets/plot.js` generates 96 examples per preset. The background shows the probability of the orange class. A white boundary marks equal probabilities.
- `assets/network.js` shows each hidden unit's response to the same input plane. Blue edges are negative weights and orange edges are positive. Width is scaled per layer.
- `assets/lab.js` manages controls, challenges and replay. The initial view is a 5 + 4 network after 80 epochs. Reconfiguring layers, moving backward or editing the data replays a deterministic run from seed 42. The challenge measures accuracy on the preset training points. Adding dots switches to a custom experiment.

## Research data

The SciFact comparison in `assets/experiment.js` replays 300 recorded decisions from the [project report and evidence](https://github.com/OmidGhadami95/active-rag-scifact/blob/main/code/evidence/observed_final.json). The dots count how many claims triggered retrieval. Performance is reported on the development split.

## Before release

The Research questions section gives examples of work in the fields listed in the introduction. When editing interests, keep the ordered labels in `.interests` and the JSON-LD `knowsAbout` array in `index.html` synchronized with the Scholar profile. Update the search and social descriptions as well. Use relative local paths. If the domain changes, update the canonical URL, structured data, social metadata and sitemap together.

Check navigation, keyboard access, mobile layouts, both themes and static content without JavaScript. Verify the four publication DOIs and the SciFact policy counts of 0, 133 and 300. In the playground, check that rewind and replay reproduce the same values, silencing and restoring one neuron preserves training state, and custom dots can be undone.

At narrow widths, check that the six navigation links remain visible in both orientations. Scroll in both directions with the thesis open and a publication filter active. Check the transition into the O during slow scrolling, a fast jump and a direct visit to `#contact`. The lens should return at About. Toggle motion preferences while the page is open and confirm that the scene disappears and resumes at the current position.
