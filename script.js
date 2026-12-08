/* =========================================================
   La Clandestina del Pacífico · script.js
   Motor de scroll, cargador, burbujas, formulario → WhatsApp
   ========================================================= */

// ÚNICO lugar donde vive el número de WhatsApp (formato internacional, sin +).
const WHATSAPP_NUMBER = '524792181809';

(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const safe = (fn) => { try { fn(); } catch (e) { console.warn('[clandestina]', e); } };
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  /* ---------- WhatsApp ---------- */
  safe(() => {
    const hay = Boolean(WHATSAPP_NUMBER);
    $$('[data-wa]').forEach((a) => {
      if (!hay) { a.classList.add('sin-wa'); return; }
      a.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(a.dataset.wa)}`;
      a.target = '_blank';
      a.rel = 'noopener';
    });
    if (!hay) { const f = $('.vidrio'); if (f) f.hidden = true; }
  });

  /* ---------- Cargador ---------- */
  let loaderDone = false;
  function finishLoader() {
    if (loaderDone) return;
    loaderDone = true;
    const c = $('#cargador');
    if (c) c.hidden = true;
    root.classList.add('hero-on');
    safe(introH1);
    setTimeout(geometryReveal, 60);
  }
  safe(() => {
    const c = $('#cargador');
    if (!c) { loaderDone = true; root.classList.add('hero-on'); return; }
    const cort = $('.cortina', c), trazo = $('#carga-trazo'), cnt = $('#carga-cnt'), nivel = $('.carga-nivel', c), med = $('.carga-med', c);
    const t0 = performance.now();
    let exiting = false, exitStart = 0;
    c.addEventListener('click', () => { if (!exiting) { exiting = true; exitStart = performance.now() - 0; } });
    (function paso(now) {
      if (loaderDone) return;
      const t = now - t0;
      const prog = exiting ? 1 : clamp(t / 2000, 0, 1);
      const p = 1 - Math.pow(1 - prog, 2.2);
      trazo.style.strokeDashoffset = (100 - p * 100).toFixed(2);
      nivel.style.setProperty('--c', p.toFixed(3));
      nivel.style.transform = `translateY(${((1 - p) * 100).toFixed(2)}%)`;
      cnt.textContent = String(Math.round(p * 100)).padStart(3, '0');
      if (!exiting && t >= 2000) { exiting = true; exitStart = now; }
      if (exiting) {
        if (!exitStart) exitStart = now;
        if (!c.dataset.pop) {
          c.dataset.pop = '1';
          if (window.anime) window.anime({ targets: med, scale: 1.1, duration: 260, easing: 'easeOutQuad' });
          else med.style.transform = 'scale(1.1)';
        }
        const k = clamp((now - exitStart) / 380, 0, 1);
        cort.style.setProperty('--r', (ease(k) * 150 - 1).toFixed(1) + '%');
        if (k >= 1) { finishLoader(); return; }
      }
      requestAnimationFrame(paso);
    })(t0);
    setTimeout(finishLoader, 2450);
  });

  /* ---------- Hero: H1 en letras ---------- */
  let h1Split = false;
  safe(() => {
    const h1 = $('#h1');
    if (!h1) return;
    let k = 0;
    const proc = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((tok) => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.style.cssText = 'display:inline-block;white-space:nowrap';
            [...tok].forEach((ch) => {
              const s = document.createElement('span');
              s.className = 'ch';
              s.style.setProperty('--k', k++);
              s.textContent = ch;
              w.appendChild(s);
            });
            frag.appendChild(w);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.nodeName.toLowerCase() !== 'svg') {
          proc(n);
        }
      });
    };
    $$('.h1-l', h1).forEach(proc);
    h1Split = true;
  });
  function introH1() {
    if (!h1Split) return;
    const chs = $$('#h1 .ch');
    if (window.anime && !reduce) {
      window.anime({
        targets: chs, translateY: ['60%', '0%'], opacity: [0, 1], delay: window.anime.stagger(40), duration: 900, easing: 'easeOutExpo',
        complete: () => { chs.forEach((c) => { c.style.opacity = '1'; c.style.transform = 'none'; }); }
      });
    }
    // Siempre se añade la clase: el CSS es el equivalente sin anime.js
    if (!window.anime || reduce) root.classList.add('hero-on');
  }

  /* ---------- Encabezado, menú, progreso ---------- */
  const top = $('#top'), burger = $('#burger'), menu = $('#menu');
  let menuOpen = false;
  safe(() => {
    const setMenu = (v) => {
      menuOpen = v;
      burger.setAttribute('aria-expanded', String(v));
      burger.setAttribute('aria-label', v ? 'Cerrar menú' : 'Abrir menú');
      menu.classList.toggle('on', v);
      menu.setAttribute('aria-hidden', String(!v));
      document.body.style.overflow = v ? 'hidden' : '';
      top.classList.remove('oculto');
    };
    burger.addEventListener('click', () => setMenu(!menuOpen));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) setMenu(false); });
  });

  const temas = $$('[data-tema]');
  let lastY = scrollY;
  function headerState() {
    const y = scrollY;
    if (y > 80) {
      let tema = 'oscuro';
      const yy = 34;
      for (const s of temas) {
        const r = s.getBoundingClientRect();
        if (r.top <= yy && r.bottom > yy) tema = s.dataset.tema;
      }
      top.classList.toggle('vidrio-o', tema === 'oscuro');
      top.classList.toggle('vidrio-c', tema === 'claro');
    } else {
      top.classList.remove('vidrio-o', 'vidrio-c');
    }
    if (!menuOpen) {
      if (y > lastY + 4 && y > 400) top.classList.add('oculto');
      else if (y < lastY - 4) top.classList.remove('oculto');
    }
    lastY = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    root.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : 0);
    const prog = $('#prog');
    if (prog) prog.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : 0);
    const wf = $('#wa-flot'), pie = $('#pie');
    if (wf && pie) wf.classList.toggle('sube', pie.getBoundingClientRect().top < innerHeight - 40);
  }

  /* ---------- Revelado + respaldo por geometría ---------- */
  const rvEls = $$('.rv, .card, [data-scramble]');
  let io = null;
  function show(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    if (io) io.unobserve(el);
    if (el.hasAttribute('data-scramble')) scramble(el);
  }
  function geometryReveal() {
    const vh = innerHeight;
    rvEls.forEach((el) => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .94 && r.bottom > 0) show(el);
    });
  }
  safe(() => {
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) show(e.target); }), { threshold: .15 });
      rvEls.forEach((el) => io.observe(el));
    }
  });
  function scramble(el) {
    if (reduce) return;
    const fin = el.textContent;
    const chars = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789';
    const t0 = performance.now();
    el.setAttribute('aria-label', fin);
    (function s(now) {
      const k = Math.min(1, (now - t0) / 600);
      let out = '';
      for (let i = 0; i < fin.length; i++) {
        const c = fin[i];
        out += (/[\s·,.]/.test(c) || i < fin.length * k) ? c : chars[(Math.random() * chars.length) | 0];
      }
      el.textContent = k < 1 ? out : fin;
      if (k < 1) requestAnimationFrame(s);
    })(t0);
  }

  /* ---------- Motor de scrub ---------- */
  const scrubs = [];
  let raf = 0, vel = 0, lastSY = scrollY;
  const marqBox = $('[data-marq]');
  function target(s) {
    const r = s.el.getBoundingClientRect(), vh = innerHeight;
    if (s.mode === 'pin') { const d = r.height - vh; return d > 0 ? clamp(-r.top / d, 0, 1) : 0; }
    if (s.mode === 'out') return clamp(-r.top / Math.max(1, r.height), 0, 1);
    return clamp((vh - r.top) / (vh + r.height), 0, 1);
  }
  function request() { if (!raf) raf = requestAnimationFrame(frame); }
  function frame() {
    raf = 0;
    let moving = false;
    scrubs.forEach((s) => {
      const t = target(s);
      s.p += (t - s.p) * (reduce ? 1 : .1);
      if (Math.abs(t - s.p) < .0006) s.p = t; else moving = true;
      if (s.p !== s.last) {
        s.last = s.p;
        s.el.style.setProperty('--p', s.p.toFixed(4));
        if (s.fn) s.fn(s.p, s);
      }
    });
    vel *= .88;
    if (Math.abs(vel) < .05) vel = 0; else moving = true;
    if (marqBox && !reduce) marqBox.style.setProperty('--v', clamp(vel, -40, 40).toFixed(2));
    parallax();
    cardsStack();
    if (moving) request();
  }
  function onScroll() {
    const dy = scrollY - lastSY; lastSY = scrollY;
    vel = vel * .6 + dy * .4;
    headerState();
    request();
    geometryReveal();
  }
  addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
  addEventListener('resize', () => { requestAnimationFrame(() => { galSetup(); coverflow(); onScroll(); geometryReveal(); }); });

  /* ---------- Parallax interno y tarjetas apiladas ---------- */
  const pars = $$('.par');
  function parallax() {
    const vh = innerHeight;
    pars.forEach((img) => {
      const host = img.closest('.card');
      const r = host.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      const p = clamp((vh - r.top) / (vh + r.height), 0, 1);
      img.style.setProperty('--py', ((p - .5) * 16).toFixed(2));
    });
  }
  const cards = $$('.card');
  function cardsStack() {
    const desk = innerWidth >= 900;
    const vh = innerHeight;
    cards.forEach((c, i) => {
      if (!desk || i === cards.length - 1) { if (c.style.transform) { c.style.transform = ''; c.style.filter = ''; } return; }
      const n = cards[i + 1].getBoundingClientRect();
      const stick = 76 + (i + 1) * 20;
      const t = clamp((vh - n.top) / Math.max(1, vh - stick), 0, 1);
      c.style.transform = `scale(${(1 - .05 * t).toFixed(4)})`;
      c.style.filter = `brightness(${(1 - .3 * t).toFixed(3)})`;
    });
  }

  /* ---------- Secciones con scrub ---------- */
  const handlers = {};

  // Manifiesto: palabras que se encienden
  safe(() => {
    const rootT = $('#mani-txt');
    if (!rootT) return;
    const words = [], pills = [];
    const frag = document.createDocumentFragment();
    const wrap = (txt, key, parent) => {
      txt.split(/(\s+)/).forEach((tok) => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { parent.appendChild(document.createTextNode(' ')); return; }
        const sp = document.createElement('span');
        sp.className = 'w' + (key ? ' key' : '');
        sp.textContent = tok;
        parent.appendChild(sp);
        words.push(sp);
      });
    };
    [...rootT.childNodes].forEach((n) => {
      if (n.nodeType === 3) wrap(n.textContent, false, frag);
      else if (n.nodeName === 'MARK') { const m = document.createElement('mark'); wrap(n.textContent, true, m); frag.appendChild(m); }
      else if (n.classList && n.classList.contains('pill')) { n.dataset.at = words.length - 1; pills.push(n); frag.appendChild(n); }
    });
    rootT.textContent = '';
    rootT.appendChild(frag);
    const N = words.length;
    handlers.mani = (p) => {
      words.forEach((w, i) => w.classList.toggle('on', p > (i / N) * .85));
      pills.forEach((pl) => pl.classList.toggle('on', p > (Number(pl.dataset.at) / N) * .85));
    };
  });

  // La carreta: cámara por pasos
  safe(() => {
    const sec = $('#carreta');
    const pasos = $$('.paso', sec), rayas = $$('.rayitas i', sec), num = $('#paso-n');
    sec.dataset.step = '0';
    handlers.carreta = (p) => {
      const st = Math.min(3, Math.floor(p * 4));
      if (String(st) === sec.dataset.step) return;
      sec.dataset.step = String(st);
      pasos.forEach((el, i) => el.classList.toggle('on', i === st));
      rayas.forEach((el, i) => el.classList.toggle('on', i === st));
      num.textContent = '0' + (st + 1);
    };
  });

  // Sin maquillaje: la imagen se abre
  handlers.prod = (p, s) => {
    const e = ease(clamp(p / .55, 0, 1));
    const t = clamp((p - .55) / .2, 0, 1);
    const h = clamp(1 - p / .2, 0, 1);
    s.el.style.setProperty('--e', e.toFixed(4));
    s.el.style.setProperty('--t', t.toFixed(4));
    s.el.style.setProperty('--h', h.toFixed(3));
  };

  // Galería: pin horizontal en escritorio
  const gal = $('#galeria'), galMove = $('#gal-move');
  let galMax = 0;
  function galSetup() {
    if (!gal || !galMove) return;
    if (innerWidth >= 900) {
      galMove.style.transform = '';
      galMax = Math.max(0, galMove.scrollWidth - innerWidth);
      gal.style.height = (galMax + innerHeight) + 'px';
    } else {
      gal.style.height = '';
      galMove.style.transform = '';
      $$('.par-x', gal).forEach((i) => i.style.removeProperty('--px'));
    }
  }
  handlers.gal = (p) => {
    if (innerWidth < 900) return;
    galMove.style.transform = `translate3d(${(-p * galMax).toFixed(1)}px,0,0)`;
    const vw = innerWidth;
    $$('.gc', gal).forEach((g) => {
      const im = $('.par-x', g);
      if (!im) return;
      const r = g.getBoundingClientRect();
      const d = clamp((r.left + r.width / 2 - vw / 2) / vw, -1, 1);
      im.style.setProperty('--px', (d * -6).toFixed(2));
    });
  };

  // Cómo pedir: nodos que se encienden
  safe(() => {
    const items = $$('.p3');
    const th = [.3, .5, .7];
    handlers.pedir = (p) => items.forEach((li, i) => li.classList.toggle('lit', p > th[i]));
  });

  const map = { inicio: null, manifiesto: 'mani', carreta: 'carreta', producto: 'prod', galeria: 'gal', pedir: 'pedir' };
  $$('[data-scrub]').forEach((el) => {
    const s = { el, mode: el.dataset.scrub, p: 0, last: -1, fn: handlers[map[el.id]] || null };
    scrubs.push(s);
    s.p = target(s);
  });

  /* ---------- Burbujas y plancton (canvas) ---------- */
  const lienzos = [];
  function crearLienzo(canvas, n, mov) {
    const ctx = canvas.getContext('2d');
    const o = { canvas, ctx, vis: true, mouse: { x: -999, y: -999 }, w: 0, h: 0, bubs: [], plank: [] };
    const rnd = (a, b) => a + Math.random() * (b - a);
    o.size = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      o.w = r.width; o.h = r.height;
      canvas.width = Math.max(1, r.width * dpr); canvas.height = Math.max(1, r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cnt = innerWidth < 700 ? Math.round(n * .47) : n;
      if (o.bubs.length !== cnt) {
        o.bubs = Array.from({ length: cnt }, () => ({ x: rnd(0, o.w), y: rnd(0, o.h), r: rnd(2, 14), vy: rnd(12, 40), ph: rnd(0, 6.28), sp: rnd(.4, 1) }));
        o.plank = Array.from({ length: Math.round(cnt * 1.2) }, () => ({ x: rnd(0, o.w), y: rnd(0, o.h), r: rnd(.8, 1.9), ph: rnd(0, 6.28), vy: rnd(2, 8) }));
      }
    };
    o.step = (dt, t) => {
      o.bubs.forEach((b) => {
        b.y -= b.vy * dt;
        b.x += Math.sin(t * .8 * b.sp + b.ph) * 14 * dt;
        const dx = b.x - o.mouse.x, dy = b.y - o.mouse.y, d = Math.hypot(dx, dy);
        if (d < 120 && d > .1) { const f = (1 - d / 120) * 140 * dt; b.x += (dx / d) * f; b.y += (dy / d) * f; }
        if (b.y < -b.r * 2) { b.y = o.h + b.r * 2; b.x = rnd(0, o.w); }
      });
      o.plank.forEach((p) => {
        p.y -= p.vy * dt;
        if (p.y < -4) { p.y = o.h + 4; p.x = rnd(0, o.w); }
      });
    };
    o.draw = (t) => {
      ctx.clearRect(0, 0, o.w, o.h);
      o.plank.forEach((p) => {
        const a = .45 + .4 * Math.sin(t * 1.6 + p.ph);
        ctx.fillStyle = `rgba(95,214,220,${(a * .16).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.4, 0, 6.283); ctx.fill();
        ctx.fillStyle = `rgba(95,214,220,${a.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      });
      o.bubs.forEach((b) => {
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283);
        ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.beginPath(); ctx.arc(b.x - b.r * .35, b.y - b.r * .35, Math.max(.6, b.r * .22), 0, 6.283);
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
      });
    };
    o.size();
    lienzos.push(o);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => es.forEach((e) => { o.vis = e.isIntersecting; })).observe(canvas);
    }
    return o;
  }
  let cvHero = null, cvCont = null;
  safe(() => { const c = $('#cv-hero'); if (c) cvHero = crearLienzo(c, 60); });
  safe(() => { const c = $('#cv-cont'); if (c) cvCont = crearLienzo(c, 40); });
  let lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; lienzos.forEach((o) => o.size()); } });

  /* ---------- Hero: orbitadores, inclinación 3D, parallax ---------- */
  const stage = $('#stage'), tilt = $('#tilt'), orbs = $$('.orb', stage || document);
  const hero = $('#inicio'), pezes = $$('.pez');
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, gx: null, gy: null };
  addEventListener('pointermove', (e) => {
    ptr.tx = (e.clientX / innerWidth) * 2 - 1;
    ptr.ty = (e.clientY / innerHeight) * 2 - 1;
    lienzos.forEach((o) => { const r = o.canvas.getBoundingClientRect(); o.mouse.x = e.clientX - r.left; o.mouse.y = e.clientY - r.top; });
  }, { passive: true });
  if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== 'function' && !fine) {
    addEventListener('deviceorientation', (e) => {
      if (e.gamma == null) return;
      ptr.tx = clamp(e.gamma / 30, -1, 1);
      ptr.ty = clamp(((e.beta || 0) - 45) / 30, -1, 1);
    });
  }
  orbs.forEach((o) => { o.style.translate = 'none'; });
  let heroVis = true;
  if (hero && 'IntersectionObserver' in window) new IntersectionObserver((es) => es.forEach((e) => { heroVis = e.isIntersecting; })).observe(hero);

  let tPrev = performance.now();
  function loop(now) {
    const dt = Math.min(.05, (now - tPrev) / 1000);
    tPrev = now;
    const t = now / 1000;
    if (!reduce) {
      lienzos.forEach((o) => { if (o.vis) { o.step(dt, t); o.draw(t); } });
      if (heroVis && stage) {
        ptr.x += (ptr.tx - ptr.x) * .08;
        ptr.y += (ptr.ty - ptr.y) * .08;
        if (tilt) { tilt.style.setProperty('--rx', (ptr.x * 12).toFixed(2)); tilt.style.setProperty('--ry', (ptr.y * -12).toFixed(2)); }
        const S = stage.offsetWidth;
        orbs.forEach((o) => {
          const a = parseFloat(o.dataset.a), b = parseFloat(o.dataset.b), sp = parseFloat(o.dataset.s), ph = parseFloat(o.dataset.ph);
          const th = ph + (t * Math.PI * 2) / sp;
          o.style.setProperty('--ox', (Math.cos(th) * a * S).toFixed(1) + 'px');
          o.style.setProperty('--oy', (Math.sin(th) * b * S).toFixed(1) + 'px');
          o.style.zIndex = Math.sin(th) > 0 ? 3 : 0;
        });
        pezes.forEach((p, i) => { p.style.setProperty('--px', (ptr.x * (8 + i * 5)).toFixed(1)); p.style.setProperty('--py', (ptr.y * (6 + i * 4)).toFixed(1)); });
      }
    }
    cursorStep();
    requestAnimationFrame(loop);
  }
  if (reduce) lienzos.forEach((o) => o.draw(0));

  /* ---------- Cursor burbuja y botones magnéticos ---------- */
  const cur = $('#cursor');
  const cp = { x: -100, y: -100, tx: -100, ty: -100 };
  function cursorStep() {
    if (!fine || !cur || reduce) return;
    cp.x += (cp.tx - cp.x) * .18; cp.y += (cp.ty - cp.y) * .18;
    cur.style.transform = `translate(${cp.x.toFixed(1)}px,${cp.y.toFixed(1)}px)`;
  }
  safe(() => {
    if (!fine || !cur) return;
    addEventListener('pointermove', (e) => { cp.tx = e.clientX; cp.ty = e.clientY; }, { passive: true });
    document.addEventListener('pointerover', (e) => {
      const el = e.target.closest && e.target.closest('a,button,.btn,[data-cursor]');
      if (el) { cur.classList.add('big'); $('span', cur).textContent = el.matches('[data-wa]') ? 'Pedir' : 'Ver'; }
      else cur.classList.remove('big');
    });
    $$('.btn').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        b.style.setProperty('--mx', clamp(dx * 8, -8, 8).toFixed(1) + 'px');
        b.style.setProperty('--my', clamp(dy * 8, -8, 8).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.removeProperty('--mx'); b.style.removeProperty('--my'); });
    });
  });

  /* ---------- Videos: coverflow 3D ---------- */
  const row = $('#vrow'), vcs = $$('.vcard');
  function coverflow() {
    if (!row) return;
    const rc = row.getBoundingClientRect(), cx = rc.left + rc.width / 2;
    vcs.forEach((c) => {
      const r = c.getBoundingClientRect();
      const d = clamp((r.left + r.width / 2 - cx) / (r.width * 1.25), -1, 1);
      const vin = $('.vin', c);
      vin.style.setProperty('--d', d.toFixed(3));
      vin.style.setProperty('--a', Math.abs(d).toFixed(3));
    });
  }
  safe(() => {
    if (!row) return;
    let tick = false;
    row.addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; coverflow(); }); } }, { passive: true });
    coverflow();
    const step = () => (vcs[0] ? vcs[0].offsetWidth + 18 : 300);
    $('#v-prev').addEventListener('click', () => row.scrollBy({ left: -step(), behavior: 'smooth' }));
    $('#v-next').addEventListener('click', () => row.scrollBy({ left: step(), behavior: 'smooth' }));
    row.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { row.scrollBy({ left: step(), behavior: 'smooth' }); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { row.scrollBy({ left: -step(), behavior: 'smooth' }); e.preventDefault(); }
    });
    // arrastrar con el puntero (solo ratón)
    let down = false, sx = 0, sl = 0;
    row.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = row.scrollLeft; row.classList.add('drag'); });
    addEventListener('pointermove', (e) => { if (down) row.scrollLeft = sl - (e.clientX - sx); });
    addEventListener('pointerup', () => { if (down) { down = false; row.classList.remove('drag'); } });
    // reproducir solo lo visible (≥ 55 %)
    const vids = $$('video', row);
    if (reduce) vids.forEach((v) => { v.controls = true; });
    else if ('IntersectionObserver' in window) {
      const vio = new IntersectionObserver((es) => es.forEach((e) => {
        const v = e.target;
        if (e.isIntersecting && e.intersectionRatio >= .55) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); }
        else v.pause();
      }), { threshold: [0, .55, 1] });
      vids.forEach((v) => vio.observe(v));
    }
  });

  /* ---------- Ubicación: estado en vivo, horario, mapa 3D ---------- */
  function estado() {
    let d, mins;
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
      const g = (t) => parts.find((p) => p.type === t).value;
      d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday'));
      mins = (parseInt(g('hour'), 10) % 24) * 60 + parseInt(g('minute'), 10);
    } catch (e) { const n = new Date(); d = n.getDay(); mins = n.getHours() * 60 + n.getMinutes(); }
    let txt, abierto = false;
    if (d === 1) txt = 'Hoy descansa · abre mañana a las 11 am';
    else if (mins < 660) txt = 'Cerrado ahora · abre hoy a las 11 am';
    else if (mins < 1080) { txt = 'Abierto ahora · cierra a las 6 pm'; abierto = true; }
    else txt = d === 0 ? 'Cerrado ahora · abre el martes a las 11 am' : 'Cerrado ahora · abre mañana a las 11 am';
    $$('[data-estado]').forEach((el) => {
      el.classList.toggle('abierto', abierto);
      $('.est-t', el).textContent = txt;
    });
    $$('.horas tr').forEach((tr) => tr.classList.toggle('hoy', Number(tr.dataset.d) === d));
  }
  safe(() => { estado(); setInterval(estado, 30000); });
  safe(() => {
    const m = $('#mapa');
    if (!m || !fine) return;
    m.addEventListener('pointermove', (e) => {
      const r = m.getBoundingClientRect();
      m.style.setProperty('--tx', (((e.clientX - r.left) / r.width - .5) * 10).toFixed(2));
      m.style.setProperty('--ty', (((e.clientY - r.top) / r.height - .5) * -10).toFixed(2));
    });
    m.addEventListener('pointerleave', () => { m.style.setProperty('--tx', 0); m.style.setProperty('--ty', 0); });
  });

  /* ---------- Formulario → WhatsApp ---------- */
  safe(() => {
    const form = $('#form');
    if (!form) return;
    const nombre = $('#f-nombre'), err = $('#e-nombre'), btn = $('#f-btn'), box = $('.vidrio');
    nombre.addEventListener('input', () => { err.textContent = ''; nombre.classList.remove('malo'); nombre.removeAttribute('aria-invalid'); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const n = nombre.value.trim();
      if (!n) {
        err.textContent = 'Dinos tu nombre para saludarte como se debe.';
        nombre.classList.add('malo'); nombre.setAttribute('aria-invalid', 'true'); nombre.focus();
        return;
      }
      if (!WHATSAPP_NUMBER) return;
      const chips = $$('input[name="antojo"]:checked', form).map((i) => i.value).join(', ') || 'ver qué hay hoy';
      const cuando = $('#f-cuando').value;
      const msg = $('#f-msg').value.trim();
      const texto = `Hola, soy ${n}. Se me antoja: ${chips}. Paso: ${cuando}.${msg ? ' ' + msg : ''}`;
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
      btn.classList.add('hecho');
      confeti(btn, box);
      setTimeout(() => btn.classList.remove('hecho'), 3500);
    });
  });
  function confeti(btn, box) {
    if (reduce) return;
    const b = btn.getBoundingClientRect(), r = box.getBoundingClientRect();
    for (let i = 0; i < 16; i++) {
      const s = document.createElement('span');
      s.className = 'conf';
      const sz = 8 + Math.random() * 16;
      s.style.cssText = `width:${sz}px;height:${sz}px;left:${b.left - r.left + b.width / 2}px;top:${b.top - r.top + b.height / 2}px;--cx:${(Math.random() - .5) * 320}px;--cy:${-60 - Math.random() * 180}px`;
      box.appendChild(s);
      setTimeout(() => s.remove(), 1200);
    }
  }

  /* ---------- WhatsApp flotante y varios ---------- */
  safe(() => {
    const wf = $('#wa-flot');
    if (!wf) return;
    setTimeout(() => wf.classList.add('on'), 1500);
    setTimeout(() => wf.classList.add('abierto'), 6000);
    setTimeout(() => wf.classList.remove('abierto'), 10500);
  });

  /* ---------- Arranque ---------- */
  galSetup();
  coverflow();
  headerState();
  request();
  requestAnimationFrame(loop);
  geometryReveal();
  setTimeout(() => { galSetup(); geometryReveal(); onScroll(); }, 2000);
  addEventListener('load', () => { galSetup(); onScroll(); geometryReveal(); });
  root.classList.add('ready');
})();
