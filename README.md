# PARALLAX — Festival of Perception · Website

An immersive, interactive promo site built as a natural extension of the
PARALLAX brand (posters / dot-mesh studies / chromatic-aberration wordmark).

## Run it
Just open `index.html` in a browser — no build step.
For a local server (recommended so everything behaves like production):

```bash
cd site
python3 -m http.server 8000   # then visit http://localhost:8000
```

## Stack (all via CDN, nothing to install)
- **GSAP + ScrollTrigger** — scroll-driven reveals, parallax, counters
- **Lenis** — inertia smooth-scroll
- **Custom `<canvas>`** (`js/wave.js`) — generative particle-wave hero field
  with mouse warp, echoing the poster dot-mesh
- Pure CSS for the chromatic-aberration glitch, op-art motifs, custom cursor

## Files
```
index.html        markup + section structure
css/style.css     full visual system (palette, type, motion)
js/wave.js        hero particle-wave canvas
js/main.js        Lenis + GSAP orchestration + content data
assets/           your brand images (gallery)
```

## Edit content
All copy/data lives in the arrays at the top of `js/main.js`
(`EXPERIENCES`, `SCHEDULE`, `TICKETS`, `GALLERY`) — change text, prices,
times, or swap gallery images there.

Brand colours are CSS variables at the top of `css/style.css` (`:root`).

## Notes
- Fully responsive (mobile menu, fluid type) and respects
  `prefers-reduced-motion` (heavy motion + custom cursor disabled).
- Accessible: semantic landmarks, aria labels, keyboard-operable, focus states.
