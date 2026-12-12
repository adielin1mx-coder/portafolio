/* Portafolio · Tinta y sello — v3: efectos inspirados en referencias, escritos desde cero.
   Spec de cada animación en ../DESIGN.md. Todo se pausa fuera de pantalla y respeta "reducir movimiento". */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const narrow = innerWidth < 700;
  const A = window.anime;

  /* ---------- Barra de progreso de lectura (siempre: informa, no decora) ---------- */
  const bar = $('.progress');
  const setBar = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; };
  addEventListener('scroll', setBar, { passive: true }); setBar();

  /* ---------- Sitios japoneses: etiqueta vertical de la sección actual ---------- */
  const vk = $('.vlabel .vk'), vt = $('.vlabel .vt');
  const label = id => { if (id === 'manifiesto') return 'Manifiesto'; const a = $(`.nav ul a[href="#${id}"]`); return a ? a.textContent : 'Inicio'; };
  const vio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const k = e.target.dataset.k || '始', t = e.target.id === 'inicio' ? 'Inicio' : label(e.target.id);
    if (vk.textContent === k) return;
    vk.textContent = k; vt.textContent = t;
    if (A && !reduce) A.animate(vk, { rotate: [-30, 0], scale: [1.8, 1], opacity: [0, 1], duration: 500, ease: 'outBack(2)' });
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('#inicio, main section[data-k]').forEach(s => vio.observe(s));

  /* ---------- Awwwards: la sección del flujo cae en "noche de tinta" ---------- */
  const nio = new IntersectionObserver(([e]) => document.body.classList.toggle('night', e.isIntersecting), { rootMargin: '-35% 0px -35% 0px' });
  nio.observe($('#flujo'));
  // las gotas del borde inferior escurren con el scroll
  if (A && !reduce) A.animate('.edge.bot .drip:not(.dot)', { scaleY: [0, 1], ease: 'outQuad', delay: A.stagger(60), autoplay: A.onScroll({ target: '.edge.bot', enter: 'bottom top', leave: 'top top', sync: .5 }) });
  if (A && !reduce) A.animate('.edge.bot .dot', { translateY: [-30, 0], opacity: [0, 1], ease: 'outBounce', delay: A.stagger(60), autoplay: A.onScroll({ target: '.edge.bot', enter: 'bottom top', leave: 'top top', sync: .5 }) });

  if (reduce || !A) return;
  const { animate, onScroll, stagger, createTimeline, splitText, utils } = A;
  const vh = n => innerHeight * n / 100;

  /* ---------- Apple: manifiesto fijado que se entinta palabra por palabra ---------- */
  const words = splitText('.m-text', { words: { class: 'w' } }).words;
  const mt = createTimeline({ autoplay: onScroll({ target: '.manifesto', enter: 'top top', leave: 'bottom bottom', sync: .5 }), defaults: { ease: 'linear' } });
  words.forEach((w, i) => mt.add(w, { opacity: [.12, 1], duration: 120 }, i * (880 / words.length)));
  mt.add('.m-text', { scale: [.96, 1], duration: 1000 }, 0);

  /* ---------- Kanji gigante del inicio: parallax lento ---------- */
  animate('.bigk', { translateY: [0, vh(22)], rotate: [0, -8], ease: 'linear', autoplay: onScroll({ target: '#inicio', enter: 'top top', leave: 'bottom bottom', sync: .7 }) });

  /* ---------- Stripe: tinta difundiéndose en agua (WebGL, ½ o ⅓ de resolución, ~30 fps) ---------- */
  const cv = $('.inkfx'), gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (gl) {
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision mediump float;uniform vec3 c;uniform vec2 r;uniform float t,s;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/r.y;
vec2 q=vec2(fbm(uv*1.3+t*.03),fbm(uv*1.3+vec2(5.2,1.3)-t*.025));
vec2 w=vec2(fbm(uv*1.5+3.*q+vec2(1.7,9.2)+s*.8),fbm(uv*1.5+3.*q+vec2(8.3,2.8)-s*.5));
float f=fbm(uv*1.1+2.4*w);
float d=distance(uv,m);f+=.28*exp(-d*d*14.);
float a=smoothstep(.56,.98,f)*.2+smoothstep(.022,0.,abs(f-.6))*.09;
gl_FragColor=vec4(c*a,a*(c.x>.5?1.6:1.));}`;
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const U = { r: gl.getUniformLocation(pr, 'r'), t: gl.getUniformLocation(pr, 't'), s: gl.getUniformLocation(pr, 's'), m: gl.getUniformLocation(pr, 'm'), c: gl.getUniformLocation(pr, 'c') };
      const k = narrow ? .33 : .5;
      const size = () => { cv.width = Math.round(cv.clientWidth * k); cv.height = Math.round(cv.clientHeight * k); gl.viewport(0, 0, cv.width, cv.height); };
      size(); addEventListener('resize', size);
      let mx = .5, my = .5, tx = .5, ty = .5, visible = true, last = 0;
      if (fine) addEventListener('pointermove', e => { tx = e.clientX / innerHeight; ty = (innerHeight - e.clientY) / innerHeight; }, { passive: true });
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestAnimationFrame(frame); }).observe($('#inicio'));
      const hero = $('#inicio');
      function frame(now) {
        if (!visible || document.hidden) return;
        requestAnimationFrame(frame);
        if (now - last < 33) return; // ~30 fps
        last = now;
        mx += (tx - mx) * .06; my += (ty - my) * .06;
        gl.uniform2f(U.r, cv.width, cv.height);
        gl.uniform1f(U.t, now / 1000);
        gl.uniform1f(U.s, Math.min(1, scrollY / Math.max(1, hero.offsetHeight - innerHeight)));
        gl.uniform2f(U.m, mx, my);
        if (document.documentElement.classList.contains('dark')) gl.uniform3f(U.c, .93, .89, .8); else gl.uniform3f(U.c, .08, .08, .08);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) requestAnimationFrame(frame); });
      requestAnimationFrame(frame);
    }
  }

  if (!fine) return; // lo siguiente es de puntero fino (escritorio)

  /* ---------- Linear: foco de aguada que sigue al puntero ---------- */
  $$('.proj').forEach(p => p.addEventListener('pointermove', e => {
    const r = p.getBoundingClientRect();
    p.style.setProperty('--mx', (e.clientX - r.left) + 'px'); p.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));

  /* ---------- Cometas de tinta que recorren el borde de la tarjeta (técnica: puntos sobre un trazado SVG) ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const holder = document.createElementNS(NS, 'svg'); holder.setAttribute('width', 0); holder.setAttribute('height', 0); holder.style.position = 'absolute'; document.body.appendChild(holder);
  const roundRect = (w, h, r) => `M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`;
  $$('.proj').forEach(p => {
    let cv2, ctx, pts, L, raf, head = 0, fade = 0, t0 = 0;
    const PAD = 14, SEG = 22, GAP = 5, DPR = Math.min(2, devicePixelRatio || 1);
    const build = () => {
      const w = p.offsetWidth, h = p.offsetHeight;
      cv2 = document.createElement('canvas'); cv2.className = 'comet'; cv2.setAttribute('aria-hidden', 'true');
      cv2.width = (w + PAD * 2) * DPR; cv2.height = (h + PAD * 2) * DPR; p.appendChild(cv2);
      ctx = cv2.getContext('2d'); ctx.scale(DPR, DPR);
      const path = document.createElementNS(NS, 'path'); path.setAttribute('d', roundRect(w + 4, h + 4, 12)); holder.appendChild(path);
      L = path.getTotalLength(); pts = [];
      for (let d = 0; d < L; d += 2) { const q = path.getPointAtLength(d); pts.push([q.x + PAD - 2, q.y + PAD - 2]); }
      path.remove();
    };
    const at = d => pts[Math.floor(((d % L) + L) % L / 2) % pts.length];
    const draw = now => {
      const dt = now - (t0 || now); t0 = now;
      head += dt * .45;
      fade = Math.max(0, Math.min(1, fade + (p.matches(':hover') ? dt : -dt) / 300));
      ctx.clearRect(0, 0, cv2.width, cv2.height);
      for (const off of [0, L / 2]) {
        for (let k = SEG - 1; k >= 0; k--) {
          const [x, y] = at(head + off - k * GAP), u = 1 - k / SEG;
          ctx.globalAlpha = fade * u;
          ctx.fillStyle = k === 0 ? '#C8102E' : (document.documentElement.classList.contains('dark') ? '#EFE7D6' : '#141414');
          ctx.beginPath(); ctx.arc(x, y, .6 + 4.2 * u * u, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (fade > 0 || p.matches(':hover')) raf = requestAnimationFrame(draw); else { cv2.remove(); cv2 = null; raf = 0; t0 = 0; }
    };
    p.addEventListener('pointerenter', () => { if (!cv2) build(); if (!raf) raf = requestAnimationFrame(draw); });
  });

  /* ---------- Awwwards: scroll con inercia (rueda del mouse) ---------- */
  const html = document.documentElement;
  html.style.scrollBehavior = 'auto';
  let target = scrollY, cur = scrollY, running = false;
  const max = () => html.scrollHeight - innerHeight;
  const tick = () => {
    cur += (target - cur) * .11;
    if (Math.abs(target - cur) < .5) { cur = target; running = false; }
    scrollTo(0, cur);
    if (running) requestAnimationFrame(tick);
  };
  const go = y => { target = Math.max(0, Math.min(max(), y)); if (!running) { running = true; cur = scrollY; requestAnimationFrame(tick); } };
  window.inkScrollTo = go;
  addEventListener('wheel', e => {
    if (e.ctrlKey || $('.con-intro')) return;
    if (e.target.closest && e.target.closest('textarea, select, [data-native-scroll]')) return;
    e.preventDefault();
    go((running ? target : scrollY) + e.deltaY * (e.deltaMode === 1 ? 36 : 1));
  }, { passive: false });
  addEventListener('scroll', () => { if (!running) target = cur = scrollY; }, { passive: true });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const el = $(a.getAttribute('href')); if (!el) return;
    e.preventDefault(); go(el.getBoundingClientRect().top + scrollY - 70); history.replaceState(null, '', a.getAttribute('href'));
  }));

  /* ---------- Awwwards: botones magnéticos (propiedad `translate`, independiente de las animaciones) ---------- */
  $$('.btn, .nav .seal').forEach(b => {
    const pos = { x: 0, y: 0 };
    const apply = () => { b.style.translate = `${pos.x}px ${pos.y}px`; };
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      pos.x = (e.clientX - r.left - r.width / 2) * .28; pos.y = (e.clientY - r.top - r.height / 2) * .38; apply();
    });
    b.addEventListener('pointerleave', () => animate(pos, { x: 0, y: 0, duration: 700, ease: 'outElastic(1, .4)', onRender: apply }));
  });
})();
