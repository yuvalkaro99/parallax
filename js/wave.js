/* ============================================================
   PARALLAX — hero particle-wave field
   A flowing grid of dots that ripples in 3D and shifts colour
   from electric blue to hot magenta, echoing the poster suite.
   Mouse acts as a gravitational warp in the field.
   ============================================================ */
(function () {
  const canvas = document.getElementById('waveCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W, H, dpr, cols, rows, gap, points = [];
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

  // brand palette stops (blue -> violet -> magenta)
  const C1 = [31, 43, 255];
  const C2 = [106, 43, 214];
  const C3 = [255, 45, 155];
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mix(t) {
    let r, g, b;
    if (t < 0.5) { const k = t * 2; r = lerp(C1[0], C2[0], k); g = lerp(C1[1], C2[1], k); b = lerp(C1[2], C2[2], k); }
    else { const k = (t - 0.5) * 2; r = lerp(C2[0], C3[0], k); g = lerp(C2[1], C3[1], k); b = lerp(C2[2], C3[2], k); }
    return [r | 0, g | 0, b | 0];
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
  }

  function build() {
    gap = Math.max(26, Math.min(46, W / 38));
    cols = Math.ceil(W / gap) + 2;
    rows = Math.ceil(H / gap) + 2;
    points = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        points.push({ gx: x * gap - gap, gy: y * gap - gap, ox: x, oy: y });
      }
    }
  }

  let t = 0;
  function frame() {
    t += reduced ? 0 : 0.014;
    ctx.clearRect(0, 0, W, H);

    // ease mouse
    mouse.x += (mouse.tx - mouse.x) * 0.08;
    mouse.y += (mouse.ty - mouse.y) * 0.08;

    const cx = W * 0.5, cy = H * 0.5;
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      // travelling wave based on distance from centre + grid coords
      const dxc = p.gx - cx, dyc = p.gy - cy;
      const dist = Math.sqrt(dxc * dxc + dyc * dyc);
      const wave = Math.sin(dist * 0.012 - t * 1.6) + Math.sin(p.ox * 0.5 + t) * 0.5 + Math.cos(p.oy * 0.45 - t * 0.8) * 0.5;

      // mouse warp
      const mdx = p.gx - mouse.x, mdy = p.gy - mouse.y;
      const md = Math.sqrt(mdx * mdx + mdy * mdy);
      const warp = Math.max(0, 1 - md / 260);
      const push = warp * warp * 46;
      const ang = Math.atan2(mdy, mdx);

      const z = (wave + 2) / 4; // 0..1 depth
      const px = p.gx + Math.cos(ang) * push + wave * 4;
      const py = p.gy + Math.sin(ang) * push + wave * 6 - warp * 14;

      const size = (0.6 + z * 2.6) * (1 + warp * 1.2);
      const [r, g, b] = mix(Math.min(1, Math.max(0, z * 0.7 + (p.ox / cols) * 0.3)));
      const alpha = 0.18 + z * 0.6 + warp * 0.3;

      ctx.beginPath();
      ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.tx = e.clientX - rect.left;
    mouse.ty = e.clientY - rect.top;
  }, { passive: true });
  window.addEventListener('pointerleave', () => { mouse.tx = -9999; mouse.ty = -9999; });

  resize();
  requestAnimationFrame(frame);
})();
