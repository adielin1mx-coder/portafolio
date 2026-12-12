/* Portafolio · Tinta y sello — v5: impacto visual.
   1) Transición de tinta al saltar entre secciones  2) Modo noche con sello (View Transitions)
   3) Salpicaduras de tinta al hacer clic  4) Sesgo de títulos según la velocidad del scroll.
   Todo es transform/opacity/clip-path de corta duración y respeta "reducir movimiento". */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const A = window.anime;

  /* Mancha de tinta como polígono irregular: mismo número de puntos en cada fotograma para que se interpole. */
  const N = 96;
  const jit = () => {
    // borde orgánico: suma de ondas (lóbulos grandes + gotas pequeñas), no ruido por punto
    const f = [3, 5, 9, 17].map(n => [n, Math.random() * 6.28, Math.random()]);
    return Array.from({ length: N }, (_, i) => {
      const a = i / N * Math.PI * 2;
      return 1 + f.reduce((s, [n, ph, w], k) => s + Math.sin(a * n + ph) * w * [.09, .06, .035, .02][k], 0);
    });
  };
  const blob = (cx, cy, r, j) => 'polygon(' + j.map((k, i) => {
    const a = i / N * Math.PI * 2;
    return `${(cx + Math.cos(a) * r * k).toFixed(1)}px ${(cy + Math.sin(a) * r * k).toFixed(1)}px`;
  }).join(',') + ')';
  const cover = (x, y) => Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 1.3;

  /* ---------- 2) Modo noche ---------- */
  const btn = $('.theme'), meta = $('meta[name="theme-color"]');
  const paint = dark => {
    html.classList.toggle('dark', dark);
    btn.setAttribute('aria-pressed', dark);
    btn.setAttribute('aria-label', dark ? 'Modo día' : 'Modo noche');
    btn.firstElementChild.textContent = dark ? '日' : '月';
    meta && meta.setAttribute('content', dark ? '#1A1814' : '#F6F2E8');
    try { localStorage.setItem('ian-tema', dark ? 'noche' : 'dia'); } catch (e) {}
  };
  paint(html.classList.contains('dark'));
  btn.addEventListener('click', () => {
    const dark = !html.classList.contains('dark');
    if (reduce || !document.startViewTransition) return paint(dark);
    const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = cover(x, y);
    const t = document.startViewTransition(() => paint(dark));
    t.ready.then(() => html.animate(
      { clipPath: [blob(x, y, 0, jit()), blob(x, y, R * .22, jit()), blob(x, y, R, jit())] },
      { duration: 1000, easing: 'cubic-bezier(.65,0,.25,1)', pseudoElement: '::view-transition-new(root)' }
    )).catch(() => {});
    if (A) A.animate(btn, { rotate: [0, 360], scale: [1, .7, 1.15, 1], duration: 900, ease: 'outBack(1.6)' });
  });

  if (reduce) return;

  /* ---------- 1) Transición de tinta entre secciones ---------- */
  const wipe = document.createElement('div');
  wipe.className = 'wipe'; wipe.setAttribute('aria-hidden', 'true');
  wipe.innerHTML = '<div class="w-seal"><span></span></div><p class="w-t"></p>';
  document.body.appendChild(wipe);
  const seal = $('.w-seal', wipe), sk = $('span', wipe), st = $('.w-t', wipe);
  let busy = false;
  const name = (el, a) => el.id === 'inicio' ? 'Inicio' : (($(`.nav ul a[href="#${el.id}"]`) || a).textContent.trim() || 'Inicio');

  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.matches('.skip') || a.closest('.intro') || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    const href = a.getAttribute('href'); if (href.length < 2) return;
    const el = document.getElementById(href.slice(1)); if (!el) return;
    e.preventDefault(); e.stopPropagation();
    if (busy) return; busy = true;

    const x = e.clientX || innerWidth / 2, y = e.clientY || 40, R = cover(x, y);
    const cx = innerWidth / 2, cy = innerHeight / 2, R2 = cover(cx, cy);
    sk.textContent = el.dataset.k || '道'; st.textContent = name(el, a);
    wipe.classList.add('on');
    const grow = wipe.animate({ clipPath: [blob(x, y, 0, jit()), blob(x, y, R * .3, jit()), blob(x, y, R, jit())] },
      { duration: 620, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' });
    seal.animate([{ transform: 'scale(2.4) rotate(-25deg)', opacity: 0 }, { transform: 'scale(.92) rotate(4deg)', opacity: 1, offset: .7 }, { transform: 'scale(1) rotate(0)', opacity: 1 }],
      { duration: 420, delay: 380, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'both' });
    st.animate([{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, delay: 520, easing: 'ease-out', fill: 'both' });

    grow.finished.then(() => {
      // salto instantáneo bajo la tinta
      const top = href === '#inicio' ? 0 : el.getBoundingClientRect().top + scrollY - 70;
      const prev = html.style.scrollBehavior; html.style.scrollBehavior = 'auto';
      scrollTo(0, top); html.style.scrollBehavior = prev;
      history.replaceState(null, '', href);
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
      setTimeout(() => {
        const out = wipe.animate({ clipPath: [blob(cx, cy, R2, jit()), blob(cx, cy, R2 * .25, jit()), blob(cx, cy, 0, jit())] },
          { duration: 700, easing: 'cubic-bezier(.6,0,.35,1)', fill: 'forwards' });
        seal.animate([{ transform: 'scale(1) rotate(0)', opacity: 1 }, { transform: 'scale(.2) rotate(40deg)', opacity: 0 }], { duration: 520, delay: 160, easing: 'ease-in', fill: 'forwards' });
        st.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
        out.finished.then(() => { wipe.classList.remove('on'); wipe.getAnimations({ subtree: true }).forEach(k => k.cancel()); busy = false; });
      }, 380);
    });
  }, true);

  /* ---------- 3) Salpicaduras de tinta al hacer clic (escritorio) ---------- */
  if (fine && A) {
    const { animate, utils } = A;
    document.addEventListener('pointerdown', e => {
      if (e.button || e.target.closest('input, textarea, select, .wipe')) return;
      const box = document.createElement('div'); box.className = 'salp'; box.style.translate = `${e.clientX}px ${e.clientY}px`;
      const n = 8, dots = [];
      const core = document.createElement('i'); core.className = 'c'; box.appendChild(core);
      for (let i = 0; i < n; i++) { const d = document.createElement('i'); if (i === 0) d.className = 'r'; box.appendChild(d); dots.push(d); }
      document.body.appendChild(box);
      animate(core, { scale: [0, 1.7], opacity: { from: .9, to: 0, ease: 'inQuad' }, duration: 700, ease: 'outCirc' });
      dots.forEach((d, i) => {
        const a = (i / n) * Math.PI * 2 + utils.random(-.35, .35), dist = utils.random(30, 80), s = utils.random(.6, 1.5);
        animate(d, { translateX: [0, Math.cos(a) * dist], translateY: [0, Math.sin(a) * dist + 14], scale: [s, s * .3], opacity: { from: 1, to: 0, delay: 260, duration: 520, ease: 'inQuad' }, duration: utils.random(620, 820), ease: 'outCirc' });
      });
      setTimeout(() => box.remove(), 1000);
    });
  }

  /* ---------- 4) Títulos que se inclinan con la velocidad del scroll ---------- */
  const skewed = $$('.head, .band');
  let last = scrollY, vel = 0, cur = 0, raf = 0;
  const tick = () => {
    vel *= .86;
    cur += (Math.max(-7, Math.min(7, vel * .35)) - cur) * .14;
    const v = Math.abs(cur) < .02 ? 0 : cur;
    skewed.forEach(el => { el.style.transform = v ? `skewY(${v.toFixed(2)}deg)` : ''; });
    raf = (Math.abs(vel) > .05 || v) ? requestAnimationFrame(tick) : 0;
  };
  addEventListener('scroll', () => {
    const d = scrollY - last; last = scrollY;
    if (Math.abs(d) > 400) return; // saltos (transición, anclas) no cuentan
    vel = d;
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });
})();
