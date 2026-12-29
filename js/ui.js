/* Everything the visitor touches: smooth scroll, the cursor and its trail, letters that
   swell toward the cursor, magnetic buttons, scroll-lit text, stacking cards, the 3D
   project orbit, the skills physics pit, the resume console, the velocity marquee.
   The particle world (world.js) is told which form to take as sections arrive. */
(() => {
  const D = window.PORTFOLIO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // 'Reduce motion' pauses what moves on its own (autoplay); everything that answers the
  // visitor's own cursor, drag or scroll stays on.
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reduce = false;
  const fine = matchMedia('(pointer: fine)').matches;
  const G = window.gsap && window.ScrollTrigger ? window.gsap : null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  document.documentElement.classList.add('js');
  if (G) G.registerPlugin(ScrollTrigger);

  const CAT = {
    genai: { label: 'AI & GenAI', color: '#ff5b24' },
    ml: { label: 'Machine learning', color: '#8fa8ff' },
    vector: { label: 'Vector DBs', color: '#ffd166' },
    prog: { label: 'Programming', color: '#5ef0c8' },
    cloud: { label: 'Cloud', color: '#ff7ab6' },
    tools: { label: 'Tools', color: '#f2f0ff' }
  };

  const toastEl = $('#toast');
  let toastT;
  const toast = (msg) => { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 2200); };

  // ── smooth scroll ──
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
    if (G) { lenis.on('scroll', ScrollTrigger.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
    else { const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  const goTo = (el) => { if (!el) return; if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6 }); else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const el = $(a.getAttribute('href'));
    if (!el) return;
    e.preventDefault();
    goTo(el);
  });

  // ── nav: hides on the way down, returns on the way up; links roll on hover ──
  const nav = $('#nav');
  $$('[data-split]').forEach((a) => { const t = a.textContent; a.innerHTML = `<span class="split-wrap"><span>${esc(t)}</span><span aria-hidden="true">${esc(t)}</span></span>`; });
  let lastY = 0;
  const onScrollNav = (y) => { nav.classList.toggle('is-hidden', y > lastY && y > 400); lastY = y; };
  if (lenis) lenis.on('scroll', ({ scroll }) => onScrollNav(scroll)); else addEventListener('scroll', () => onScrollNav(scrollY), { passive: true });

  // ── letters that swell toward the cursor (variable weight + width) ──
  const prox = $$('[data-prox]').map((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w) => `<span class="word" aria-hidden="true" style="display:inline-block;white-space:nowrap">${[...w].map((c) => `<span class="ch">${esc(c)}</span>`).join('')}</span>`).join(' ');
    const big = el.classList.contains('title');
    return { el, big, chars: $$('.ch', el), min: big ? [620, 76] : [380, 84], max: big ? [800, 100] : [800, 100] };
  });
  const mouse = { x: -999, y: -999 };
  let proxQueued = false;
  function runProx() {
    proxQueued = false;
    for (const p of prox) {
      const r = p.el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) continue;
      for (const c of p.chars) {
        const b = c.getBoundingClientRect();
        const d = Math.hypot(mouse.x - (b.left + b.width / 2), mouse.y - (b.top + b.height / 2));
        const t = Math.pow(clamp(1 - d / 190, 0, 1), 1.6);
        c.style.fontVariationSettings = `'wght' ${Math.round(p.min[0] + (p.max[0] - p.min[0]) * t)}, 'wdth' ${Math.round(p.min[1] + (p.max[1] - p.min[1]) * t)}`;
      }
    }
  }
  // Fix the line breaks where they fall at first sight. Letters widen and narrow with the cursor,
  // and a re-wrap would shift everything below (or push the hero headline into the particle name).
  function holdLines({ el, big, chars, min }) {
    $$('br', el).forEach((b) => b.remove());
    el.style.whiteSpace = '';
    // titles are first seen as the stylesheet sets them; the hero headline is already at rest
    const first = big ? '' : `'wght' ${min[0]}, 'wdth' ${min[1]}`;
    chars.forEach((c) => { c.style.fontVariationSettings = first; });
    const words = $$('.word', el);
    const starts = words.filter((w, i) => i && w.offsetTop > words[i - 1].offsetTop);
    starts.forEach((w) => w.before(document.createElement('br')));
    el.style.whiteSpace = 'nowrap';
  }
  if (fine && !reduce) {
    addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; if (!proxQueued) { proxQueued = true; requestAnimationFrame(runProx); } }, { passive: true });
    runProx();
    const hold = () => { prox.forEach(holdLines); runProx(); };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(hold);
    addEventListener('resize', hold);
  }

  // ── cursor: a blend-mode disc that names the action, a dot, and a comet trail ──
  if (fine) {
    document.body.classList.add('has-cursor');
    const ring = $('.cursor'), dot = $('.cursor-dot'), lab = $('.cursor-label');
    const TRAIL = reduce ? 0 : 10;
    const trail = Array.from({ length: TRAIL }, (_, i) => {
      const t = document.createElement('div');
      t.className = 'trail';
      const s = 7 - i * 0.55;
      Object.assign(t.style, { width: `${s}px`, height: `${s}px`, margin: `${-s / 2}px 0 0 ${-s / 2}px`, opacity: String(0.55 - i * 0.05) });
      document.body.appendChild(t);
      return { el: t, x: innerWidth / 2, y: innerHeight / 2 };
    });
    const pos = { x: innerWidth / 2, y: innerHeight / 2 };
    const ringPos = { x: pos.x, y: pos.y };
    addEventListener('pointermove', (e) => { pos.x = e.clientX; pos.y = e.clientY; }, { passive: true });
    const loop = () => {
      ringPos.x += (pos.x - ringPos.x) * 0.16;
      ringPos.y += (pos.y - ringPos.y) * 0.16;
      ring.style.transform = `translate(${ringPos.x}px, ${ringPos.y}px)`;
      dot.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
      let px = pos.x, py = pos.y;
      for (const t of trail) { t.x += (px - t.x) * 0.38; t.y += (py - t.y) * 0.38; t.el.style.transform = `translate(${t.x}px, ${t.y}px)`; px = t.x; py = t.y; }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    document.addEventListener('pointerover', (e) => {
      const t = e.target;
      const labelled = t.closest('[data-cursor]');
      const link = t.closest('a, button, .pill');
      const text = t.closest('input');
      ring.classList.toggle('is-text', !!text);
      ring.classList.toggle('is-label', !text && !!labelled);
      ring.classList.toggle('is-link', !text && !labelled && !!link);
      lab.textContent = text ? '' : labelled ? labelled.dataset.cursor : (t.id === 'world' ? 'Click' : '');
      if (t.id === 'world') ring.classList.add('is-label');
    });
    addEventListener('pointerdown', () => ring.classList.add('is-down'));
    addEventListener('pointerup', () => ring.classList.remove('is-down'));
    document.documentElement.addEventListener('pointerleave', () => document.body.classList.remove('has-cursor'));
    document.documentElement.addEventListener('pointerenter', () => document.body.classList.add('has-cursor'));
  }

  // click on open space sends a shockwave through the particles
  addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('a, button, input, .pill, .orbit, .console, .run, .stat, .pit')) return;
    if (window.World) window.World.shock(e.clientX, e.clientY);
  });

  // ── magnetic buttons + fill from the entry point ──
  $$('.btn').forEach((b) => b.addEventListener('pointerenter', (e) => {
    const r = b.getBoundingClientRect();
    b.style.setProperty('--fx', `${e.clientX - r.left}px`);
    b.style.setProperty('--fy', `${e.clientY - r.top}px`);
  }));
  if (fine && G && !reduce) {
    $$('.magnetic').forEach((el) => {
      const xTo = G.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      const yTo = G.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      const k = el.classList.contains('badge') ? 0.35 : 0.3;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * k);
        yTo((e.clientY - r.top - r.height / 2) * k);
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }

  // ── spotlight on cards that follows the cursor ──
  $$('.run, .stat, .console').forEach((el) => el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));

  // ── the statement lights up word by word as it scrolls past ──
  const statement = $('#statement');
  const HOT = /^(pole|star:|still|Retrieval|Agents|Evaluations|drift)/;
  statement.innerHTML = statement.textContent.trim().split(/\s+/).map((w) => `<span class="w${HOT.test(w) ? ' hot' : ''}">${esc(w)}</span>`).join(' ');

  // ── 3D project arc: cards on a curved track; drag, arrows, gentle autoplay ──
  const orbit = $('#orbit'), ringEl = $('#orbit-ring'), cards = $$('.card', ringEl);
  const N = cards.length, STEP = 34, MIN = -(N - 1) * STEP;
  let rot = 0, vel = 0, dragging = false, moved = 0, lastX = 0, idle = 0, tiltX = 0, tiltY = 0;
  const radius = () => (innerWidth < 560 ? 640 : innerWidth < 980 ? 820 : 980);
  function layoutOrbit() {
    const R = radius();
    cards.forEach((c, i) => { c.style.transform = `rotateY(${i * STEP}deg) translateZ(${R}px)`; });
  }
  function renderOrbit() {
    ringEl.style.transform = `translateZ(${-radius()}px) rotateX(${tiltY}deg) rotateY(${rot + tiltX}deg)`;
    const front = clamp(Math.round(-rot / STEP), 0, N - 1);
    cards.forEach((c, i) => {
      c.classList.toggle('is-front', i === front);
      const off = Math.abs(i * STEP + rot) / STEP;
      c.style.opacity = String(clamp(1.15 - off * 0.35, 0.25, 1));
      c.style.visibility = off > 2.6 ? 'hidden' : ''; // past the edge of the arc a card would show its back
    });
    $('#orbit-index').textContent = String(front + 1).padStart(2, '0');
  }
  layoutOrbit();
  renderOrbit();
  addEventListener('resize', () => { layoutOrbit(); renderOrbit(); });
  let goal = 0; // where the arc is heading, so quick arrow clicks add up
  const snapTo = (target) => {
    goal = target = clamp(target, MIN, 0);
    if (G && !reduce) G.to({ v: rot }, { v: target, duration: 1.1, ease: 'expo.out', onUpdate() { rot = this.targets()[0].v; renderOrbit(); } });
    else { rot = target; renderOrbit(); }
  };
  orbit.addEventListener('pointerdown', (e) => {
    moved = 0;
    if (e.target.closest('.card-links a')) return;
    dragging = true; lastX = e.clientX; vel = 0; idle = 0;
  });
  orbit.addEventListener('pointermove', (e) => {
    if (fine) { const r = orbit.getBoundingClientRect(); tiltX = ((e.clientX - r.left) / r.width - 0.5) * 6; tiltY = -((e.clientY - r.top) / r.height - 0.5) * 6; }
    if (dragging) {
      const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); vel = dx * 0.09;
      if (moved > 6 && !orbit.hasPointerCapture(e.pointerId)) orbit.setPointerCapture(e.pointerId); // a plain click still reaches its link
      rot = clamp(rot + vel, MIN - 12, 12);
    }
    renderOrbit();
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    snapTo(Math.round((rot + vel * 5) / STEP) * STEP);
  };
  orbit.addEventListener('pointerup', release);
  orbit.addEventListener('pointercancel', release);
  orbit.addEventListener('pointerleave', () => { release(); tiltX = 0; tiltY = 0; renderOrbit(); });
  orbit.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  orbit.addEventListener('dragstart', (e) => e.preventDefault());
  cards.forEach((c, i) => c.addEventListener('click', (e) => {
    if (moved > 6 || e.target.closest('.card-links a')) return;
    if (e.target.closest('a')) { if (c.classList.contains('is-front')) return; e.preventDefault(); }
    idle = 0; snapTo(-i * STEP);
  }));
  $('#orbit-prev').addEventListener('click', () => { idle = 0; snapTo(goal + STEP); });
  $('#orbit-next').addEventListener('click', () => { idle = 0; snapTo(goal - STEP); });
  let orbitVisible = false;
  let woke = false;
  new IntersectionObserver(([e]) => {
    orbitVisible = e.isIntersecting;
    // DocuSense runs on a server that sleeps when idle; nudge it awake once so its demo is ready
    if (orbitVisible && !woke) { woke = true; fetch('https://docusenseai-api.onrender.com/', { mode: 'no-cors' }).catch(() => {}); }
  }).observe(orbit);
  if (!calm) setInterval(() => {
    if (!orbitVisible || dragging || ++idle < 2) return;
    idle = 0;
    const next = Math.round(rot / STEP) * STEP - STEP;
    snapTo(next < MIN ? 0 : next);
  }, 2800);

  // ── skills: a physics playground, or the full list; family chips filter both ──
  const usage = {};
  const use = (s, l) => { (usage[s] ||= []).includes(l) || usage[s].push(l); };
  D.experience.forEach((x) => x.skills.forEach((s) => use(s, x.org)));
  D.projects.forEach((p) => p.skills.forEach((s) => use(s, p.name)));
  D.certs.forEach((c) => c.skills.forEach((s) => use(s, `${c.org} certificate`)));
  const usedText = (name) => (usage[name] ? usage[name].join(' · ') : 'Part of my everyday toolkit');

  const pit = $('#pit'), grid = $('#skill-grid'), tipEl = $('#pill-tip');
  const legend = $('#legend');
  let filter = null;
  const pills = [];

  legend.innerHTML = Object.entries(CAT).map(([k, c]) => {
    const n = D.skills.filter((s) => s.cat === k).length;
    return `<button type="button" data-cat="${k}" aria-pressed="false"><i style="background:${c.color}"></i>${esc(c.label)}<span>${n}</span></button>`;
  }).join('');

  grid.innerHTML = Object.entries(CAT).map(([k, c]) => {
    const items = D.skills.filter((s) => s.cat === k);
    return `<section class="fam" data-cat="${k}" style="--c:${c.color}">
      <h3><i></i>${esc(c.label)}<span>${items.length}</span></h3>
      <ul role="list">${items.map((s) => `<li><span class="sk">${esc(s.name)}</span><span class="used">${esc(usedText(s.name))}</span></li>`).join('')}</ul>
    </section>`;
  }).join('');

  function applyFilter(cat) {
    filter = filter === cat ? null : cat;
    $$('button', legend).forEach((b) => { const on = b.dataset.cat === filter; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
    legend.classList.toggle('has-filter', !!filter);
    pills.forEach((p) => p.el.classList.toggle('is-dim', !!filter && p.cat !== filter));
    $$('.fam', grid).forEach((f) => f.classList.toggle('is-dim', !!filter && f.dataset.cat !== filter));
  }
  legend.addEventListener('click', (e) => { const b = e.target.closest('button[data-cat]'); if (b) applyFilter(b.dataset.cat); });

  // the two views
  const tabPlay = $('#tab-play'), tabList = $('#tab-list');
  let view = 'play';
  function setView(v) {
    view = v;
    const play = v === 'play';
    tabPlay.classList.toggle('is-on', play); tabList.classList.toggle('is-on', !play);
    tabPlay.setAttribute('aria-selected', String(play)); tabList.setAttribute('aria-selected', String(!play));
    $('.view-toggle').classList.toggle('to-list', !play);
    pit.hidden = !play; grid.hidden = play;
    if (!play && G && !reduce) G.from($$('.fam', grid), { y: 30, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'expo.out' });
    if (play) startPhysics();
    if (G) ScrollTrigger.refresh();
  }
  tabPlay.addEventListener('click', () => setView('play'));
  tabList.addEventListener('click', () => setView('list'));

  // the hover card, placed above the pill and kept inside the box
  function showTip(p) {
    const c = CAT[p.cat];
    tipEl.innerHTML = `<b>${esc(p.name)}</b><span class="tip-cat"><i style="background:${c.color}"></i>${esc(c.label)}</span><span class="tip-used">${esc(usedText(p.name))}</span>`;
    const pr = pit.getBoundingClientRect(), r = p.el.getBoundingClientRect();
    tipEl.classList.add('show');
    const tw = tipEl.offsetWidth, th = tipEl.offsetHeight;
    let x = r.left - pr.left + r.width / 2 - tw / 2;
    let y = r.top - pr.top - th - 12;
    if (y < 10) y = r.bottom - pr.top + 12;
    x = clamp(x, 10, pr.width - tw - 10);
    tipEl.style.transform = `translate(${x}px, ${y}px)`;
  }
  const hideTip = () => tipEl.classList.remove('show');

  let physicsStarted = false;
  function startPhysics() {
    if (physicsStarted || view !== 'play') return;
    if (!window.Matter || reduce) { setView('list'); tabPlay.disabled = true; return; }
    physicsStarted = true;
    const { Engine, Bodies, Body, Composite, Constraint } = Matter;
    const engine = Engine.create({ gravity: { y: 1 } });
    const world = engine.world;

    // build the pills first so the box can be sized to hold all of them
    D.skills.forEach((s) => {
      const el = document.createElement('div');
      el.className = 'pill';
      el.innerHTML = `<i style="background:${CAT[s.cat].color}"></i>${esc(s.name)}`;
      el.dataset.cursor = 'Grab';
      el.setAttribute('aria-hidden', 'true');
      pit.appendChild(el);
      const p = { el, name: s.name, cat: s.cat, w: el.offsetWidth, h: el.offsetHeight, body: null };
      el.style.transform = 'translate(-999px, -999px)';
      if (filter && s.cat !== filter) el.classList.add('is-dim');
      pills.push(p);
    });
    let W = pit.clientWidth;
    // size the box from the pills' total area: a loose pile fills about 45% of the space it takes
    const fitHeight = () => {
      const area = pills.reduce((a, p) => a + (p.w + 6) * (p.h + 6), 0);
      pit.style.height = `${Math.round(Math.max(440, area / (W * 0.42) + 120))}px`;
    };
    fitHeight();
    let H = pit.clientHeight;

    let walls = [];
    const buildWalls = () => {
      Composite.remove(world, walls);
      const t = 400;
      walls = [
        Bodies.rectangle(W / 2, H + t / 2, W * 3, t, { isStatic: true }),
        Bodies.rectangle(W / 2, -t / 2, W * 3, t, { isStatic: true }),
        Bodies.rectangle(-t / 2, H / 2, t, H * 6, { isStatic: true }),
        Bodies.rectangle(W + t / 2, H / 2, t, H * 6, { isStatic: true })
      ];
      Composite.add(world, walls);
    };
    buildWalls();

    pills.forEach((p, i) => setTimeout(() => {
      p.body = Bodies.rectangle(p.w / 2 + 12 + Math.random() * Math.max(1, W - p.w - 24), p.h + 50 + Math.random() * 40, p.w, p.h, {
        chamfer: { radius: p.h / 2 }, restitution: 0.35, friction: 0.12, frictionAir: 0.018, density: 0.0018
      });
      Body.setAngle(p.body, (Math.random() - 0.5) * 0.6);
      Composite.add(world, p.body);
    }, i * 60));

    // grab and throw; hovering never moves a pill, so the card is easy to read
    let held = null, spring = null;
    const local = (e) => { const r = pit.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const pillOf = (t) => pills.find((p) => t && t.closest && p.el === t.closest('.pill'));
    pit.addEventListener('pointerover', (e) => { const p = pillOf(e.target); if (p && p.body) showTip(p); });
    pit.addEventListener('pointerout', (e) => { if (!held && pillOf(e.target) && !pillOf(e.relatedTarget)) hideTip(); });
    pit.addEventListener('pointerdown', (e) => {
      const p = pillOf(e.target);
      if (!p || !p.body) return;
      e.preventDefault();
      held = p;
      p.el.classList.add('is-held');
      const pt = local(e);
      spring = Constraint.create({ pointA: pt, bodyB: p.body, pointB: { x: pt.x - p.body.position.x, y: pt.y - p.body.position.y }, stiffness: 0.16, damping: 0.08, length: 0 });
      Composite.add(world, spring);
      pit.setPointerCapture(e.pointerId);
      showTip(p);
    });
    pit.addEventListener('pointermove', (e) => { if (spring) { spring.pointA = local(e); showTip(held); } });
    const drop = () => {
      if (!spring) return;
      Composite.remove(world, spring); spring = null;
      held.el.classList.remove('is-held'); held = null;
      hideTip();
    };
    pit.addEventListener('pointerup', drop);
    pit.addEventListener('pointercancel', drop);
    pit.addEventListener('dblclick', () => pills.forEach((p) => p.body && Body.applyForce(p.body, p.body.position, { x: (Math.random() - 0.5) * 0.06 * p.body.mass, y: -0.1 * p.body.mass })));

    let live = true, last = performance.now();
    new IntersectionObserver(([e]) => { live = e.isIntersecting; last = performance.now(); }).observe(pit);
    new ResizeObserver(() => {
      if (pit.hidden || !pit.clientWidth || pit.clientWidth === W) return;
      W = pit.clientWidth; fitHeight(); H = pit.clientHeight; buildWalls();
    }).observe(pit);
    const step = (now) => {
      if (live && !pit.hidden) {
        Engine.update(engine, Math.min(1000 / 50, now - last));
        for (const p of pills) {
          if (!p.body) continue;
          const b = p.body;
          // pills right themselves once they slow down, so every label stays readable
          if (p !== held && Math.abs(b.angularVelocity) < 0.05) Body.setAngularVelocity(b, b.angularVelocity - b.angle * 0.04);
          if (b.position.y > H + 40 || b.position.y < -40 || b.position.x < -40 || b.position.x > W + 40) { Body.setPosition(b, { x: W / 2, y: p.h + 60 }); Body.setVelocity(b, { x: 0, y: 0 }); }
          p.el.style.transform = `translate(${b.position.x - p.w / 2}px, ${b.position.y - p.h / 2}px) rotate(${b.angle}rad)`;
        }
      }
      last = now;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  new IntersectionObserver(([e]) => { if (e.isIntersecting) startPhysics(); }, { threshold: 0.2 }).observe(pit);
  // on a phone the full list is the better first view; the playground is one tap away
  if (innerWidth < 700) setView('list');

  // ── resume console ──
  const input = $('#ask-q'), answer = $('#answer'), sources = $('#sources'), meta = $('#ask-meta'), chips = $$('#ask-chips button');
  let asked = false;
  function ask(q) {
    q = (q || '').trim();
    if (!q || !window.RAG) return;
    asked = true;
    input.value = q;
    chips.forEach((c) => c.classList.toggle('is-on', c.textContent === q));
    const r = RAG.retrieve(q);
    const { text } = RAG.compose(r.top);
    const found = r.top.filter((x, i) => (i === 0 ? x.score > 0.05 : x.score > 0.15));
    if (window.World) window.World.pulse();
    answer.innerHTML = text.split(/(\s+)/).map((w) => (/\s/.test(w) ? w : `<span class="w">${esc(w)}</span>`)).join('');
    if (G && !reduce) G.from($$('.w', answer), { opacity: 0, y: 10, filter: 'blur(6px)', duration: 0.5, stagger: 0.014, ease: 'power3.out' });
    const max = Math.max(0.01, ...found.map((x) => x.score));
    sources.innerHTML = found.map((x) => `<li><a href="${x.chunk.anchor}"><span class="src-top"><span>${esc(x.chunk.title)}</span><span class="mono">${x.score.toFixed(2)}</span></span><span class="src-bar"><i data-w="${(x.score / max) * 100}"></i></span></a></li>`).join('');
    requestAnimationFrame(() => $$('.src-bar i', sources).forEach((i) => { i.style.width = `${i.dataset.w}%`; }));
    meta.textContent = `${r.ms.toFixed(2)} ms to rank ${RAG.size} passages · ${r.terms} query terms`;
  }
  $('#ask-form').addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); });
  chips.forEach((c) => c.addEventListener('click', () => ask(c.textContent)));

  // ── contact ──
  $('#copy-email').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(D.email); toast('Email copied to your clipboard'); } catch { location.href = `mailto:${D.email}`; }
  });
  const clock = $('#clock');
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: D.timezone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const tick = () => { clock.textContent = `Delhi ${fmt.format(new Date())} IST`; };
  tick(); setInterval(tick, 1000);
  $('#year').textContent = new Date().getFullYear();

  // the marquee runs on its own and speeds up / skews with scroll velocity
  const track = $('#marquee');
  if (G && !reduce) {
    let x = 0, dir = -1, skew = 0;
    G.ticker.add(() => {
      const v = lenis ? lenis.velocity : 0;
      if (v) dir = v > 0 ? -1 : 1;
      x += dir * (1.1 + Math.min(Math.abs(v) * 0.35, 14));
      const half = track.scrollWidth / 2;
      if (x < -half) x += half;
      if (x > 0) x -= half;
      skew += (clamp(v * -0.4, -14, 14) - skew) * 0.12;
      track.style.transform = `translate3d(${x}px,0,0) skewX(${skew}deg)`;
    });
  }

  // ── motion on arrival ──
  function motion() {
    setTimeout(() => nav.classList.add('is-in'), reduce ? 0 : 250);
    if (!G || reduce) return;
    G.from('.tagline [data-prox] .word', { yPercent: 110, opacity: 0, rotate: 4, duration: 1, stagger: 0.035, ease: 'expo.out', delay: 0.9 });
    G.from('.hero-actions > *, .hero-meta > *', { y: 24, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out', delay: 1.3 });

    $$('.title').forEach((t) => G.from($$('.word', t), {
      yPercent: 115, rotate: 5, opacity: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out',
      scrollTrigger: { trigger: t, start: 'top 85%', once: true }
    }));
    $$('.label, .sec-sub, .stack-tools, .orbit-ui').forEach((el) => G.from(el, { y: 24, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));

    G.to('#statement .w', { opacity: 1, stagger: 0.12, ease: 'none', scrollTrigger: { trigger: '#statement', start: 'top 78%', end: 'bottom 40%', scrub: 0.6 } });
    G.from('.stat', { y: 40, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: '.stats', start: 'top 82%', once: true } });
    $$('[data-count]').forEach((n) => {
      const end = parseFloat(n.dataset.count), dec = +(n.dataset.dec || 0), o = { v: 0 };
      n.textContent = (0).toFixed(dec);
      G.to(o, { v: end, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: n, start: 'top 88%', once: true }, onUpdate: () => { n.textContent = o.v.toFixed(dec); } });
    });

    // stacking cards: each earlier card sinks back as the next slides over it
    const runs = $$('.run');
    runs.forEach((r, i) => {
      if (i === runs.length - 1) return;
      G.fromTo(r, { scale: 1, filter: 'brightness(1)' }, { scale: 0.92 - (runs.length - 2 - i) * 0.03, filter: 'brightness(0.55)', ease: 'none', scrollTrigger: { trigger: runs[i + 1], start: 'top bottom', end: 'top 180px', scrub: true } });
    });

    G.from('.orbit', { opacity: 0, scale: 0.85, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.orbit', start: 'top 80%', once: true } });
    G.from('.pit', { opacity: 0, y: 60, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.pit', start: 'top 85%', once: true } });
    G.from('.console', { opacity: 0, y: 60, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.console', start: 'top 85%', once: true } });
    G.from('.badge, .contact-row', { opacity: 0, y: 40, duration: 1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.contact-grid', start: 'top 85%', once: true } });
  }

  // ── sections tell the world which form to take; wired last so every handler exists ──
  function watch() {
    const links = $$('.nav-links a');
    const onSection = (s) => {
      const form = +s.dataset.form;
      const side = s.dataset.side === 'right';
      window.__morph = form;
      window.__side = side;
      if (window.World) window.World.go(form, side);
      links.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === `#${s.id}`));
      if (s.id === 'ask' && !asked) ask(chips[0].textContent);
    };
    $$('main > section').forEach((s) => {
      if (G) ScrollTrigger.create({ trigger: s, start: 'top 55%', end: 'bottom 55%', onToggle: (self) => self.isActive && onSection(s) });
    });
    if (!G) {
      const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && onSection(e.target)), { rootMargin: '-50% 0px -50% 0px' });
      $$('main > section').forEach((s) => io.observe(s));
    }
  }

  const fontsReady = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 700))]);
  fontsReady.then(() => { motion(); watch(); if (G) ScrollTrigger.refresh(); });
})();
