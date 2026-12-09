/* =============================================================
   depth.js: scroll depth for the 2D site
   1. The Reveal portrait: background plate and subject drift apart
   2. V. The Board: a PCB stackup that comes apart and goes back
   Transform-only. Off under prefers-reduced-motion.
   ============================================================= */
(function () {
  'use strict';

  var REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ease = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  var ramp = function (t, a, b) { return ease((t - a) / (b - a)); };
  var VH = innerHeight;

  var jobs = [];
  var queued = false;
  function frame() {
    queued = false;
    for (var i = 0; i < jobs.length; i++) if (jobs[i].on) jobs[i].run();
  }
  function kick() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', function () {
    VH = innerHeight;
    for (var i = 0; i < jobs.length; i++) if (jobs[i].resize) jobs[i].resize();
    kick();
  });
  function watch(el, job) {
    jobs.push(job);
    if (!('IntersectionObserver' in window)) { job.on = true; return; }
    new IntersectionObserver(function (es) {
      job.on = es[0].isIntersecting;
      if (job.on) kick();
    }, { rootMargin: '20% 0px' }).observe(el);
  }

  /* ─────────────────────────────────────────────
     1. PORTRAIT DEPTH
     Both layers start registered (identical box and scale), so the
     filled-in plate behind him never shows at rest. As the photo
     travels up the screen he rises and grows a touch while the
     background sinks: he steps out of the frame, not sideways.
  ───────────────────────────────────────────── */
  (function portrait() {
    var wrap = document.getElementById('profile-photo-wrap');
    var box = wrap && wrap.querySelector('.photo-frame');
    if (!box || REDUCED) return;
    var bg = box.querySelector('.photo-bg');
    var sj = box.querySelector('.photo-subject');
    if (!bg || !sj) return;
    var ready = function (img) {
      if (img.complete && img.naturalWidth) return Promise.resolve();
      return new Promise(function (ok, no) { img.onload = ok; img.onerror = no; });
    };
    Promise.all([ready(bg), ready(sj)]).then(function () {
      wrap.classList.add('depth-on');
      var job = {
        run: function () {
          var r = box.getBoundingClientRect();
          // 0 when the photo's bottom meets the viewport bottom, 1 when its top leaves
          var p = clamp((VH - r.top) / (VH + r.height), 0, 1);
          var h = r.height;
          bg.style.transform = 'translate3d(0,' + (p * 0.016 * h).toFixed(2) + 'px,0) scale(1.06)';
          sj.style.transform = 'translate3d(0,' + (-p * 0.024 * h).toFixed(2) + 'px,0) scale(' + (1.06 + p * 0.03).toFixed(4) + ')';
        }
      };
      watch(box, job);
      job.run();
    }, function () { /* a layer failed: the flat photo stays */ });
  })();

  /* ─────────────────────────────────────────────
     2. THE BOARD: exploded stackup
  ───────────────────────────────────────────── */
  var sec = document.getElementById('stack');
  var view = sec && sec.querySelector('.stack-view');
  if (!view) return;
  var iso = view.querySelector('.stack-iso');
  var legend = sec.querySelector('.stack-legend');
  var items = legend ? legend.querySelectorAll('li') : [];
  var lines = sec.querySelectorAll('.stack-line');
  var cta = sec.querySelector('.stack-cta');
  var stateEl = sec.querySelector('[data-stack-view]');
  var NS = 'http://www.w3.org/2000/svg';

  /* Board art. 440 x 300 units, shared by every layer so pads,
     vias and holes register when the stack is closed. */
  var W = 440, H = 300;
  var PARTS = [
    { r: 'U1', n: 'ECHO',       x: 34,  y: 30,  w: 118, h: 70, pins: 7, top: true },
    { r: 'U2', n: 'FLIGHT',     x: 182, y: 22,  w: 84,  h: 82, pins: 5, top: true },
    { r: 'U3', n: 'GEMJUDGE',   x: 300, y: 34,  w: 104, h: 58, pins: 6, top: true },
    { r: 'U4', n: 'BOOKREC',    x: 40,  y: 186, w: 80,  h: 70, pins: 4 },
    { r: 'U5', n: 'ORANGECART', x: 146, y: 194, w: 124, h: 58, pins: 7 },
    { r: 'U6', n: 'TRIPLEDOTS', x: 296, y: 182, w: 104, h: 74, pins: 6 }
  ];
  var BUS_Y = 124, BUS_STEP = 6, BUS_N = 8;
  var busY = function (k) { return BUS_Y + k * BUS_STEP; };
  var HOLES = [[14, 14], [W - 14, 14], [W - 14, H - 14], [14, H - 14]];

  var pads = [];      // [x, y, w, h]
  var traces = [];    // path d strings
  var vias = [];      // [x, y]
  PARTS.forEach(function (p, pi) {
    for (var i = 0; i < p.pins; i++) {
      var px = p.x + (i + 1) * p.w / (p.pins + 1);
      pads.push([px - 2.5, p.y - 7, 5, 7]);
      pads.push([px - 2.5, p.y + p.h, 5, 7]);
    }
    // two pins per part drop into the bus, each landing on its own line
    [1, p.pins - 2].forEach(function (pin, j) {
      var px = p.x + (pin + 1) * p.w / (p.pins + 1);
      var k = (pi * 3 + j * 4) % BUS_N;
      var y0 = p.top ? p.y + p.h + 7 : p.y - 7;
      var y1 = busY(k);
      var dir = p.top ? 1 : -1;
      var bend = y1 - dir * 6;
      traces.push('M' + px + ' ' + y0 + 'L' + px + ' ' + bend + 'L' + (px + 6) + ' ' + y1);
      vias.push([px + 6, y1]);
    });
  });
  for (var k = 0; k < BUS_N; k++) {
    traces.push('M22 ' + busY(k) + 'L' + (W - 22) + ' ' + busY(k));
    vias.push([44 + k * 50, busY(k)]);   // the 8 stops
  }
  // edge connector on the left, fed from U1 and U4
  for (var f = 0; f < 5; f++) pads.push([0, 112 + f * 14 - 54, 12, 8]);
  traces.push('M12 62L24 62L24 40L34 40', 'M12 76L28 76L28 96', 'M12 90L20 90L20 214L40 214');

  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var a in attrs) n.setAttribute(a, attrs[a]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function svg() {
    return el('svg', { viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'none' });
  }
  function rect(g, r, attrs) {
    var a = { x: r[0], y: r[1], width: r[2], height: r[3] };
    for (var k in attrs) a[k] = attrs[k];
    return el('rect', a, g);
  }

  var LAYERS = [
    function silk(s) {
      var g = el('g', { fill: 'none', stroke: 'rgba(242,236,224,.88)', 'stroke-width': 1.1 }, s);
      PARTS.forEach(function (p) {
        rect(g, [p.x - 4, p.y - 10, p.w + 8, p.h + 20]);
        el('circle', { cx: p.x + 3, cy: p.y + 4, r: 1.6, fill: 'rgba(242,236,224,.88)', stroke: 'none' }, g);
        var t = el('text', { x: p.x - 4, y: p.y - 14, 'font-size': 8.5, fill: 'rgba(242,236,224,.88)', stroke: 'none' }, g);
        t.textContent = p.r;
        var n = el('text', { x: p.x + p.w / 2, y: p.y + p.h / 2 + 3, 'font-size': 8, 'text-anchor': 'middle', 'letter-spacing': '.12em', fill: 'rgba(242,236,224,.7)', stroke: 'none' }, g);
        n.textContent = p.n;
      });
      HOLES.forEach(function (h) { el('circle', { cx: h[0], cy: h[1], r: 9 }, g); });
      for (var k = 0; k < BUS_N; k++) {
        var t = el('text', { x: 40 + k * 50, y: BUS_Y - 6, 'font-size': 6.5, fill: 'rgba(242,236,224,.55)', stroke: 'none' }, g);
        t.textContent = 'TP' + (k + 1);
      }
      var a = el('text', { x: W - 30, y: H - 10, 'font-size': 7.5, 'text-anchor': 'end', 'letter-spacing': '.18em', fill: 'rgba(242,236,224,.6)', stroke: 'none' }, g);
      a.textContent = 'COVENANT ADEOGO  /  CA-01';
      var j = el('text', { x: 16, y: 44, 'font-size': 7, fill: 'rgba(242,236,224,.6)', stroke: 'none' }, g);
      j.textContent = 'J1';
    },
    function mask(s) {
      var defs = el('defs', {}, s);
      var m = el('mask', { id: 'stk-openings' }, defs);
      rect(m, [0, 0, W, H], { fill: '#fff' });
      pads.forEach(function (p) { rect(m, [p[0] - 1.5, p[1] - 1.5, p[2] + 3, p[3] + 3], { fill: '#000' }); });
      vias.forEach(function (v) { el('circle', { cx: v[0], cy: v[1], r: 4, fill: '#000' }, m); });
      HOLES.forEach(function (h) { el('circle', { cx: h[0], cy: h[1], r: 8, fill: '#000' }, m); });
      var grad = el('linearGradient', { id: 'stk-sheen', x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
      el('stop', { offset: 0, 'stop-color': '#16261c' }, grad);
      el('stop', { offset: 1, 'stop-color': '#0b140f' }, grad);
      rect(s, [0, 0, W, H], { fill: 'url(#stk-sheen)', mask: 'url(#stk-openings)', opacity: .94 });
      var ghost = el('g', { fill: 'none', stroke: 'rgba(242,236,224,.07)', 'stroke-width': 3, mask: 'url(#stk-openings)' }, s);
      traces.forEach(function (d) { el('path', { d: d }, ghost); });
    },
    function copperTop(s) {
      var g = el('g', { fill: 'none', stroke: '#c98652', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, s);
      traces.forEach(function (d) { el('path', { d: d }, g); });
      var f = el('g', { fill: '#d9a06c' }, s);
      pads.forEach(function (p) { rect(f, p); });
      vias.forEach(function (v) {
        el('circle', { cx: v[0], cy: v[1], r: 3.4 }, f);
        el('circle', { cx: v[0], cy: v[1], r: 1.4, fill: '#050505' }, s);
      });
      HOLES.forEach(function (h) {
        el('circle', { cx: h[0], cy: h[1], r: 8, fill: 'none', stroke: '#c98652', 'stroke-width': 2.4 }, s);
      });
    },
    function core(s) {
      var defs = el('defs', {}, s);
      var pat = el('pattern', { id: 'stk-weave', width: 8, height: 8, patternUnits: 'userSpaceOnUse' }, defs);
      el('path', { d: 'M0 2h8M0 6h8', stroke: 'rgba(255,236,190,.07)', 'stroke-width': 2 }, pat);
      el('path', { d: 'M2 0v8M6 0v8', stroke: 'rgba(0,0,0,.18)', 'stroke-width': 1 }, pat);
      rect(s, [0, 0, W, H], { fill: '#4b4430' });
      rect(s, [0, 0, W, H], { fill: 'url(#stk-weave)' });
      vias.forEach(function (v) {
        el('circle', { cx: v[0], cy: v[1], r: 2.6, fill: '#9a6338' }, s);
        el('circle', { cx: v[0], cy: v[1], r: 1.4, fill: '#050505' }, s);
      });
      HOLES.forEach(function (h) { el('circle', { cx: h[0], cy: h[1], r: 6.5, fill: '#050505' }, s); });
    },
    function copperBottom(s) {
      rect(s, [0, 0, W, H], { fill: '#a5643a' });
      var g = el('g', {}, s);
      vias.forEach(function (v, i) {
        if (i % 3 === 0) {          // thermal relief: four spokes into the pour
          el('circle', { cx: v[0], cy: v[1], r: 5.2, fill: '#050505' }, g);
          ['M-6 0h12', 'M0 -6v12'].forEach(function (d) {
            el('path', { d: d, transform: 'translate(' + v[0] + ' ' + v[1] + ')', stroke: '#a5643a', 'stroke-width': 1.6 }, g);
          });
        } else {
          el('circle', { cx: v[0], cy: v[1], r: 4.6, fill: '#050505' }, g);
          el('circle', { cx: v[0], cy: v[1], r: 2.6, fill: '#c98652' }, g);
        }
        el('circle', { cx: v[0], cy: v[1], r: 1.4, fill: '#050505' }, g);
      });
      HOLES.forEach(function (h) { el('circle', { cx: h[0], cy: h[1], r: 9.5, fill: '#050505' }, g); });
      // etched on the bottom side, so it reads mirrored from above
      var t = el('text', { x: 0, y: 0, 'font-size': 26, 'letter-spacing': '.2em', fill: 'rgba(5,5,5,.35)', transform: 'translate(' + (W / 2 + 40) + ' ' + (H / 2 + 60) + ') scale(-1 1)' }, s);
      t.textContent = 'GND';
    }
  ];

  var plies = LAYERS.map(function (draw, i) {
    var d = document.createElement('div');
    d.className = 'ply ply-' + i;
    var s = svg();
    draw(s);
    d.appendChild(s);
    if (i === 3) {                 // the core is the only layer with real thickness
      ['front', 'side'].forEach(function (n) {
        var e = document.createElement('i'); e.className = 'ply-edge ply-edge-' + n; d.appendChild(e);
      });
    }
    var a = document.createElement('i'); a.className = 'ply-anchor'; d.appendChild(a);
    iso.appendChild(d);
    return { el: d, anchor: a };
  });

  var leaders = el('svg', { class: 'stack-leaders', 'aria-hidden': 'true' });
  view.appendChild(leaders);
  var leaderLines = plies.map(function () {
    return {
      line: el('polyline', { fill: 'none', stroke: 'rgba(242,236,224,.35)', 'stroke-width': 1 }, leaders),
      dot: el('circle', { r: 2.5, fill: 'var(--paper)' }, leaders)
    };
  });
  var pins = plies.map(function (_, i) {
    var b = document.createElement('b');
    b.className = 'stack-pin'; b.textContent = i + 1; b.setAttribute('aria-hidden', 'true');
    view.appendChild(b);
    return b;
  });

  var heights = [], wide = false, scale = 1, shift = 0, stageEl = sec.querySelector('.stack-stage');
  function resize() {
    wide = innerWidth > 1150;
    sec.classList.toggle('stack-wide', wide);
    var vw = view.clientWidth, vh = view.clientHeight;
    var callout = wide && items[0] ? items[0].offsetWidth : 0;
    var room = wide ? vw - callout - 40 : vw - 34;   // phones: keep the number pins on screen
    scale = clamp(Math.min(room / 540, vh / (wide ? 600 : 580)), 0.42, 1.2);
    heights = Array.prototype.map.call(items, function (li) { return li.offsetHeight || 50; });
    view.style.setProperty('--s', scale.toFixed(3));
    iso.style.left = room / 2 + 'px';
    shift = wide ? (vw - room) / 2 * 0.75 : 0;
  }

  var GAP = 74;
  function place(t) {
    // per-layer lift: top layer leaves first and comes home last
    var e = [];
    for (var i = 0; i < 5; i++) {
      var open = ramp(t, 0.06 + i * 0.035, 0.36 + i * 0.035);
      var shut = ramp(t, 0.64 + (4 - i) * 0.025, 0.80 + (4 - i) * 0.025);
      e.push(open * (1 - shut));
    }
    var dive = ramp(t, 0.80, 0.97);
    var rx = 58 - 22 * dive;
    var rz = -40 + 12 * t;
    var k = 1 + 0.1 * dive;
    // assembled, the board sits centred in its column; opened, it slides left to make room for the callouts
    var eMax = Math.max(e[0], e[1], e[2], e[3], e[4]);
    var dx = wide ? shift * (1 - eMax) : 0;
    var dy = 105 * scale * eMax;   // the top layers lift, so lower the whole stack to keep it centred
    iso.style.transform = 'translate(calc(-50% + ' + dx.toFixed(1) + 'px),calc(-50% + ' + dy.toFixed(1) + 'px)) rotateX(' + rx.toFixed(2) + 'deg) rotateZ(' + rz.toFixed(2) + 'deg) scale(' + k.toFixed(4) + ')';
    for (var j = 0; j < 5; j++) {
      var z = (4 - j) * (1.5 + GAP * e[j]);
      plies[j].el.style.transform = 'translateZ(' + (z * scale).toFixed(2) + 'px)';
    }

    // callouts follow each layer's front-right corner
    var vr = view.getBoundingClientRect();
    var pts = plies.map(function (p) {
      var r = p.anchor.getBoundingClientRect();
      return [r.left - vr.left, r.top - vr.top];
    });
    var lr = legend ? legend.getBoundingClientRect() : vr;
    var ox = vr.left - lr.left, oy = vr.top - lr.top;
    var colX = Math.max.apply(null, pts.map(function (p) { return p[0]; })) + 34;
    var act = REDUCED ? -1 : clamp(Math.floor((t - 0.3) / 0.075), 0, 4);
    var ys = pts.map(function (p) { return p[1]; });
    for (var q = 1; q < 5; q++) {
      var need = (heights[q - 1] || 50) + 12;
      if (ys[q] < ys[q - 1] + need) ys[q] = ys[q - 1] + need;
    }
    for (var m = 0; m < 5; m++) {
      var vis = ramp(e[m], 0.35, 0.8);
      var P = pts[m];
      if (wide && items[m]) {
        items[m].style.transform = 'translate(' + (colX + ox).toFixed(1) + 'px,' + (ys[m] - 9 + oy).toFixed(1) + 'px)';
        items[m].style.opacity = vis.toFixed(3);
      } else if (items[m]) {
        items[m].style.transform = '';
        items[m].style.opacity = m === act ? vis.toFixed(3) : '';
        items[m].classList.toggle('is-active', m === act);
        leaderLines[m].line.setAttribute('points', P[0].toFixed(1) + ',' + P[1].toFixed(1) + ' ' + (colX - 26).toFixed(1) + ',' + ys[m].toFixed(1) + ' ' + (colX - 8).toFixed(1) + ',' + ys[m].toFixed(1));
      }
      leaderLines[m].line.style.opacity = wide ? vis : 0;
      leaderLines[m].dot.setAttribute('cx', P[0].toFixed(1));
      leaderLines[m].dot.setAttribute('cy', P[1].toFixed(1));
      leaderLines[m].dot.style.opacity = wide ? vis : 0;
      pins[m].style.transform = 'translate(' + (P[0] + 8).toFixed(1) + 'px,' + (P[1] - 9).toFixed(1) + 'px)';
      pins[m].style.opacity = wide ? 0 : (vis * (m === act || act < 0 ? 1 : 0.55)).toFixed(3);
      pins[m].classList.toggle('is-active', !wide && m === act);
      if (items[m]) items[m].classList.toggle('is-lit', vis > 0.5);
    }

    // copy: three captions cross-fade, the CTA lights up at the end
    var cap = [1 - ramp(t, 0.12, 0.2), ramp(t, 0.22, 0.3) * (1 - ramp(t, 0.66, 0.74)), ramp(t, 0.76, 0.84)];
    for (var c = 0; c < lines.length; c++) {
      lines[c].style.opacity = cap[c].toFixed(3);
      lines[c].style.transform = 'translateY(' + ((1 - cap[c]) * 8).toFixed(1) + 'px)';
      lines[c].setAttribute('aria-hidden', cap[c] < 0.5 ? 'true' : 'false');
    }
    if (cta) cta.classList.toggle('is-live', t > 0.8);
    if (stateEl) stateEl.textContent = t > 0.82 ? 'ASSEMBLED' : (e[0] > 0.5 ? 'EXPLODED' : 'ASSEMBLED');
  }

  if (REDUCED) {
    // no scroll choreography: show it opened up, with the labels and the way in
    sec.classList.add('stack-still');
    resize();
    place(0.5);
    for (var c = 0; c < lines.length; c++) { lines[c].style.opacity = 1; lines[c].style.transform = 'none'; lines[c].removeAttribute('aria-hidden'); }
    if (cta) cta.classList.add('is-live');
    addEventListener('resize', function () { resize(); place(0.5); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { resize(); place(0.5); });
    return;
  }

  sec.classList.add('stack-live');
  resize();
  // callout heights depend on the web fonts; measure again once they land
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { resize(); kick(); });
  var job = {
    run: function () {
      var r = sec.getBoundingClientRect();
      var t = clamp(-r.top / (r.height - VH), 0, 1);
      place(t);
    },
    resize: resize
  };
  watch(sec, job);
  job.run();
})();
