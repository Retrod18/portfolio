# dhruv.ai: portfolio

Personal portfolio for Dhruv Sharma, AI/ML engineer. A static site (no build step) built around a live WebGL particle world.

## Run locally

```bash
python -m http.server 5500
```

Then open http://localhost:5500 (WebGL modules need to be served, not opened as a file).

## What's inside

| File | What it does |
| --- | --- |
| `js/world.js` | Three.js particle world: 36k GPU particles morphing between the name, a galaxy around the pole star, a neural network, an orbital ring and a wave field as you scroll; cursor vortex, click shockwaves, bloom + lens pass |
| `js/ui.js` | Lenis smooth scroll, GSAP ScrollTrigger reveals, blend-mode cursor with comet trail, variable-font proximity text, magnetic buttons, stacking cards, 3D project arc, Matter.js skills pit, resume console, velocity marquee |
| `js/rag.js` | In-browser resume RAG: TF-IDF embeddings, cosine retrieval, re-rank, grounded answer |
| `js/data.js` | All content (experience, projects, skills, resume passages) |

## Edit content

Most copy lives in `index.html`; skills and the resume passages the console searches live in `js/data.js`.

## Deploy

GitHub Pages serves `main` at https://retrod18.github.io/portfolio/. Every push redeploys.
