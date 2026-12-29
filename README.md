# Omid Ghadami

[Academic homepage](https://omidghadami95.github.io/homepage/) · Ph.D. student in Electrical and Computer Engineering at Old Dominion University.

Research in trustworthy AI, natural language processing, computer vision and healthcare.

## Running the site

Serve the repository root with `python3 -m http.server 8000` and visit http://localhost:8000/. GitHub Pages serves the static files directly. All dependencies are local, including the fonts and their licenses in `assets/fonts/`. The site stores only the theme preference. Training data and user-added points stay in the browser.

## Neural playground

Choose Spiral, Rings, Moons or XOR. Use + and − to change either hidden layer. Press Train, step one epoch at a time or drag the slider to replay the experiment. Tap a neuron to see the same network with that unit silenced. Tap again to restore it.

- `assets/core.js` implements two fully connected tanh layers with 1–8 neurons each, a sigmoid output, binary cross-entropy and full-batch Adam. One epoch means one update over all points. A temporary ablation uses a separate model with one unit's contribution zeroed, keeping the trained model intact.
- `assets/plot.js` generates 96 examples per preset. The background shows the probability of the orange class. A white boundary marks equal probabilities.
- `assets/network.js` shows each hidden unit's response to the same input plane. Blue edges are negative weights and orange edges are positive. Width is scaled per layer.
- `assets/lab.js` manages controls, challenges and replay. The initial view is a 5 + 4 network after 80 epochs. Reconfiguring layers, moving backward or editing the data replays a deterministic run from seed 42. The challenge measures accuracy on the preset training points. Adding dots switches to a custom experiment.

## Research data

The SciFact comparison in `assets/experiment.js` replays 300 recorded decisions from the [project report and evidence](https://github.com/OmidGhadami95/active-rag-scifact/blob/main/code/evidence/observed_final.json). The dots count how many claims triggered retrieval. Performance is reported on the development split.

## Before release

Keep the visible academic record and structured data in `index.html` synchronized. Use relative local paths. If the domain changes, update the canonical URL, structured data, social metadata and sitemap together.

Check navigation, keyboard access, mobile layouts, both themes and static content without JavaScript. Verify the four publication DOIs and the SciFact policy counts of 0, 133 and 300. In the playground, check that rewind and replay reproduce the same values, silencing and restoring one neuron preserves training state, and custom dots can be undone.
