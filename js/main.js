/* ============================================================
   PARALLAX — interaction layer
   Lenis smooth scroll · GSAP/ScrollTrigger · preloader ·
   custom cursor · magnetic CTAs · content injection.
   ============================================================ */
(function () {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- DATA ---------- */
  const EXPERIENCES = [
    { name: 'Immersive Rooms', meta: 'Floor 0 · 25 min', desc: 'Walk into chambers where the walls breathe and depth dissolves — mirror-infinity halls and forced-perspective architecture you can step inside.' },
    { name: 'Interactive Installations', meta: 'Hangar B · open', desc: 'Sculptures that read your motion and rearrange themselves. The artwork only completes when a body enters the field.' },
    { name: 'Digital Art', meta: 'Screen Wing · open', desc: 'Real-time generative canvases — moiré, flow fields and shader illusions rendered live to a 20-metre LED wall.' },
    { name: 'Projection Mapping', meta: 'Park façade · nightly', desc: 'After dark, the park architecture is repainted in light. Surfaces fold, melt and reopen in impossible geometry.' },
    { name: 'Optical Illusion Gallery', meta: 'Main Hall · open', desc: 'A curated museum of classic and contemporary perceptual tricks — Op-art, anamorphosis, after-images and the Ames room.' },
    { name: 'Workshops', meta: 'Lab · ticketed', desc: 'Hands-on sessions in the science of seeing: build your own thaumatrope, stereogram or zoetrope with resident artists.' },
    { name: 'Live Performances', meta: 'Stage P · evenings', desc: 'Audio-reactive light shows and bodies-in-illusion choreography where dancers vanish and multiply on stage.' }
  ];

  const SCHEDULE = {
    'Fri 21': [
      { t: '12:00', n: 'Gates Open', g: 'Entry' },
      { t: '13:30', n: 'Perception 101 — Opening Talk', g: 'Talk' },
      { t: '15:00', n: 'Build-a-Zoetrope Workshop', g: 'Workshop' },
      { t: '18:00', n: 'Moiré Live — Generative Set', g: 'Digital Art' },
      { t: '21:00', n: 'Projection Mapping Premiere', g: 'After Dark' }
    ],
    'Sat 22': [
      { t: '11:00', n: 'Gates Open', g: 'Entry' },
      { t: '12:30', n: 'The Ames Room — Guided Walk', g: 'Gallery' },
      { t: '14:00', n: 'Stereograms & The Brain', g: 'Talk' },
      { t: '17:00', n: 'Bodies in Illusion — Dance', g: 'Performance' },
      { t: '22:00', n: 'After-Image — Night Rave', g: 'After Dark' }
    ],
    'Sun 23': [
      { t: '11:00', n: 'Gates Open', g: 'Entry' },
      { t: '12:00', n: 'Anamorphosis Masterclass', g: 'Workshop' },
      { t: '15:00', n: 'Flow Fields — Code Session', g: 'Digital Art' },
      { t: '18:30', n: 'Closing Light Choir', g: 'Performance' },
      { t: '20:00', n: 'Field Collapse — Finale', g: 'After Dark' }
    ]
  };

  const TICKETS = [
    { name: 'Day Pass', price: '₪149', unit: '/ day', feat: false, badge: '', list: ['One-day entry', 'Optical Illusion Gallery', 'All open installations', 'Projection mapping (nightly)'] },
    { name: 'Full Festival', price: '₪349', unit: '/ 3 days', feat: true, badge: 'Most chosen', list: ['All three days', 'Everything in Day Pass', 'Priority workshop booking', 'Reserved performance seating', 'Festival tote + ticket print'] },
    { name: 'Insider', price: '₪599', unit: '/ 3 days', feat: false, badge: 'Limited', list: ['Everything in Full Festival', 'Backstage lab tours', 'Meet the resident artists', 'Early after-dark access', 'Signed poster set'] }
  ];

  // Festival capsule. Swap images / names / prices here, or set soon:true
  // for an unrevealed item (shows a "Coming soon" placeholder tile).
  const MERCH = [
    { img: 'assets/bag.jpg', name: 'Chromatic Tote', price: '₪89', tag: 'Accessory' },
    { img: 'assets/poster-4.png', name: 'Afterimage Print', price: '₪120', tag: 'Art Print' },
    { img: 'assets/poster-1.png', name: 'Particle Wave Print', price: '₪120', tag: 'Art Print' },
    { img: 'assets/poster-3.png', name: 'Op-Art Print', price: '₪120', tag: 'Art Print' },
    { img: 'assets/keychain.jpg', name: 'Keychain', price: '₪45', tag: 'Accessory' },
    { img: 'assets/drawstring-bag.jpg', name: 'Drawstring Bag', price: '₪79', tag: 'Bag' },
    { name: 'PARALLAX Tee', price: 'Soon', tag: 'Apparel', soon: true },
    { name: 'Lenticular Cap', price: 'Soon', tag: 'Apparel', soon: true },
    { name: 'Anaglyph Glasses', price: 'Soon', tag: 'Optics', soon: true },
    { name: 'Mystery Drop', price: 'Soon', tag: '???', soon: true }
  ];

  // Gallery is now a curated exhibition of generative installations only.
  // The artworks are the p5.js sketches injected by js/sketches.js — no static
  // poster/mockup/merch/placeholder images here anymore.
  const GALLERY = [];

  /* ---------- INJECT ---------- */
  function inject() {
    // experiences
    const expList = $('#expList');
    if (expList) {
      EXPERIENCES.forEach((e, i) => {
        const card = document.createElement('article');
        card.className = 'exp-card';
        card.innerHTML = `
          <span class="exp-card__glow"></span>
          <span class="exp-card__num">0${i + 1}</span>
          <h3 class="exp-card__name">${e.name}</h3>
          <span class="exp-card__meta">${e.meta}</span>
          <p class="exp-card__desc">${e.desc}</p>`;
        card.addEventListener('pointermove', (ev) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
        });
        expList.appendChild(card);
      });
    }

    // schedule
    const tabs = $('#schedTabs'), body = $('#schedBody');
    const days = Object.keys(SCHEDULE);
    function renderDay(day) {
      body.innerHTML = '';
      SCHEDULE[day].forEach((r) => {
        const row = document.createElement('div');
        row.className = 'sched__row';
        row.innerHTML = `<span class="sched__time">${r.t}</span><span class="sched__name">${r.n}</span><span class="sched__tag">${r.g}</span>`;
        body.appendChild(row);
      });
      if (!reduced && window.gsap) {
        gsap.fromTo('.sched__row', { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.6, ease: 'power3.out' });
      }
    }
    if (tabs && body) {
      days.forEach((d, i) => {
        const b = document.createElement('button');
        b.className = 'sched__tab' + (i === 0 ? ' is-active' : '');
        b.textContent = d;
        b.setAttribute('role', 'tab');
        b.addEventListener('click', () => {
          $$('.sched__tab').forEach(t => t.classList.remove('is-active'));
          b.classList.add('is-active');
          renderDay(d);
        });
        tabs.appendChild(b);
      });
      renderDay(days[0]);
    }

    // tickets
    const tg = $('#ticketsGrid');
    if (tg) {
      TICKETS.forEach((t) => {
        const card = document.createElement('article');
        card.className = 'tk' + (t.feat ? ' tk--feat' : '');
        card.innerHTML = `
          ${t.badge ? `<span class="tk__badge">${t.badge}</span>` : ''}
          <h3 class="tk__name">${t.name}</h3>
          <div class="tk__price">${t.price}<small>${t.unit}</small></div>
          <ul class="tk__list">${t.list.map(li => `<li>${li}</li>`).join('')}</ul>
          <a href="#" class="tk__cta magnetic">Select ${t.name}</a>`;
        tg.appendChild(card);
      });
    }

    // merch
    const mg = $('#merchGrid');
    if (mg) {
      MERCH.forEach((m) => {
        const card = document.createElement('article');
        card.className = 'm-card' + (m.soon ? ' m-card--soon' : '');
        const media = m.soon
          ? `<div class="m-card__soon"><span>Coming soon</span></div>`
          : `<img src="${m.img}" alt="${m.name}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'m-card__soon',innerHTML:'<span>Image pending</span>'}))" />`;
        card.innerHTML = `
          <div class="m-card__media">${media}<span class="m-card__tag">${m.tag}</span></div>
          <div class="m-card__row"><span class="m-card__name">${m.name}</span><span class="m-card__price">${m.price}</span></div>
          <a href="#" class="m-card__btn magnetic">${m.soon ? 'Notify me' : 'Add to cart'}</a>`;
        mg.appendChild(card);
      });
    }

    // gallery
    const gg = $('#galleryGrid');
    if (gg) {
      GALLERY.forEach((g) => {
        const fig = document.createElement('figure');
        fig.className = 'g-item ' + g.cls;
        fig.setAttribute('data-cap', g.cap);
        fig.setAttribute('data-parallax', '');
        fig.innerHTML = `<img src="${g.src}" alt="${g.cap}" loading="lazy" />`;
        gg.appendChild(fig);
      });
    }
  }

  /* ---------- PRELOADER ---------- */
  function preloader(done) {
    const loader = $('#loader'), pct = $('#loaderPct'), bar = $('#loader .loader__bar span');
    if (!loader) { done(); return; }
    let p = 0;
    const tick = () => {
      p += Math.random() * 18 + 6;
      if (p >= 100) p = 100;
      if (pct) pct.textContent = String(Math.floor(p)).padStart(3, '0');
      if (bar) bar.style.width = p + '%';
      if (p < 100) { setTimeout(tick, 120); }
      else {
        setTimeout(() => {
          loader.classList.add('is-done');
          done();
          setTimeout(() => loader.remove(), 1100);
        }, 350);
      }
    };
    if (reduced) { loader.remove(); done(); } else { tick(); }
  }

  /* ---------- CUSTOM CURSOR + MAGNETIC ---------- */
  function cursor() {
    if (window.matchMedia('(hover:none)').matches || reduced) return;
    const cur = $('.cursor');
    if (!cur) return;
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    window.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    window.addEventListener('pointerdown', () => cur.classList.add('is-down'));
    window.addEventListener('pointerup', () => cur.classList.remove('is-down'));
    const loop = () => { cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); };
    loop();
    document.addEventListener('pointerover', (e) => {
      if (e.target.closest('a,button,.exp-card,.g-item,.sched__tab,input')) cur.classList.add('is-hover');
    });
    document.addEventListener('pointerout', (e) => {
      if (e.target.closest('a,button,.exp-card,.g-item,.sched__tab,input')) cur.classList.remove('is-hover');
    });

    // magnetic
    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${x * 0.3}px,${y * 0.4}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- LENIS + GSAP ---------- */
  function motion() {
    let lenis = null;
    if (window.Lenis && !reduced) {
      lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
      lenis.on('scroll', () => { if (window.ScrollTrigger) ScrollTrigger.update(); });
      function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
      document.documentElement.classList.add('lenis');
    }

    // anchor links via lenis
    $$('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (id.length < 2) return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        closeMenu();
        if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.3 });
        else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      });
    });

    // scroll progress rail
    const rail = $('#scrollRail');
    const onScroll = () => {
      const h = document.documentElement;
      const p = h.scrollTop / (h.scrollHeight - h.clientHeight);
      if (rail) rail.style.width = (p * 100) + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (!window.gsap) { $$('.reveal-up').forEach(e => { e.style.opacity = 1; e.style.transform = 'none'; }); return; }
    gsap.registerPlugin(ScrollTrigger);

    if (reduced) {
      gsap.set('.reveal-up', { opacity: 1, y: 0 });
      return;
    }

    // hero intro
    gsap.set('.hero__word', { yPercent: 120 });
    const tl = gsap.timeline({ delay: 0.15 });
    tl.to('.hero__word', { yPercent: 0, duration: 1.1, stagger: 0.12, ease: 'power4.out' })
      .from('.hero__eyebrow', { y: 20, opacity: 0, duration: 0.7 }, '-=0.6')
      .to('.hero__tag, .hero__actions, .hero__meta-block', { y: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, '-=0.4');

    // generic reveal-up
    $$('.reveal-up').forEach((el) => {
      if (el.closest('.hero')) { gsap.set(el, { opacity: 1, y: 0 }); return; }
      gsap.to(el, {
        y: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });

    // about headline lines
    $$('.reveal-line').forEach((line) => {
      gsap.from(line.firstElementChild || line, {
        yPercent: 110, duration: 1, ease: 'power4.out',
        scrollTrigger: { trigger: line, start: 'top 90%' }
      });
    });

    // hero parallax on scroll
    gsap.to('.hero__canvas', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__content', { yPercent: -14, opacity: 0.25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // about illusion rotate + drift
    gsap.to('#aboutIllusion', { rotation: 90, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });

    // stat counters
    $$('.stat__n').forEach((el) => {
      const end = parseInt(el.dataset.count, 10) || 0;
      const obj = { v: 0 };
      ScrollTrigger.create({
        trigger: el, start: 'top 90%', once: true,
        onEnter: () => gsap.to(obj, { v: end, duration: 1.6, ease: 'power2.out', onUpdate: () => { el.textContent = Math.floor(obj.v); } })
      });
    });

    // experiences cards rise
    $$('.exp-card').forEach((card) => {
      gsap.from(card, { y: 40, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 92%' } });
    });

    // gallery parallax + reveal
    $$('[data-parallax]').forEach((item) => {
      const img = item.querySelector('img');
      gsap.fromTo(item, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: item, start: 'top 92%' } });
      if (img) gsap.fromTo(img, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // merch + tickets stagger — opacity ONLY (no transform), so a re-triggered
    // reveal can never leave a card offset/raised; equal height comes from the
    // grid's align-items:stretch and the :hover lift stays free to use transform
    ScrollTrigger.batch('.m-card', { start: 'top 92%', onEnter: (b) => gsap.fromTo(b, { opacity: 0 }, { opacity: 1, stagger: 0.08, duration: 0.6, ease: 'power2.out', overwrite: true }) });
    ScrollTrigger.batch('.tk', { start: 'top 90%', onEnter: (b) => gsap.fromTo(b, { opacity: 0 }, { opacity: 1, stagger: 0.1, duration: 0.7, ease: 'power2.out', overwrite: true }) });
  }

  /* ---------- NAV ---------- */
  function closeMenu() { const nav = $('#nav'), burger = $('#burger'); if (nav) nav.classList.remove('is-open'); if (burger) burger.setAttribute('aria-expanded', 'false'); }
  function nav() {
    const nav = $('#nav'), burger = $('#burger');
    if (burger) burger.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
    });
    let last = 0;
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (!nav.classList.contains('is-open')) {
        if (y > last && y > 600) nav.classList.add('is-hidden');
        else nav.classList.remove('is-hidden');
      }
      last = y;
    }, { passive: true });
  }

  /* ---------- NEWSLETTER ---------- */
  function newsletter() {
    const form = $('#newsForm'), msg = $('#newsMsg');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      if (input.checkValidity()) {
        msg.textContent = '◍ You\'re in. Watch your inbox — don\'t trust your eyes.';
        input.value = '';
      } else {
        msg.textContent = 'Please enter a valid email.';
      }
    });
  }

  /* ---------- BOOT ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    inject();
    cursor();
    nav();
    newsletter();
    preloader(() => {
      motion();
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });
})();
