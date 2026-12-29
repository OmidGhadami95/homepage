# Omid Ghadami

[Academic homepage](https://omidghadami95.github.io/homepage/) · Ph.D. student in Electrical and Computer Engineering at Old Dominion University.

Research in trustworthy AI, natural language processing, computer vision and healthcare. The site pairs selected publications with an interactive comparison of retrieval strategies on SciFact.

## Maintenance

This is a static GitHub Pages project. Serve the repository root with `python3 -m http.server 8000` and visit http://localhost:8000/. No build or dependency install is required. Keep all local URLs relative to the project base.

- Edit the visible content and the corresponding structured data in `index.html`.
- Update the public CV in `assets/Omid-Ghadami-CV.pdf` when academic details change.
- Keep the SciFact visualization aligned with the [project report](https://github.com/OmidGhadami95/active-rag-scifact).
- Fonts are served locally under the Open Font License. See `assets/fonts/`.

## Research data and interaction

The comparison in `assets/experiment.js` replays 300 recorded gate decisions from the [SciFact experiment](https://github.com/OmidGhadami95/active-rag-scifact/blob/main/code/evidence/observed_final.json). It runs entirely in the browser. Counts indicate retrieval, not correctness. Model results are reported for the development split only.

The portrait control moves the boundary between the source photo and a canvas rendering. It also accepts arrow keys. The site has no analytics, cookies or remote scripts. Only the theme preference is stored locally.

## Before release

Test the page at both narrow and wide widths, including keyboard navigation. Compare all three policy counts (0, 133, 300), check DOI links against the publication titles and verify that the public PDF matches the HTML. Preview the page without JavaScript to check the static content. If the domain changes, update the canonical, structured data, social metadata, sitemap and CV links together.
