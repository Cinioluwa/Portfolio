/* =============================================================
   blob.js: an amorphous, living frame for the portrait
   The photo is clipped by a closed curve that slowly breathes,
   leans toward the pointer, and wobbles when you scroll fast.
   A loose outline traces it a beat behind, like a pen sketch.
   No JS: the plain rectangle stays. Reduced motion: one still blob.
   ============================================================= */
(function () {
  'use strict';
  var wrap = document.getElementById('profile-photo-wrap');
  var frame = wrap && wrap.querySelector('.photo-frame');
  if (!frame || !window.requestAnimationFrame) return;

  var NS = 'http://www.w3.org/2000/svg';
  var REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ASPECT = 4 / 3; // frame height / width, keeps the blob round on screen

  // clip path in bounding-box units, so it scales with the frame
  var defs = document.createElementNS(NS, 'svg');
  defs.setAttribute('width', '0'); defs.setAttribute('height', '0');
  defs.setAttribute('aria-hidden', 'true');
  defs.style.position = 'absolute';
  var cp = document.createElementNS(NS, 'clipPath');
  cp.setAttribute('id', 'portrait-blob');
  cp.setAttribute('clipPathUnits', 'objectBoundingBox');
  var clipPath = document.createElementNS(NS, 'path');
  cp.appendChild(clipPath); defs.appendChild(cp); wrap.appendChild(defs);

  // the sketch outline sits on top, outside the clip
  var ink = document.createElementNS(NS, 'svg');
  ink.setAttribute('class', 'blob-ink');
  ink.setAttribute('viewBox', '0 0 1 1');
  ink.setAttribute('preserveAspectRatio', 'none');
  ink.setAttribute('aria-hidden', 'true');
  var inkPath = document.createElementNS(NS, 'path');
  inkPath.setAttribute('vector-effect', 'non-scaling-stroke');
  ink.appendChild(inkPath); wrap.appendChild(ink);

  var N = 13;
  var pts = [];
  for (var i = 0; i < N; i++) {
    pts.push({
      a: (i / N) * Math.PI * 2 - Math.PI / 2,
      f1: 0.35 + Math.random() * 0.35, p1: Math.random() * 6.28,
      f2: 0.9 + Math.random() * 0.6,  p2: Math.random() * 6.28,
      jag: (Math.random() - 0.5) * 0.16 + (i % 4 === 1 ? -0.07 : 0), // fixed irregularity, the hand-drawn part
      push: 0, vel: 0                     // spring state for the pointer bulge
    });
  }
  // never bite into the head: the top of the frame stays full
  pts.forEach(function (p) { if (Math.sin(p.a) < -0.8) p.jag = Math.max(p.jag, 0); });

  var mouse = { x: 0.5, y: 0.5, near: 0 };
  var wobble = 0, lastY = scrollY, t0 = performance.now();

  function onMove(e) {
    var r = frame.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / r.width;
    mouse.y = (e.clientY - r.top) / r.height;
    var dx = (mouse.x - 0.5), dy = (mouse.y - 0.5) * ASPECT;
    var d = Math.sqrt(dx * dx + dy * dy);
    mouse.near = Math.max(0, 1 - Math.max(0, d - 0.35) / 0.9); // 1 inside, fades out ~1 frame away
  }
  function onLeave() { mouse.near = 0; }
  addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);
  addEventListener('scroll', function () {
    var y = scrollY;
    wobble = Math.min(1, wobble + Math.abs(y - lastY) / 600);
    lastY = y;
  }, { passive: true });

  // superellipse base: rounder than a box, fuller than a circle
  function base(a) {
    var c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), n = 2.4;
    return Math.pow(Math.pow(c, n) + Math.pow(s, n), -1 / n);
  }

  function shape(t, lag, scale) {
    var out = [];
    for (var i = 0; i < N; i++) {
      var p = pts[i], tt = t - lag;
      var breathe = 0.06 * Math.sin(tt * p.f1 + p.p1) + 0.025 * Math.sin(tt * p.f2 + p.p2);
      var shake = wobble * 0.05 * Math.sin(tt * 7 + p.p2 * 3);
      var r = 0.45 * base(p.a) * (1 + p.jag + breathe + shake + p.push) * scale;
      var x = 0.5 + Math.cos(p.a) * r;
      var y = 0.5 + Math.sin(p.a) * r;
      out.push([Math.min(0.995, Math.max(0.005, x)), Math.min(0.995, Math.max(0.005, y))]);
    }
    return out;
  }

  // Catmull-Rom through the points, as closed cubic beziers
  function toPath(P) {
    var n = P.length, d = 'M' + P[0][0].toFixed(4) + ',' + P[0][1].toFixed(4);
    for (var i = 0; i < n; i++) {
      var p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
      d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(4) + ',' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(4) +
           ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(4) + ',' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(4) +
           ' ' + p2[0].toFixed(4) + ',' + p2[1].toFixed(4);
    }
    return d + 'Z';
  }

  function step(dt) {
    var ma = Math.atan2(mouse.y - 0.5, mouse.x - 0.5);
    for (var i = 0; i < N; i++) {
      var p = pts[i];
      var diff = Math.atan2(Math.sin(p.a - ma), Math.cos(p.a - ma));
      var target = mouse.near * 0.2 * Math.exp(-(diff * diff) / 0.5) - mouse.near * 0.03;
      // underdamped spring: it overshoots a little, which reads as soft
      p.vel += (target - p.push) * 90 * dt - p.vel * 9 * dt;
      p.push += p.vel * dt;
    }
    wobble *= Math.pow(0.08, dt);
  }

  function draw(t) {
    clipPath.setAttribute('d', toPath(shape(t, 0, 1)));
    inkPath.setAttribute('d', toPath(shape(t, 0.9, 1.035)));
  }

  wrap.classList.add('blob-on');
  frame.style.clipPath = 'url(#portrait-blob)';
  frame.style.webkitClipPath = 'url(#portrait-blob)';

  if (REDUCED) { draw(0); return; }

  var on = true, running = false, last = 0;
  function start() {
    if (running || !on || document.hidden) return;
    running = true; last = performance.now(); requestAnimationFrame(loop);
  }
  function loop(now) {
    if (!on || document.hidden) { running = false; return; }
    var dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
    step(dt);
    draw((now - t0) / 1000);
    requestAnimationFrame(loop);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      on = es[0].isIntersecting; start();
    }, { rootMargin: '15% 0px' }).observe(wrap);
  }
  document.addEventListener('visibilitychange', start);
  draw(0);
  start();
})();
