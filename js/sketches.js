/* ============================================================
   PARALLAX — Gallery generative artworks (p5.js)
   Each sketch runs in p5 INSTANCE MODE so they never share
   globals or collide. Behaviour per card:
     · static by default (frozen on a single rendered frame)
     · animates only while the card is hovered
     · halts completely (noLoop = zero CPU) when hover ends
     · only the hovered artwork ever runs
   To add a new sketch: append one entry to the SKETCHES array
   below. Keep every drawing call prefixed with `p.` (instance
   mode) so sketches stay isolated from each other.
   ============================================================ */
(function () {
  'use strict';
  if (typeof p5 === 'undefined') return; // p5 failed to load — leave gallery as-is

  /* ---------------------------------------------------------
     REGISTRY — one object per pasted sketch.
       id    : unique slug
       title : caption shown on hover (matches gallery style)
       size  : gallery grid class (g-sq | g-tall | g-wide | g-mid)
       make  : p5 instance closure (use p.* for everything)
     --------------------------------------------------------- */
  const SKETCHES = [
    {
      id: 'spiral-bloom',
      title: 'Spiral Bloom · generative',
      size: 'g-sq',
      make: function (p) {
        p.setup = function () {
          p.createCanvas(800, 800);
          p.pixelDensity(1); // render 1:1 then scale down via CSS — keeps it light
          p.noStroke();
        };
        p.draw = function () {
          p.background('#0A0A0A');
          p.translate(p.width / 2, p.height / 2);
          for (let r = 20; r < 420; r += 14) {
            for (let a = 0; a < p.TWO_PI; a += 0.18) {
              const twist = p.frameCount * 0.01 + r * 0.012;
              const x = p.cos(a + twist) * r;
              const y = p.sin(a + twist) * r;
              const s = p.map(r, 20, 420, 4, 16);
              if (p.sin(a * 3 + p.frameCount * 0.03) > 0) {
                p.fill('#FA08A6');
              } else {
                p.fill('#0020CE');
              }
              p.ellipse(x, y, s);
            }
          }
        };
      }
    },

    {
      id: 'magnetic-dots',
      title: 'Magnetic Dots · Interaction / Perception',
      desc: 'An interactive field of particles reacting to the viewer’s movement.',
      size: 'g-sq',
      make: function (p) {
        let pts = []; // per-instance, isolated from other sketches
        p.setup = function () {
          p.createCanvas(800, 800);
          p.pixelDensity(1);
          p.background('#F5F5F2');
          p.noStroke();
          for (let y = 80; y < p.height - 80; y += 22) {
            for (let x = 80; x < p.width - 80; x += 22) {
              pts.push({ x: x, y: y });
            }
          }
        };
        p.draw = function () {
          p.background('#F5F5F2');
          for (let pt of pts) { // `pt` (not `p`) — `p` is the p5 instance
            let d = p.dist(p.mouseX, p.mouseY, pt.x, pt.y);
            let force = p.map(d, 0, 300, 40, 0);
            force = p.constrain(force, 0, 40);

            let a = p.atan2(pt.y - p.mouseY, pt.x - p.mouseX);
            let x = pt.x + p.cos(a) * force;
            let y = pt.y + p.sin(a) * force;

            let s = p.map(d, 0, 400, 18, 5);
            s = p.constrain(s, 5, 18);

            p.fill('#FA08A6');
            p.ellipse(x - 4, y, s);

            p.fill('#0020CE');
            p.ellipse(x + 4, y, s);

            p.fill('#0A0A0A');
            p.ellipse(x, y, s * 0.35);
          }
        };
      }
    },

    {
      id: 'visual-noise',
      title: 'Visual Noise · Noise / Signal',
      desc: 'A generative noise field that shifts between signal, interference and visual perception.',
      size: 'g-sq',
      make: function (p) {
        p.setup = function () {
          p.createCanvas(800, 800);
          p.pixelDensity(1);
        };
        p.draw = function () {
          p.loadPixels();
          const px = p.pixels; // cache the buffer — 800×800 per-pixel loop
          const w = p.width, h = p.height, f = p.frameCount * 0.02;
          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              const n = p.noise(x * 0.01, y * 0.01, f);
              const index = (x + y * w) * 4;
              if (n < 0.4) {
                px[index] = 0; px[index + 1] = 32; px[index + 2] = 206;
              } else if (n < 0.65) {
                px[index] = 250; px[index + 1] = 8; px[index + 2] = 166;
              } else {
                px[index] = 245; px[index + 1] = 245; px[index + 2] = 242;
              }
              px[index + 3] = 255;
            }
          }
          p.updatePixels();
        };
      }
    },

    {
      // NOTE: title/category/description were pasted identical to 'visual-noise',
      // but this sketch is a different piece (a perspective tunnel of dots).
      // Unique id keeps it isolated; rename the title freely during curation.
      id: 'visual-noise-2',
      title: 'Visual Noise · Noise / Signal',
      desc: 'A generative noise field that shifts between signal, interference and visual perception.',
      size: 'g-sq',
      make: function (p) {
        p.setup = function () {
          p.createCanvas(800, 800);
          p.pixelDensity(1);
          p.noStroke();
        };
        p.draw = function () {
          p.background(255);
          p.translate(p.width / 2, p.height / 2);
          for (let z = 20; z < 500; z += 18) {
            const scaleFactor = p.map(z, 20, 500, 1.4, 0.1);
            for (let a = 0; a < p.TWO_PI; a += 0.18) {
              const r = z;
              const twist = z * 0.012 + p.frameCount * 0.02;
              const x = p.cos(a + twist) * r * scaleFactor;
              const y = p.sin(a + twist) * r * scaleFactor;
              const s = p.map(z, 20, 500, 12, 2);
              p.fill('#0020CE');
              p.ellipse(x, y, s);
            }
          }
        };
      }
    }
  ];

  /* ---------------------------------------------------------
     Wire each sketch into its own gallery card.
     --------------------------------------------------------- */
  function init() {
    const grid = document.getElementById('galleryGrid');
    if (!grid) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cards = [];

    SKETCHES.forEach(function (def) {
      const fig = document.createElement('figure');
      fig.className = 'g-item g-art ' + (def.size || 'g-sq');
      fig.setAttribute('data-cap', def.title);
      if (def.desc) fig.setAttribute('title', def.desc);
      const holder = document.createElement('div');
      holder.className = 'g-art__holder';
      fig.appendChild(holder);
      grid.appendChild(fig);

      // Build the instance with a thin wrapper that freezes the sketch on a
      // single frame whenever the card is NOT hovered — that frozen frame is
      // the static default, and it costs nothing to keep on screen.
      const inst = new p5(function (p) {
        def.make(p);
        const userDraw = p.draw;
        p.draw = function () {
          userDraw();
          if (!fig.classList.contains('is-running')) p.noLoop();
        };
      }, holder);

      const card = { fig: fig, inst: inst };
      cards.push(card);

      if (reduced) return; // honour reduced-motion: stay static, no hover run

      fig.addEventListener('pointerenter', function () {
        // stop every other artwork so only this one runs
        cards.forEach(function (o) {
          if (o !== card) { o.fig.classList.remove('is-running'); o.inst.noLoop(); }
        });
        fig.classList.add('is-running');
        inst.loop();
      });
      fig.addEventListener('pointerleave', function () {
        fig.classList.remove('is-running');
        inst.noLoop();
      });
    });

    // expose the live instances (handy for debugging / future control)
    window.PARALLAX_SKETCHES = cards;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
