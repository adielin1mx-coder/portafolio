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

  /* ---------- Objetos de tinta (pila → flotando en 3 planos) ---------- */
  const K = 'stroke="#141414" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"';
  const ART = {
    fude: `<path d="M50 9 C40 -2 30 10 44 11" fill="none" stroke="#C8102E" stroke-width="3"/><rect x="43" y="8" width="14" height="56" rx="6" fill="#D8B27A" ${K}/><path d="M43 25h14M43 45h14" stroke="#8A5A2B" stroke-width="3"/><path d="M47.5 13v46" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" stroke-linecap="round"/><rect x="41" y="62" width="18" height="8" rx="2" fill="#C9A040" ${K}/><path d="M41 70 C40 82 46 92 50 99 C54 92 60 82 59 70Z" fill="#F3EAD7" ${K}/><path d="M43.5 82 C46 90 48 95 50 99 C52 95 54 90 56.5 82 Q50 87 43.5 82Z" fill="#141414"/>`,
    sumi: `<rect x="32" y="6" width="36" height="88" rx="8" fill="#2B2B2B" ${K}/><path d="M35 86 Q50 96 65 86" fill="none" stroke="#5a5a5a" stroke-width="3"/><rect x="39" y="22" width="22" height="46" rx="3" fill="#C9A040" ${K}/><text x="50" y="53" text-anchor="middle" font-family="Yuji Syuku, serif" font-size="19" fill="#141414">墨</text><path d="M37 13v66" stroke="#fff" stroke-opacity=".2" stroke-width="3" stroke-linecap="round"/>`,
    suzuri: `<path d="M8 40 v30 a16 16 0 0 0 16 16 h52 a16 16 0 0 0 16 -16 V40" fill="#1f1f1f" ${K}/><rect x="8" y="16" width="84" height="56" rx="15" fill="#3D3D3D" ${K}/><path d="M22 27 h56 a7 7 0 0 1 7 7 v5 H15 v-5 a7 7 0 0 1 7 -7Z" fill="#111"/><rect x="18" y="44" width="64" height="22" rx="10" fill="#2E2E2E"/><ellipse cx="34" cy="33" rx="9" ry="2.6" fill="#fff" opacity=".4"/><path d="M60 54 q8 -4 14 2" stroke="#fff" stroke-opacity=".15" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    hanko: `<ellipse cx="50" cy="20" rx="15" ry="9" fill="#C8102E" ${K}/><rect x="31" y="20" width="38" height="50" rx="7" fill="#C8102E" ${K}/><path d="M36 26v38" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/><text x="50" y="55" text-anchor="middle" font-family="Yuji Syuku, serif" font-size="22" fill="#F6F2E8">印</text><rect x="25" y="68" width="50" height="22" rx="4" fill="#8E0B20" ${K}/>`,
    rollo: `<path d="M20 24 H82 V76 H20Z" fill="#FFFDF7" ${K}/><path d="M70 33v32M60 33v22M50 33v28M40 33v14" stroke="#141414" stroke-width="4.5" stroke-linecap="round"/><rect x="28" y="60" width="8" height="8" rx="1" fill="#C8102E"/><path d="M82 24 q9 0 9 7 v38 q0 7 -9 7" fill="#EFE6D2" ${K}/><rect x="10" y="18" width="12" height="64" rx="5" fill="#8A5A2B" ${K}/><rect x="7" y="11" width="18" height="8" rx="3" fill="#C9A040" ${K}/><rect x="7" y="81" width="18" height="8" rx="3" fill="#C9A040" ${K}/>`,
    flor: `<g fill="#C8102E" ${K}>${[0, 72, 144, 216, 288].map(r => `<path transform="rotate(${r} 50 50)" d="M50 50 C37 40 35 20 45 14 L50 21 L55 14 C65 20 63 40 50 50Z"/>`).join('')}</g><g stroke="#C9A040" stroke-width="2.5" stroke-linecap="round">${[20, 92, 164, 236, 308].map(r => `<path transform="rotate(${r} 50 50)" d="M50 50 V36"/>`).join('')}</g><circle cx="50" cy="50" r="7" fill="#F6F2E8" ${K}/>`,
    gota: `<path d="M50 4 C66 38 80 54 80 70 A30 30 0 0 1 20 70 C20 54 34 38 50 4Z" fill="#141414"/><path d="M33 68 Q33 53 43 43" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="37" cy="79" r="3" fill="#fff" opacity=".4"/>`,
    abanico: `<path d="M50 90 L6 44 A62 62 0 0 1 94 44 Z" fill="#FFFDF7" ${K}/><circle cx="50" cy="36" r="12" fill="#C8102E"/><path d="M50 90L16 36M50 90L30 22M50 90L50 15M50 90L70 22M50 90L84 36" stroke="#141414" stroke-width="2.5" opacity=".55"/><path d="M50 90 L6 44M50 90 L94 44" stroke="#8A5A2B" stroke-width="6" stroke-linecap="round"/><path d="M6 44 A62 62 0 0 1 94 44" fill="none" ${K}/><circle cx="50" cy="88" r="4.5" fill="#C9A040" ${K}/>`,
    hoja: `<path d="M6 64 Q40 24 96 36 Q60 64 6 64Z" fill="#2B2B2B" ${K}/><path d="M13 61 Q48 44 89 38" stroke="#777" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M30 52 l8 4M48 46 l8 4M66 41 l7 4" stroke="#777" stroke-width="2" stroke-linecap="round"/>`,
    papel: `<rect x="18" y="8" width="64" height="84" rx="2" fill="#FFFDF7" ${K}/><path d="M68 8 H82 V22Z" fill="#E6DCC6" ${K}/><text x="50" y="67" text-anchor="middle" font-family="Yuji Syuku, serif" font-size="44" fill="#141414">道</text><rect x="64" y="73" width="10" height="10" rx="1" fill="#C8102E"/>`,
    chawan: `<path d="M44 26 q-7 -8 0 -16M57 26 q7 -8 0 -16" stroke="#141414" stroke-width="3" fill="none" stroke-linecap="round" opacity=".45"/><path d="M12 40 H88 Q86 84 50 86 Q14 84 12 40Z" fill="#3D3D3D" ${K}/><path d="M20 52 q6 14 2 22M74 50 q-4 12 2 22" stroke="#7a7a7a" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="40" rx="38" ry="9" fill="#262626" ${K}/><ellipse cx="50" cy="41" rx="31" ry="5.5" fill="#7A8A3E"/><rect x="38" y="84" width="24" height="7" rx="2" fill="#141414"/>`,
  };
  // [arte, tamaño (vw), pila [x%, y%, giro], flotando [x%, y%, giro], plano]
  const OBJS = [
    ['fude', 6.5, [8, 90, -20], [6, 13, -35], 'cerca'],
    ['suzuri', 8.5, [20, 93, 4], [86, 82, 8], 'cerca'],
    ['hanko', 5, [30, 89, -12], [60, 13, 18], 'medio'],
    ['rollo', 8.5, [42, 92, 6], [74, 11, -8], 'medio'],
    ['abanico', 8.5, [64, 92, -6], [36, 88, -14], 'cerca'],
    ['sumi', 4.5, [72, 89, 20], [95, 56, -24], 'medio'],
    ['flor', 4.5, [50, 95, 0], [93, 30, 40], 'lejos'],
    ['chawan', 7, [86, 91, 0], [50, 90, -6], 'cerca'],
    ['hoja', 6, [80, 95, -30], [54, 76, -10], 'medio'],
    ['papel', 6.5, [56, 90, 8], [70, 90, 10], 'lejos'],
    ['flor', 3.4, [94, 94, 30], [64, 7, 60], 'lejos'],
    ['gota', 2.8, [14, 97, 0], [97, 92, 0], 'lejos'],
    ['hanko', 3.6, [36, 98, 20], [58, 64, -30], 'lejos'],
    ['fude', 5, [60, 98, 40], [97, 9, 25], 'medio'],
    ['hoja', 4, [76, 99, 10], [3, 48, 30], 'lejos'],
    ['gota', 3.4, [46, 99, -20], [88, 95, 10], 'medio'],
  ];
  const objs = $('.objs');
  const list = narrow() ? OBJS.slice(0, 10) : OBJS;
  const objEls = list.map(([art, size, pile, , plane]) => {
    const d = document.createElement('div');
    d.className = 'obj ' + (narrow() && plane === 'lejos' ? 'medio' : plane);
    const px = Math.max(30, Math.min(innerWidth * size / 100, size * 15)) * (narrow() ? 1.7 : 1);
    d.style.width = px + 'px';
    d.innerHTML = `<div class="obj-d"><div class="obj-in" style="--bd:${(3.2 + Math.random() * 2).toFixed(2)}s;--bdl:-${(Math.random() * 3).toFixed(2)}s"><svg viewBox="0 0 100 100">${ART[art]}</svg></div></div>`;
    d.dataset.px = px;
    objs.appendChild(d);
    return d;
  });
  // En teléfono el título ocupa el centro: los objetos flotan arriba o en la franja inferior.
  const floatY = y => !narrow() ? y : (y > 14 && y < 66 ? 70 + (y % 22) : y);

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
  const heroEnd = () => $('#inicio').offsetHeight - innerHeight;
  objEls.forEach((el, i) => {
    const [, , pile] = list[i];
    utils.set(el, { translateX: vw(pile[0]) - el.dataset.px / 2, translateY: vh(pile[1]) - el.dataset.px / 2, rotate: pile[2] });
  });
  const hero = createTimeline({ autoplay: onScroll({ target: '#inicio', enter: 'top top', leave: 'bottom bottom', sync: .7 }), defaults: { ease: 'linear' } });
  hero.add('.hint', { opacity: [1, 0], translateY: [0, 12], duration: 80 }, 0);
  objEls.forEach((el, i) => {
    const [, , pile, fin, plane] = list[i], half = el.dataset.px / 2;
    const y0 = vh(pile[1]) - half, y1 = vh(floatY(fin[1])) - half, peak = Math.min(y0, y1) - vh(10 + (i % 4) * 5);
    const dur = plane === 'cerca' ? 620 : plane === 'medio' ? 700 : 780; // los de atrás tardan más
    const spin = (i % 2 ? 1 : -1) * (plane === 'cerca' ? 360 : 180);
    const at = 40 + (i % 7) * 25;
    hero.add(el, { translateX: [vw(pile[0]) - half, vw(fin[0]) - half], rotate: [pile[2], fin[2] + spin], duration: dur, ease: 'outQuad' }, at)
      .add(el, { translateY: [{ from: y0, to: peak, ease: 'outQuad', duration: dur * .45 }, { to: y1, ease: 'inOutSine', duration: dur * .55 }] }, at)
      .add(el, { scale: [1, plane === 'lejos' ? .78 : plane === 'cerca' ? 1.12 : .95], duration: dur, ease: 'outQuad' }, at);
  });
  // flotan en su sitio una vez dispersos
  const objsBox = $('.objs');
  addEventListener('scroll', () => objsBox.classList.toggle('float', scrollY > heroEnd() * .45), { passive: true });
  // caen a la pila (después de la intro) y luego siguen al puntero según su profundidad
  const dropIn = () => {
    animate($$('.obj-d'), { translateY: [-vh(110), 0], rotate: [() => utils.random(-90, 90), 0], delay: stagger(45, { from: 'random' }), duration: 1000, ease: 'outBounce',
      onComplete: () => {
        if (!fine) return;
        const depth = { cerca: 26, medio: 14, lejos: 7 };
        const parts = objEls.map(o => [createAnimatable(o.firstElementChild, { translateX: 700, translateY: 700, ease: 'out(3)' }), depth[o.classList[1]] || 10]);
        addEventListener('pointermove', e => { const dx = e.clientX / innerWidth - .5, dy = e.clientY / innerHeight - .5; parts.forEach(([a, k]) => { a.translateX(dx * k); a.translateY(dy * k); }); }, { passive: true });
      } });
  };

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

  // Imán: al soltar el scroll dentro de la escena, va al inicio o al final (como en Top Pharma).
  let idle, lastY = scrollY, dir = 1;
  addEventListener('scroll', () => {
    dir = scrollY >= lastY ? 1 : -1; lastY = scrollY;
    clearTimeout(idle);
    idle = setTimeout(() => {
      const end = heroEnd(), p = scrollY / end;
      if (p <= .02 || p >= .98) return;
      const goEnd = dir > 0 ? p > .18 : p > .82;
      const y = goEnd ? end : 0;
      window.inkScrollTo ? window.inkScrollTo(y) : scrollTo({ top: y, behavior: 'smooth' });
    }, 180);
  }, { passive: true });

  /* ---------- Nombre escrito letra por letra ---------- */
  const name = splitText('h1', { words: true, chars: { class: 'ch' } });
  name.chars.forEach(c => { c.style.display = 'inline-block'; });
  const writeName = () => {
    dropIn();
    animate(name.chars, { opacity: [0, 1], translateY: [34, 0], rotate: [-14, 0], scale: [1.4, 1], delay: stagger(42), duration: 700, ease: 'outBack(1.6)' });
    animate(['.kicker', '.role', '.cta .btn'], { opacity: [0, 1], translateY: [24, 0], delay: stagger(90, { start: 500 }), duration: 700, ease: 'outQuad' });
  };

  /* ---------- Intro de tinta: gota → mancha → sello que vuela a su lugar ---------- */
  const intro = $('.intro');
  if (root.classList.contains('con-intro')) {
    utils.set(name.chars, { opacity: 0 });
    utils.set(['.kicker', '.role', '.cta .btn'], { opacity: 0 });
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
