/* ============================================================
   PARALLAX — Chromatic Aberration Lens on headings
   Direct port of the festival's p5.js lens sketch:
   a static text buffer is sampled through a circular lens that
   follows the cursor; the red channel is pulled one way and the
   blue channel the other (green stays centred), with the shift
   fading from full strength at the centre to 0 at the rim — plus
   a faint glass-reflection arc. Here the buffer holds the
   heading's TEXT instead of an image, so every title distorts
   under the cursor like a lens of glass.
   ============================================================ */
(function () {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasHover = window.matchMedia('(hover:hover)').matches;
  if (reduced || !hasHover) return; // leave headings untouched

  // headings that get the RGB lens — only light text on dark/colour panels,
  // where the chromatic split stays readable. The dark-text headings on cream
  // (.about__head, .sched__title) are intentionally excluded for legibility.
  const SELECTOR = '.hero__title,.exp__title,.gallery__title,.tickets__title,.footer__bigword';

  const S = Math.min(window.devicePixelRatio || 1, 2); // buffer scale
  const LENS = 200;   // lens radius (CSS px) — from the sketch
  const SHIFT = 12;   // max chromatic shift (CSS px) — from the sketch
  const PAD = 40;     // breathing room so glyph edges + RGB ghosts aren't clipped

  const instances = [];

  class Lens {
    constructor(el) {
      this.el = el;
      this.built = false;
      this.active = false;
      this._raf = 0;
      el.addEventListener('pointerenter', () => { this.ensure(); this.activate(); });
      el.addEventListener('pointermove', (e) => this.move(e));
      el.addEventListener('pointerleave', () => this.deactivate());
    }

    /* ---- build the static text buffer (lazy: at first hover, so
            scroll-reveal transforms have already settled) ---- */
    ensure() { if (!this.built) { this.build(); this.built = true; } }

    build() {
      const el = this.el;
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      this.collectChars();

      // the canvas is larger than the heading box by PAD on every side so
      // glyph edges and the shifted RGB ghosts have room and never clip
      this.PW = this.W + PAD * 2;
      this.PH = this.H + PAD * 2;
      this.cw = Math.max(1, Math.round(this.PW * S));
      this.ch = Math.max(1, Math.round(this.PH * S));

      this.buf = document.createElement('canvas');
      this.buf.width = this.cw; this.buf.height = this.ch;
      this.bctx = this.buf.getContext('2d', { willReadFrequently: true });

      this.cv = document.createElement('canvas');
      this.cv.width = this.cw; this.cv.height = this.ch;
      Object.assign(this.cv.style, {
        position: 'absolute', left: -PAD + 'px', top: -PAD + 'px',
        width: this.PW + 'px', height: this.PH + 'px',
        pointerEvents: 'none', zIndex: '5', display: 'none'
      });
      this.cv.setAttribute('aria-hidden', 'true');
      this.vctx = this.cv.getContext('2d');
      el.appendChild(this.cv);

      this.draw();
    }

    /* measure every glyph's box + colour + font straight from the DOM,
       so multi-line / letter-spacing / mixed colours are reproduced */
    collectChars() {
      const el = this.el;
      const hrect = el.getBoundingClientRect();
      this.W = Math.max(1, Math.round(hrect.width));
      this.H = Math.max(1, Math.round(hrect.height));
      this.isGrad = el.classList.contains('footer__bigword');

      const chars = [];
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      let node;
      while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (!parent || parent.tagName === 'CANVAS') continue;
        const cs = getComputedStyle(parent);
        const tt = cs.textTransform;
        const font = `${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize)}px ${cs.fontFamily}`;
        const color = this.isGrad ? null : cs.color;
        const text = node.nodeValue;
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (ch === ' ' || ch === '\n' || ch === '\t') continue;
          const range = document.createRange();
          range.setStart(node, i); range.setEnd(node, i + 1);
          const r = range.getBoundingClientRect();
          if (r.width === 0 && r.height === 0) continue;
          let draw = ch;
          if (tt === 'uppercase') draw = ch.toUpperCase();
          else if (tt === 'lowercase') draw = ch.toLowerCase();
          chars.push({ ch: draw, x: r.left - hrect.left, top: r.top - hrect.top, h: r.height, font, color });
        }
      }
      this.chars = chars;
    }

    draw() {
      const bx = this.bctx;
      bx.setTransform(S, 0, 0, S, 0, 0);
      bx.clearRect(0, 0, this.PW, this.PH);

      let grad = null;
      if (this.isGrad) {
        grad = bx.createLinearGradient(PAD, 0, PAD + this.W, 0);
        grad.addColorStop(0, '#3b48ff');
        grad.addColorStop(1, '#ff2d9b');
      }
      bx.textBaseline = 'alphabetic';
      for (const c of this.chars) {
        bx.font = c.font;
        bx.fillStyle = grad || c.color || '#f2efe6';
        const m = bx.measureText(c.ch);
        const fa = m.fontBoundingBoxAscent || m.actualBoundingBoxAscent || parseFloat(c.font);
        const fd = m.fontBoundingBoxDescent || m.actualBoundingBoxDescent || 0;
        const baseline = c.top + PAD + (c.h - (fa + fd)) / 2 + fa;
        bx.fillText(c.ch, c.x + PAD, baseline);
      }

      this.bg = bx.getImageData(0, 0, this.cw, this.ch);
      this.bgPixels = this.bg.data;
    }

    activate() {
      if (!this.built) return;
      this.active = true;
      this.el.classList.add('lens-hide-text');
      this.cv.style.display = 'block';
      this.vctx.putImageData(this.bg, 0, 0);
    }

    deactivate() {
      this.active = false;
      if (this.cv) this.cv.style.display = 'none';
      this.el.classList.remove('lens-hide-text');
    }

    move(e) {
      if (!this.active) return;
      const r = this.el.getBoundingClientRect();
      this._px = e.clientX - r.left;
      this._py = e.clientY - r.top;
      if (!this._raf) this._raf = requestAnimationFrame(() => { this._raf = 0; this.applyLens(); });
    }

    /* the lens: identical maths to the p5 sketch, on the text buffer */
    applyLens() {
      if (!this.active) return;
      const vctx = this.vctx;
      vctx.putImageData(this.bg, 0, 0); // reset to the static text (fast, native)

      const W = this.cw, H = this.ch;
      // pointer is relative to the heading box; the canvas is offset by PAD
      const mx = (this._px + PAD) * S, my = (this._py + PAD) * S;
      const R = LENS * S, R2 = R * R, MS = SHIFT * S;

      let sx = Math.max(0, Math.floor(mx - R));
      let ex = Math.min(W - 1, Math.ceil(mx + R));
      let sy = Math.max(0, Math.floor(my - R));
      let ey = Math.min(H - 1, Math.ceil(my + R));
      if (ex < sx || ey < sy) { this.reflection(mx, my, R); return; }

      const bw = ex - sx + 1, bh = ey - sy + 1;
      const out = vctx.createImageData(bw, bh);
      const op = out.data, bp = this.bgPixels;

      for (let y = sy; y <= ey; y++) {
        for (let x = sx; x <= ex; x++) {
          const oi = ((y - sy) * bw + (x - sx)) * 4;
          const dx = x - mx, dy = y - my, dSq = dx * dx + dy * dy;
          if (dSq < R2) {
            const d = Math.sqrt(dSq);
            const f = 1 - d / R;            // 1 at centre → 0 at rim
            const shift = MS * f;
            // red sampled one way, blue the opposite, green stays put
            let rx = Math.round(x - shift), ry = Math.round(y - shift);
            rx = rx < 0 ? 0 : rx > W - 1 ? W - 1 : rx;
            ry = ry < 0 ? 0 : ry > H - 1 ? H - 1 : ry;
            let bx2 = Math.round(x + shift), by2 = Math.round(y + shift);
            bx2 = bx2 < 0 ? 0 : bx2 > W - 1 ? W - 1 : bx2;
            by2 = by2 < 0 ? 0 : by2 > H - 1 ? H - 1 : by2;
            const ri = (ry * W + rx) * 4;
            const gi = (y * W + x) * 4;
            const bi = (by2 * W + bx2) * 4;
            const ar = bp[ri + 3], ag = bp[gi + 3], ab = bp[bi + 3];
            op[oi] = bp[ri];           // R (shifted one way)
            op[oi + 1] = bp[gi + 1];   // G (centred)
            op[oi + 2] = bp[bi + 2];   // B (shifted the other way)
            // alpha = union of the three samples, so each shifted channel
            // shows as its own clean colour ghost rather than clipping the letter
            op[oi + 3] = ar > ag ? (ar > ab ? ar : ab) : (ag > ab ? ag : ab);
          } else {
            const si = (y * W + x) * 4;
            op[oi] = bp[si]; op[oi + 1] = bp[si + 1]; op[oi + 2] = bp[si + 2]; op[oi + 3] = bp[si + 3];
          }
        }
      }
      vctx.putImageData(out, sx, sy);
      this.reflection(mx, my, R);
    }

    reflection(mx, my, R) {
      const v = this.vctx;
      v.save();
      v.beginPath();
      v.fillStyle = 'rgba(255,255,255,0.05)';
      v.arc(mx, my, R, -Math.PI * 0.75, -Math.PI * 0.25);
      v.closePath();
      v.fill();
      v.restore();
    }

    reset() {
      this.deactivate();
      if (this.cv && this.cv.parentNode) this.cv.parentNode.removeChild(this.cv);
      this.built = false;
      this.cv = this.buf = this.bg = this.bgPixels = null;
    }
  }

  function start() {
    document.querySelectorAll(SELECTOR).forEach((el) => instances.push(new Lens(el)));
    let t;
    window.addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(() => instances.forEach((i) => i.reset()), 250);
    }, { passive: true });
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start);
  else window.addEventListener('load', start);
})();
