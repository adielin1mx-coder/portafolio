/* Portafolio · Tinta y sello — v2
   Rendimiento: nada con filtro SVG se redibuja por cuadro; cada pieza que se mueve es su propia capa
   (transform/opacity). En <svg> externos se usa translateX/Y y px calculados (no x/y ni vw/vh). */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const root = document.documentElement;
  const narrow = () => innerWidth < 700;
  const fine = matchMedia('(pointer: fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Navegación ---------- */
  const nav = $('.nav'), links = $$('.nav ul a');
  const onScrollNav = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScrollNav, { passive: true }); onScrollNav();
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => { const on = a.getAttribute('href') === '#' + e.target.id; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); if (on) { const ul = a.closest('ul'); ul.scrollTo({ left: a.parentElement.offsetLeft - 16, behavior: 'smooth' }); } });
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* ---------- Cerdas de pincel: cada trazo .draw se vuelve 3–7 trazos finos desplazados ---------- */
  let seed = 7; const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
  $$('path.draw').forEach(p => {
    const w = +p.getAttribute('stroke-width') || 8, n = +(p.dataset.n || 4) - (narrow() ? 1 : 0);
    const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'bristles');
    for (let k = 0; k < n; k++) {
      const c = document.createElementNS(NS, 'path');
      c.setAttribute('d', p.getAttribute('d'));
      c.setAttribute('stroke-width', (k === 0 ? w * .62 : w * rnd(.18, .4)).toFixed(1));
      if (k) c.setAttribute('transform', `translate(${rnd(-w * .3, w * .3).toFixed(1)} ${rnd(-w * .3, w * .3).toFixed(1)})`);
      c.setAttribute('opacity', (k ? rnd(.7, 1) : 1).toFixed(2));
      g.appendChild(c);
    }
    p.replaceWith(g);
  });

  /* ---------- Gota de tinta (se usa en los pétalos a la deriva) ---------- */
  const ART = {
    gota: `<path d="M50 4 C66 38 80 54 80 70 A30 30 0 0 1 20 70 C20 54 34 38 50 4Z" fill="#141414"/><path d="M33 68 Q33 53 43 43" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="37" cy="79" r="3" fill="#fff" opacity=".4"/>`,
  };

  /* ---------- Pétalos a la deriva ---------- */
  const drift = $('.drift');
  const DRIFT = narrow() ? 3 : 7;
  for (let i = 0; i < DRIFT; i++) {
    const el = document.createElement('i');
    const s = rnd(18, 34);
    el.style.cssText = `width:${s}px;left:${rnd(2, 96)}%;top:${rnd(5, 95)}%`;
    el.innerHTML = `<svg viewBox="0 0 100 100">${i % 3 ? '<path d="M50 92 C18 66 22 30 40 14 L50 30 L60 14 C78 30 82 66 50 92Z" fill="#C8102E" opacity=".7"/>' : ART.gota}</svg>`;
    drift.appendChild(el);
  }

  if (reduce || !window.anime) { root.classList.remove('con-intro'); return; }
  const { animate, onScroll, stagger, createTimeline, createDrawable, createAnimatable, splitText, utils } = anime;
  const vw = n => innerWidth * n / 100, vh = n => innerHeight * n / 100;
  const S = .5;
  const when = (target, enter = 'bottom top', leave = 'center center') => onScroll({ target, enter, leave, sync: S });
  const drawOf = el => createDrawable(el.matches('.bristles') ? [...el.children] : [...el.querySelectorAll('.bristles path')]);

  /* ---------- Hero: coreografía de scroll ---------- */
  const hero = createTimeline({ autoplay: onScroll({ target: '#inicio', enter: 'top top', leave: 'bottom bottom', sync: .5 }), defaults: { ease: 'linear' } });
  hero.add('.hint', { opacity: [1, 0], translateY: [0, 12], duration: 80 }, 0);
  hero.add('.mt3', { translateY: [0, vh(3)], duration: 1000 }, 0)
    .add('.mt2', { translateY: [0, vh(7)], duration: 1000 }, 0)
    .add('.mt1', { translateY: [0, vh(12)], duration: 1000 }, 0)
    .add('.bamboo', { scaleY: [0, 1], duration: 450, ease: 'outQuad' }, 50)
    .add('.leaves path', { scale: [0, 1.15, 1], opacity: [0, 1], duration: 260, delay: stagger(50) }, 380)
    .add(drawOf($('.enso .bristles')), { draw: ['0 0', '0 1'], duration: 520, delay: stagger(25), ease: 'inOutSine' }, 220)
    .add('.enso', { rotate: [-30, 18], scale: [.85, 1.05], duration: 1000 }, 0)
    .add('.birds', { translateX: [0, vw(-26)], translateY: [0, vh(-9)], duration: 1000 }, 0)
    .add('.bird', { scaleY: [1, -.6, 1, -.6, 1], duration: 1000, delay: stagger(60) }, 0)
    .add('.title', { translateY: [0, vh(-10)], opacity: [1, 1, .12], duration: 1000 }, 0);
  $$('.leaves path').forEach(l => { l.style.transformBox = 'fill-box'; l.style.transformOrigin = 'center'; });

  // 道 se pinta trazo a trazo dentro del ensō
  $$('.kanji .bristles').forEach((g, i) => hero.add(drawOf(g), { draw: ['0 0', '0 1'], duration: 70, delay: stagger(8), ease: 'inOutSine' }, 80 + i * 50));
  hero.add('.kanji', { scale: [.9, 1.02], duration: 1000 }, 0);
  // manchas de tinta que florecen en el papel, una tras otra
  $$('.bl').forEach((b, i) => hero.add(b, { scale: [0, 1], rotate: [-25, 0], opacity: [0, narrow() ? .08 : .1], duration: 320, ease: 'outQuad' }, 100 + i * 190));
  // niebla que se desliza entre las montañas
  hero.add('.m1', { translateX: [0, vw(14)], duration: 1000 }, 0)
    .add('.m2', { translateX: [0, vw(-18)], duration: 1000 }, 0)
    .add('.m3', { translateX: [0, vw(22)], duration: 1000 }, 0);
  // la rama de ciruelo crece y sus flores se abren una a una
  if (!narrow()) {
    hero.add(drawOf($('.plum-h')), { draw: ['0 0', '0 1'], duration: 300, delay: stagger(15), ease: 'inOutSine' }, 420)
      .add('.h-blossom', { scale: [0, 1.4, 1], rotate: [0, 90], duration: 220, delay: stagger(45), ease: 'outBack(2)' }, 660);
  }

  /* ---------- Nombre escrito letra por letra ---------- */
  const name = splitText('h1', { words: true, chars: { class: 'ch' } });
  name.chars.forEach(c => { c.style.display = 'inline-block'; });
  const writeName = () => {
    animate(name.chars, { opacity: [0, 1], translateY: [34, 0], rotate: [-14, 0], scale: [1.4, 1], delay: stagger(42), duration: 700, ease: 'outBack(1.6)' });
    animate(['.kicker', '.role', '.cta .btn'], { opacity: [0, 1], translateY: [24, 0], delay: stagger(90, { start: 500 }), duration: 700, ease: 'outQuad' });
    // los tres sellos de áreas se estampan en orden
    animate('.areas li', { opacity: [0, 1], delay: stagger(260, { start: 900 }), duration: 300, ease: 'outQuad' });
    animate('.a-seal', { scale: [2.6, 1], rotate: [-40, -4], delay: stagger(260, { start: 900 }), duration: 650, ease: 'outBack(1.7)' });
  };

  /* ---------- Intro de tinta: gota → mancha → sello que vuela a su lugar ---------- */
  const intro = $('.intro');
  if (root.classList.contains('con-intro')) {
    utils.set(name.chars, { opacity: 0 });
    utils.set(['.kicker', '.role', '.cta .btn', '.areas li'], { opacity: 0 });
    // mancha irregular
    let d = ''; const N = 40;
    for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, r = 80 + Math.sin(i * 1.7) * 6 + Math.cos(i * 3.1) * 5; d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); }
    $('.blot-path').setAttribute('d', d + 'Z');
    $('.splat').innerHTML = Array.from({ length: 9 }, (_, i) => { const a = i * 40 + 10, r = 92 + (i % 3) * 8; return `<circle cx="${(Math.cos(a * Math.PI / 180) * r).toFixed(1)}" cy="${(Math.sin(a * Math.PI / 180) * r).toFixed(1)}" r="${4 + (i % 4) * 2}"/>`; }).join('');
    const cover = Math.hypot(innerWidth, innerHeight) / 150; // escala para cubrir la pantalla
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      try { sessionStorage.setItem('ian-intro', '1'); } catch (e) { /* sin almacenamiento: la intro saldrá otra vez */ }
      const seal = $('.i-seal'), target = $('.hanko');
      target.style.opacity = '1';
      const a = seal.getBoundingClientRect(), b = target.getBoundingClientRect();
      utils.set(target, { opacity: 0 });
      const out = createTimeline({ onComplete: () => { root.classList.remove('con-intro'); target.style.opacity = ''; utils.set(target, { opacity: 1 }); } });
      out.add('.i-blot', { scale: [cover, 0], duration: 650, ease: 'inQuad' }, 0)
        .add(intro, { backgroundColor: ['rgba(246,242,232,0)', 'rgba(246,242,232,0)'], duration: 1 }, 0)
        .add(seal, { translateX: b.left + b.width / 2 - (a.left + a.width / 2), translateY: b.top + b.height / 2 - (a.top + a.height / 2), scale: b.width / a.width, rotate: -4, duration: 800, ease: 'inOutQuart' }, 250)
        .call(writeName, 450);
    };
    const tl = createTimeline({ onComplete: finish });
    tl.add('.i-drop', { translateY: [-vh(60), 0], scaleY: [1.3, 1], duration: 650, ease: 'inQuad' }, 0)
      .add('.i-drop', { scaleX: [1, 1.8], scaleY: [1, .2], opacity: [1, 0], duration: 160, ease: 'outQuad' }, 650)
      .add('.i-blot', { scale: [0, 1, cover], duration: 900, ease: 'inOutCubic' }, 640)
      .add(intro, { backgroundColor: ['#F6F2E8', 'rgba(246,242,232,0)'], duration: 1 }, 1300)
      .add('.i-seal', { opacity: [0, 1], scale: [3.2, .92, 1], rotate: [-25, 6, -3], duration: 700, ease: 'outBack(1.4)' }, 1350);
    const skip = () => { tl.pause(); utils.set('.i-blot', { scale: cover }); utils.set(intro, { backgroundColor: 'rgba(0,0,0,0)' }); utils.set('.i-seal', { opacity: 1, scale: 1, rotate: -3 }); utils.set('.i-drop', { opacity: 0 }); finish(); };
    $('.skip-intro').addEventListener('click', skip);
    addEventListener('keydown', e => { if (e.key === 'Escape') skip(); });
  } else {
    writeName();
  }

  /* ---------- Encabezados: letras que suben, kanji y pincelada ---------- */
  $$('.head').forEach(h => {
    const t = splitText(h.querySelector('h2'), { words: true, chars: { class: 'ch' } });
    t.chars.forEach(c => { c.style.display = 'inline-block'; });
    animate(t.chars, { translateY: [60, 0], rotate: [18, 0], opacity: [0, 1], delay: stagger(22), ease: 'outBack(1.8)', autoplay: when(h) });
    animate(h.querySelector('.k'), { translateX: [120, 0], rotate: [35, 0], scale: [.5, 1], ease: 'outBack', autoplay: when(h, 'bottom top', 'top top') });
    const u = h.querySelector('.under .bristles');
    if (u) animate(drawOf(u), { draw: ['0 0', '0 1'], delay: stagger(30), ease: 'inOutSine', autoplay: when(h) });
  });

  /* ---------- Pétalos: cada uno con su velocidad a lo largo de toda la página ---------- */
  const docH = () => document.documentElement.scrollHeight;
  $$('.drift i').forEach((p, i) => {
    animate(p, { translateY: [vh(40), -vh(60 + i * 18)], translateX: [0, (i % 2 ? 1 : -1) * vw(8)], rotate: [0, (i % 2 ? 1 : -1) * 540], ease: 'linear',
      autoplay: onScroll({ target: 'body', enter: 'top top', leave: 'bottom bottom', sync: .3 }) });
  });

  /* ---------- Sobre mí ---------- */
  animate(drawOf($('.plum')), { draw: ['0 0', '0 1'], ease: 'inOutSine', delay: stagger(30), autoplay: when('#sobre-mi', 'bottom top', 'center center') });
  $$('.blossom').forEach(b => { b.style.transformBox = 'fill-box'; b.style.transformOrigin = 'center'; });
  animate('.blossom', { scale: [0, 1.4, 1], rotate: [0, 90], ease: 'outBack(2)', delay: stagger(80, { from: 'random' }), autoplay: when('#sobre-mi', '80% top', 'center center') });
  animate('.fact', { translateY: [70, 0], rotate: [() => utils.random(-10, 10), 0], opacity: [0, 1], delay: stagger(90), ease: 'outBack(1.8)', autoplay: when('.facts') });
  $$('.fact b[data-n]').forEach(b => animate(b, { innerHTML: [0, +b.dataset.n], modifier: utils.round(+b.dataset.d), ease: 'outQuad', autoplay: when('.facts', 'bottom top', 'center center') }));

  /* ---------- Experiencia: la gota traza la línea; cada puesto se estampa ---------- */
  const tlSync = () => onScroll({ target: '.tl', enter: 'center top', leave: 'center bottom', sync: S });
  animate(createDrawable('.tl-path'), { draw: ['0 0', '0 1'], ease: 'linear', autoplay: tlSync() });
  animate('.tl-drop', { translateY: [0, () => $('.tl').offsetHeight - 20], rotate: [0, 8, -8, 0], ease: 'linear', autoplay: tlSync() });
  $$('.job').forEach(j => {
    animate(j.querySelector('.dot'), { scale: [3, 1], rotate: [45, -6], opacity: [0, 1], ease: 'outBack', autoplay: when(j) });
    animate(j.querySelector('.card'), { translateX: [vw(18), 0], rotate: [4, 0], opacity: [0, 1], ease: 'outBack(1.3)', autoplay: when(j) });
    animate(j.querySelectorAll('li'), { translateX: [40, 0], opacity: [0, 1], delay: stagger(60), ease: 'outQuad', autoplay: when(j, '90% top', 'center center') });
  });

  /* ---------- Banda: avanza con el scroll ---------- */
  animate('.marquee', { translateX: ['0%', '-50%'], ease: 'linear', autoplay: onScroll({ target: '.band', enter: 'bottom top', leave: 'top bottom', sync: S }) });

  /* ---------- Proyectos: caen, se estampan y se inclinan con el puntero ---------- */
  $$('.proj').forEach((p, i) => {
    animate(p, { translateY: [vh(18), 0], rotate: [i % 2 ? 6 : -6, 0], opacity: [0, 1], ease: 'outBack(1.4)', autoplay: when(p, 'bottom top', '60% bottom') });
    animate(p.querySelector('.num'), { scale: [2.6, 1], rotate: [-40, 8], ease: 'outBack', autoplay: when(p, '90% top', '50% bottom') });
    animate(p.querySelectorAll('.chips li'), { translateY: [24, 0], opacity: [0, 1], delay: stagger(60), ease: 'outBack(2)', autoplay: when(p, '90% top', '40% bottom') });
    if (fine) {
      const tilt = createAnimatable(p, { rotateX: 400, rotateY: 400, ease: 'out(3)' });
      p.addEventListener('pointermove', e => { const r = p.getBoundingClientRect(); tilt.rotateY(((e.clientX - r.left) / r.width - .5) * 10); tilt.rotateX(-((e.clientY - r.top) / r.height - .5) * 10); });
      p.addEventListener('pointerleave', () => { tilt.rotateX(0); tilt.rotateY(0); });
    }
  });

  /* ---------- Tecnologías: sellos que se estampan y se pueden arrastrar ---------- */
  $$('.seal-card').forEach(c => {
    animate(c, { translateY: [60, 0], opacity: [0, 1], ease: 'outQuad', autoplay: when(c) });
    animate(c.querySelector('.stamp'), { scale: [3, 1], rotate: [-60, -4], opacity: [0, 1], ease: 'outBack(1.7)', autoplay: when(c, '90% top', 'center center') });
    animate(c.querySelectorAll('.chips li'), { scale: [.4, 1], opacity: [0, 1], delay: stagger(50), ease: 'outBack(2)', autoplay: when(c, '90% top', 'center center') });
    const st = c.querySelector('.stamp');
    let sx = 0, sy = 0, on = false;
    st.addEventListener('pointerdown', e => { on = true; sx = e.clientX; sy = e.clientY; st.setPointerCapture(e.pointerId); });
    st.addEventListener('pointermove', e => { if (on) utils.set(st, { translateX: e.clientX - sx, translateY: e.clientY - sy }); });
    const drop = () => { if (!on) return; on = false; animate(st, { translateX: 0, translateY: 0, duration: 900, ease: 'outElastic(1, .35)' }); };
    st.addEventListener('pointerup', drop); st.addEventListener('pointercancel', drop);
  });

  /* ---------- Flujo: riel horizontal fijado en escritorio; vertical en teléfono ---------- */
  const flow = $('.flow'), rail = $('.rail'), steps = $$('.step');
  if (innerWidth > 900) {
    flow.classList.add('h');
    const travel = () => Math.max(0, rail.scrollWidth - innerWidth);
    flow.style.setProperty('--travel', travel() + 'px');
    const ftl = createTimeline({ autoplay: onScroll({ target: '.pinwrap', enter: 'top top', leave: 'bottom bottom', sync: .6 }), defaults: { ease: 'linear' } });
    ftl.add(rail, { translateX: [0, -travel()], duration: 1000 }, 0)
      .add(drawOf($('.rail-line .bristles')), { draw: ['0 0', '0 1'], duration: 650, delay: stagger(20) }, 0);
    steps.forEach((s, i) => {
      const at = Math.max(0, i * 190 - 120);
      ftl.add(s.querySelector('.n'), { translateY: [-120, 0], rotate: [-25, 0], opacity: [0, 1], duration: 160, ease: 'outBack(2)' }, at)
        .add(s.querySelector('.st'), { scale: [3, 1], rotate: [40, -6], opacity: [0, .95], duration: 140, ease: 'outBack' }, at + 90)
        .add(drawOf(s.querySelector('.under .bristles')), { draw: ['0 0', '0 1'], duration: 180, delay: stagger(10) }, at + 60)
        .add(s.querySelectorAll('p, .chips li'), { translateY: [30, 0], opacity: [0, 1], duration: 160, delay: stagger(15), ease: 'outQuad' }, at + 100);
    });
  } else {
    steps.forEach(s => {
      animate(s.querySelector('.n'), { translateY: [vh(-10), 0], rotate: [-20, 0], opacity: [0, 1], ease: 'outBack(1.8)', autoplay: when(s) });
      animate(drawOf(s.querySelector('.under .bristles')), { draw: ['0 0', '0 1'], delay: stagger(20), ease: 'inOutSine', autoplay: when(s) });
      animate(s.querySelector('.st'), { scale: [3, 1], rotate: [40, -6], opacity: [0, .95], ease: 'outBack', autoplay: when(s) });
      animate(s.querySelectorAll('.chips li'), { translateY: [30, 0], opacity: [0, 1], delay: stagger(80), ease: 'outBack(2)', autoplay: when(s) });
    });
  }

  /* ---------- Formación ---------- */
  animate('.edu .card', { translateY: [70, 0], rotate: [() => utils.random(-4, 4), 0], opacity: [0, 1], delay: stagger(100), ease: 'outBack(1.4)', autoplay: when('.edu') });

  /* ---------- Contacto: firma, sello y salpicadura ---------- */
  animate('.sig', { translateY: [50, 0], rotate: [-8, 0], scale: [.8, 1], opacity: [0, 1], ease: 'outBack', autoplay: when('#contacto', 'bottom top', 'center center') });
  animate(drawOf($('.sig-line .bristles')), { draw: ['0 0', '0 1'], delay: stagger(25), ease: 'inOutSine', autoplay: when('#contacto', '80% top', 'center center') });
  animate('.contact .btn', { translateY: [30, 0], opacity: [0, 1], delay: stagger(70), ease: 'outBack(2)', autoplay: when('.contact .list') });
  const endSync = () => onScroll({ target: '#contacto', enter: 'center top', leave: 'bottom bottom', sync: S });
  animate('.hanko-end', { scale: [2.6, .9, 1], rotate: [-30, 6, -4], opacity: [0, 1, 1], ease: 'outBack', autoplay: endSync() });
  $$('.splash i').forEach((d, i) => {
    const a = i / 10 * Math.PI * 2, r = 46 + (i % 3) * 16;
    animate(d, { translateX: [0, Math.cos(a) * r * 1.6], translateY: [0, Math.sin(a) * r * .7], scale: [0, 0, 1.2, .8], opacity: [0, 0, 1, .9], ease: 'outQuad', autoplay: endSync() });
  });

  /* ---------- Cursor de tinta (escritorio) ---------- */
  if (fine) {
    const cur = createAnimatable('.ink-cursor', { x: 260, y: 260, scale: 300, ease: 'out(3)' });
    addEventListener('pointermove', e => { cur.x(e.clientX); cur.y(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', e => cur.scale(e.target.closest('a, button, .stamp, .proj') ? 2.6 : 1));
  }
})();
