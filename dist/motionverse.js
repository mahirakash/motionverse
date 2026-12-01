/*! Motionverse v0.1.0 — free animated canvas backgrounds — MIT licence */
(function (g) {
function kkStage(el, o, setup) {
  o = o || {};
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  var c = document.createElement('canvas');
  c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
  el.insertBefore(c, el.firstChild);
  var x = c.getContext('2d');
  var dpr = Math.min(o.dpr || window.devicePixelRatio || 1, 2);
  var hex = String(o.color || '#5ee6a8').replace('#', '');
  if (hex.length === 3) hex = hex.split('').map(function (h) { return h + h; }).join('');
  var n = parseInt(hex, 16) || 0, R = n >> 16 & 255, G = n >> 8 & 255, B = n & 255;
  var mx = Math.max(R, G, B) / 255, mn = Math.min(R, G, B) / 255, H = 0, S = 0, L = (mx + mn) / 2, d = mx - mn;
  if (d) {
    S = L > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    var r = R / 255, g = G / 255, b = B / 255;
    H = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  }
  var cl = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
  var bgs = String(o.bg || '#0b0f0e'), bh = bgs.replace('#', ''), light = false;
  if (bgs[0] === '#') { if (bh.length === 3) bh = bh.split('').map(function (h) { return h + h; }).join(''); var bn = parseInt(bh, 16); light = (0.299 * (bn >> 16 & 255) + 0.587 * (bn >> 8 & 255) + 0.114 * (bn & 255)) / 255 > 0.6; }
  if (o.light != null) light = !!o.light;
  var HR = light ? R * 0.3 : 255, HG = light ? G * 0.3 : 255, HB = light ? B * 0.3 : 255;
  var s = {
    x: x, c: c, w: 1, h: 1, t: 0, mx: -1e4, my: -1e4, over: false, clicks: [], o: o,
    speed: o.speed == null ? 1 : o.speed, density: o.density == null ? 1 : o.density,
    bg: bgs, rgb: [R, G, B], light: light, blend: light ? 'source-over' : 'lighter',
    col: function (a, l) { l = l || 0; return 'rgba(' + Math.round(R + (HR - R) * l) + ',' + Math.round(G + (HG - G) * l) + ',' + Math.round(B + (HB - B) * l) + ',' + (a == null ? 1 : a) + ')'; },
    hsl: function (dh, a, dl, ds) { return 'hsla(' + (H + (dh || 0) * (o.hueSpread == null ? 0.25 : o.hueSpread)) + ',' + cl(S * 100 + (ds || 0), 0, 100) + '%,' + cl(L * 100 + (dl || 0), 0, 100) + '%,' + (a == null ? 1 : a) + ')'; },
    clear: function (a) {
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      var clear = s.bg === 'transparent';
      if (a == null || a >= 1) { x.clearRect(0, 0, s.w, s.h); if (!clear) { x.fillStyle = s.bg; x.fillRect(0, 0, s.w, s.h); } return; }
      if (clear) { x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,' + a + ')'; }
      else { x.fillStyle = s.bg; x.globalAlpha = a; }
      x.fillRect(0, 0, s.w, s.h); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    }
  };
  function size() {
    var rc = el.getBoundingClientRect();
    s.w = Math.max(1, rc.width); s.h = Math.max(1, rc.height);
    c.width = Math.round(s.w * dpr); c.height = Math.round(s.h * dpr);
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function pm(e) {
    var rc = c.getBoundingClientRect(), px = e.clientX - rc.left, py = e.clientY - rc.top;
    s.over = px >= 0 && py >= 0 && px <= rc.width && py <= rc.height;
    s.mx = s.over ? px : -1e4; s.my = s.over ? py : -1e4;
  }
  function pd(e) { pm(e); if (s.over) s.clicks.push({ x: s.mx, y: s.my }); }
  function pl() { s.over = false; s.mx = s.my = -1e4; }
  window.addEventListener('pointermove', pm, { passive: true });
  window.addEventListener('pointerdown', pd, { passive: true });
  document.addEventListener('pointerleave', pl);
  size();
  var app = setup(s) || {};
  if (app.resize) app.resize();
  var still = o.still != null ? o.still : !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var raf = 0, vis = true, last = 0;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (!vis || document.hidden) { last = 0; return; }
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now; dt *= s.speed; s.t += dt;
    app.frame(s.t, dt);
  }
  function settle() { for (var i = 0; i < 90; i++) { s.t += 0.016; app.frame(s.t, 0.016); } }
  var io = new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; }); io.observe(el);
  var first = true;
  var ro = new ResizeObserver(function () {
    if (first) { first = false; return; }
    size(); if (app.resize) app.resize(); if (still) settle();
  }); ro.observe(el);
  if (still) settle(); else raf = requestAnimationFrame(loop);
  return function destroy() {
    cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
    window.removeEventListener('pointermove', pm); window.removeEventListener('pointerdown', pd);
    document.removeEventListener('pointerleave', pl);
    if (app.destroy) app.destroy(); c.remove();
  };
}

function blackHole(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, P = [], Hl = [], R = 1, tilt = -0.3, sq = 0.24, B = 6;
    function build() {
      P = []; Hl = []; R = Math.min(s.w, s.h) * 0.2;
      var n = Math.round(1500 * s.density), m = Math.round(520 * s.density);
      for (var i = 0; i < n; i++) { var u = Math.pow(Math.random(), 1.7); P.push({ r: R * (1.2 + u * 2.8), a: Math.random() * 6.283, w: 0.6 + Math.random() * 1.1, u: u }); }
      for (var j = 0; j < m; j++) Hl.push({ r: R * (1.01 + Math.pow(Math.random(), 2.2) * 0.32), a: Math.random() * 6.283 });
    }
    function disk(front, cx, cy) {
      var ct = Math.cos(tilt), sn = Math.sin(tilt), bk = [];
      for (var b = 0; b < B; b++) bk.push([]);
      for (var i = 0; i < P.length; i++) {
        var p = P[i], si = Math.sin(p.a);
        if ((si > 0) !== front) continue;
        var v = 0.9 * Math.pow(R / p.r, 1.5), a0 = p.a - v * 0.22;
        var ex = Math.cos(p.a) * p.r, ey = si * p.r * sq, fx = Math.cos(a0) * p.r, fy = Math.sin(a0) * p.r * sq;
        bk[Math.min(B - 1, Math.floor((1 - p.u) * B))].push(cx + fx * ct - fy * sn, cy + fx * sn + fy * ct, cx + ex * ct - ey * sn, cy + ex * sn + ey * ct);
      }
      x.lineCap = 'round';
      for (b = 0; b < B; b++) {
        var k = b / (B - 1), L = bk[b];
        x.strokeStyle = s.col(0.12 + k * 0.7, k * 0.75); x.lineWidth = 0.7 + k * 0.9; x.beginPath();
        for (var q = 0; q < L.length; q += 4) { x.moveTo(L[q], L[q + 1]); x.lineTo(L[q + 2], L[q + 3]); }
        x.stroke();
      }
    }
    return {
      resize: build,
      frame: function (t, dt) {
        var cx = s.w / 2 + (s.mx > -1e3 ? (s.mx - s.w / 2) * 0.03 : 0), cy = s.h / 2 + (s.my > -1e3 ? (s.my - s.h / 2) * 0.03 : 0);
        for (var i = 0; i < P.length; i++) P[i].a += dt * 1.4 * Math.pow(R / P[i].r, 1.5);
        s.clear();
        var g = x.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 4.2);
        g.addColorStop(0, s.col(0.28)); g.addColorStop(1, s.col(0));
        x.fillStyle = g; x.fillRect(0, 0, s.w, s.h);
        x.globalCompositeOperation = s.blend;
        disk(false, cx, cy);
        x.fillStyle = s.col(0.55, 0.6);
        for (i = 0; i < Hl.length; i++) { var h = Hl[i]; h.a += dt * 0.9 * (R / h.r); x.fillRect(cx + Math.cos(h.a) * h.r, cy + Math.sin(h.a) * h.r, 1.3, 1.3); }
        x.globalCompositeOperation = 'source-over';
        var rim = x.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.12);
        rim.addColorStop(0, s.col(0.9, 0.7)); rim.addColorStop(1, s.col(0));
        x.fillStyle = rim; x.beginPath(); x.arc(cx, cy, R * 1.12, 0, 6.283); x.fill();
        var core = x.createRadialGradient(cx - R * 0.2, cy - R * 0.3, R * 0.1, cx, cy, R);
        core.addColorStop(0, '#000'); core.addColorStop(0.85, '#020403'); core.addColorStop(1, s.col(0.25));
        x.fillStyle = core; x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.fill();
        x.globalCompositeOperation = s.blend;
        disk(true, cx, cy);
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function spiralGalaxy(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, P = [], B = 5, Rm = 1;
    function build() {
      P = []; Rm = Math.min(s.w, s.h) * 0.46;
      var n = Math.round(2600 * s.density);
      for (var i = 0; i < n; i++) {
        var arm = i % 3, r = Math.pow(Math.random(), 0.9) * Rm, j = (Math.random() + Math.random() + Math.random() - 1.5) * 0.5 * (1.1 - r / Rm);
        P.push({ r: r, a: arm * 2.094 + (r / Rm) * 4.6 + j, z: Math.random(), k: r / Rm });
      }
    }
    return {
      resize: build,
      frame: function (t, dt) {
        var cx = s.w / 2 + (s.mx > -1e3 ? (s.mx - s.w / 2) * 0.04 : 0), cy = s.h / 2 + (s.my > -1e3 ? (s.my - s.h / 2) * 0.04 : 0);
        s.clear();
        var g = x.createRadialGradient(cx, cy, 0, cx, cy, Rm * 0.5);
        g.addColorStop(0, s.col(0.8, 0.85)); g.addColorStop(0.25, s.col(0.25, 0.3)); g.addColorStop(1, s.col(0));
        x.fillStyle = g; x.fillRect(0, 0, s.w, s.h);
        var bk = []; for (var b = 0; b < B; b++) bk.push([]);
        var ct = Math.cos(-0.35), sn = Math.sin(-0.35);
        for (var i = 0; i < P.length; i++) {
          var p = P[i]; p.a += dt * 0.35 * (1.15 - p.k * 0.7);
          var ex = Math.cos(p.a) * p.r, ey = Math.sin(p.a) * p.r * 0.55;
          bk[Math.min(B - 1, Math.floor((1 - p.k) * p.z * B * 1.6))].push(cx + ex * ct - ey * sn, cy + ex * sn + ey * ct);
        }
        x.globalCompositeOperation = s.blend;
        for (b = 0; b < B; b++) {
          var k = b / (B - 1), L = bk[b], z = 0.9 + k * 1.1;
          x.fillStyle = s.col(0.25 + k * 0.6, k * 0.8);
          for (var q = 0; q < L.length; q += 2) x.fillRect(L[q], L[q + 1], z, z);
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function lensedBlackHole(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, P = [], ST = [], R = 1, vx = 0, vy = 0;
    function build() {
      P = []; ST = []; R = Math.min(s.w, s.h) * 0.13;
      var n = Math.round(1500 * s.density);
      for (var i = 0; i < n; i++) { var k = Math.pow(Math.random(), 2.2); P.push({ k: k, a: Math.random() * 6.283, w: 0.6 + Math.random() * 0.8 }); }
      var m = Math.round(220 * s.density);
      for (var j = 0; j < m; j++) ST.push([Math.random() * s.w, Math.random() * s.h, Math.random()]);
    }
    return {
      resize: build,
      frame: function (t, dt) {
        var tx = s.mx > -1e3 ? (s.mx - s.w / 2) * 0.05 : 0, ty = s.my > -1e3 ? (s.my - s.h / 2) * 0.05 : 0;
        vx += (tx - vx) * Math.min(1, dt * 2); vy += (ty - vy) * Math.min(1, dt * 2);
        var cx = s.w / 2 + vx, cy = s.h / 2 + vy, tilt = 0.1;
        s.clear();
        for (var j = 0; j < ST.length; j++) {
          var q = ST[j], dx = q[0] - cx, dy = q[1] - cy, d = Math.hypot(dx, dy) || 1, push = d < R * 5 ? R * R * 1.4 / d : 0;
          x.fillStyle = s.col(0.25 + 0.55 * q[2], 0.8); x.fillRect(q[0] + dx / d * push, q[1] + dy / d * push, 1.1, 1.1);
        }
        var halo = x.createRadialGradient(cx, cy, R, cx, cy, R * 6);
        halo.addColorStop(0, s.col(0.35, 0.6)); halo.addColorStop(0.3, s.col(0.1, 0.3)); halo.addColorStop(1, s.col(0));
        x.fillStyle = halo; x.fillRect(0, 0, s.w, s.h);
        x.globalCompositeOperation = s.blend; x.lineCap = 'round';
        function streak(X, Y, X2, Y2, al, w) { x.strokeStyle = s.col(al, 0.55 + al * 0.4); x.lineWidth = w; x.beginPath(); x.moveTo(X2, Y2); x.lineTo(X, Y); x.stroke(); }
        var front = [];
        for (var i = 0; i < P.length; i++) {
          var p = P[i], r = R * (1.6 + p.k * 2.8), sp = 0.9 * Math.pow(1.7 * R / r, 1.5) * p.w;
          p.a += dt * sp;
          var ca = Math.cos(p.a), sa = Math.sin(p.a), a2 = p.a - 0.07 * sp, ca2 = Math.cos(a2), sa2 = Math.sin(a2);
          var beam = 0.55 + 0.45 * -ca, al = (1 - p.k * 0.75) * beam, w = Math.max(0.8, R * 0.012 * (1.4 - p.k));
          var h = R * 1.06 + (r - 1.6 * R) * 0.3;
          if (sa < 0) {
            streak(cx + ca * r, cy - h * Math.abs(sa) - R * 0.05, cx + ca2 * r, cy - h * Math.abs(sa2) - R * 0.05, al * 0.85, w);
            streak(cx + ca * r * 0.92, cy + h * 0.8 * Math.abs(sa) + R * 0.05, cx + ca2 * r * 0.92, cy + h * 0.8 * Math.abs(sa2) + R * 0.05, al * 0.5, w * 0.8);
          } else front.push(cx + ca * r, cy + sa * r * tilt, cx + ca2 * r, cy + sa2 * r * tilt, al, w);
        }
        x.globalCompositeOperation = 'source-over';
        x.fillStyle = s.light ? '#0b0a0d' : '#000'; x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.fill();
        x.globalCompositeOperation = s.blend;
        x.strokeStyle = s.col(0.9, 0.95); x.lineWidth = Math.max(1, R * 0.025); x.beginPath(); x.arc(cx, cy, R * 1.04, 0, 6.283); x.stroke();
        x.strokeStyle = s.col(0.25, 0.8); x.lineWidth = Math.max(1, R * 0.06); x.beginPath(); x.arc(cx, cy, R * 1.1, 0, 6.283); x.stroke();
        for (var f = 0; f < front.length; f += 6) streak(front[f], front[f + 1], front[f + 2], front[f + 3], front[f + 4], front[f + 5]);
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function ringStation(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, ST = [], rot = 0, tilt = 0.32, N = 16;
    function build() { ST = []; var m = Math.round(260 * s.density); for (var j = 0; j < m; j++) ST.push([Math.random(), Math.random(), Math.random()]); }
    return {
      resize: build,
      frame: function (t, dt) {
        rot += dt * 0.25;
        var target = s.my > -1e3 ? 0.12 + 0.5 * (s.my / s.h) : 0.32 + 0.06 * Math.sin(t * 0.2);
        tilt += (target - tilt) * Math.min(1, dt * 2);
        var W = s.w, H = s.h, M = Math.min(W, H);
        s.clear();
        for (var j = 0; j < ST.length; j++) { var q = ST[j]; x.fillStyle = s.col(0.2 + 0.6 * q[2], 0.8); x.fillRect(((q[0] + t * 0.002 * q[2]) % 1) * W, q[1] * H, 1, 1); }
        var pr = M * 1.1, px = W * 0.78, py = H + pr * 0.55;
        var pg = x.createRadialGradient(px - pr * 0.3, py - pr * 0.4, pr * 0.1, px, py, pr);
        pg.addColorStop(0, s.col(0.55, 0.5)); pg.addColorStop(0.7, s.col(0.18, 0.15)); pg.addColorStop(1, s.col(0.04));
        x.fillStyle = pg; x.beginPath(); x.arc(px, py, pr, 0, 6.283); x.fill();
        x.strokeStyle = s.col(0.5, 0.7); x.lineWidth = 2; x.beginPath(); x.arc(px, py, pr, Math.PI * 1.08, Math.PI * 1.72); x.stroke();
        var cx = W * 0.42, cy = H * 0.44, Rr = M * 0.34, ry = Rr * tilt, items = [];
        for (var i = 0; i < N; i++) {
          var a = rot + i * 6.283 / N, ca = Math.cos(a), sa = Math.sin(a);
          items.push({ z: sa, x: cx + ca * Rr, y: cy + sa * ry, a: a, type: 'm' });
        }
        for (var k = 0; k < 4; k++) { var b = rot + k * 1.5708; items.push({ z: Math.sin(b) * 0.5, x: cx + Math.cos(b) * Rr, y: cy + Math.sin(b) * ry, type: 's' }); }
        items.sort(function (u, v) { return u.z - v.z; });
        x.lineCap = 'round';
        function hub() { var hg = x.createRadialGradient(cx, cy, 0, cx, cy, Rr * 0.14); hg.addColorStop(0, s.col(0.95, 0.9)); hg.addColorStop(1, s.col(0.3, 0.4)); x.fillStyle = hg; x.beginPath(); x.ellipse(cx, cy, Rr * 0.12, Rr * 0.12 * Math.max(0.5, tilt * 1.6), 0, 0, 6.283); x.fill(); }
        var hubDrawn = false;
        for (var n = 0; n < items.length; n++) {
          var it = items[n], depth = 0.45 + 0.55 * (it.z + 1) / 2;
          if (!hubDrawn && it.z > 0) { hub(); hubDrawn = true; }
          if (it.type === 's') { x.strokeStyle = s.col(0.35 * depth, 0.5); x.lineWidth = Math.max(1, M * 0.004); x.beginPath(); x.moveTo(cx, cy); x.lineTo(it.x, it.y); x.stroke(); continue; }
          var tx = -Math.sin(it.a), ty = Math.cos(it.a) * tilt, tl = Math.hypot(tx, ty) || 1, L = Rr * 0.12;
          x.strokeStyle = s.col(0.95 * depth, 0.3 + 0.5 * depth); x.lineWidth = Math.max(3, M * 0.02 * (0.75 + 0.25 * depth));
          x.beginPath(); x.moveTo(it.x - tx / tl * L, it.y - ty / tl * L); x.lineTo(it.x + tx / tl * L, it.y + ty / tl * L); x.stroke();
          if (Math.sin(t * 2 + n) > 0.6) { x.fillStyle = s.col(depth, 1); x.fillRect(it.x - 1, it.y - 1, 2, 2); }
        }
        if (!hubDrawn) hub();
      }
    };
  });
}

function dustStorm(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, PF = [], GR = [], hz = 0;
    function puff(init) { return { x: init ? Math.random() * 1.6 : 1.1 + Math.random() * 0.4, y: Math.random(), r: 0.08 + Math.random() * 0.18, v: 0.02 + Math.random() * 0.03, p: Math.random() * 6.283 }; }
    function build() {
      PF = []; GR = []; hz = s.h * 0.68;
      var n = Math.round(70 * s.density); for (var i = 0; i < n; i++) PF.push(puff(true));
      var m = Math.round(200 * s.density); for (var j = 0; j < m; j++) GR.push([Math.random(), Math.random(), 0.3 + Math.random() * 0.7]);
    }
    return {
      resize: build,
      frame: function (t, dt) {
        var W = s.w, H = s.h, wind = s.mx > -1e3 ? 0.6 + 1.6 * (1 - s.mx / W) : 1;
        s.clear();
        var sky = x.createLinearGradient(0, 0, 0, hz);
        sky.addColorStop(0, s.col(0.02)); sky.addColorStop(1, s.col(0.16, 0.35));
        x.fillStyle = sky; x.fillRect(0, 0, W, hz);
        var gd = x.createLinearGradient(0, hz, 0, H);
        gd.addColorStop(0, s.col(0.14, 0.2)); gd.addColorStop(1, s.col(0.04));
        x.fillStyle = gd; x.fillRect(0, hz, W, H - hz);
        x.lineWidth = 1;
        for (var r = 0; r < 18; r++) {
          var f = r / 18, yy = hz + Math.pow(f, 1.8) * (H - hz) + 2;
          x.strokeStyle = s.col(0.05 + 0.12 * f, 0.3); x.beginPath();
          for (var c = 0; c <= 40; c++) { var xx = c / 40 * W, sw = Math.sin(xx * 0.02 + t * 2.2 * wind + r) * (1 + f * 3); if (c) x.lineTo(xx, yy + sw); else x.moveTo(xx, yy + sw); }
          x.stroke();
        }
        x.globalCompositeOperation = s.blend;
        var M = Math.min(W, H);
        for (var i = 0; i < PF.length; i++) {
          var p = PF[i]; p.x -= dt * p.v * wind; if (p.x < -0.4) PF[i] = puff(false);
          var front = Math.min(1, Math.max(0, (1.25 - p.x))), X = p.x * W, Y = hz - (0.05 + p.y * 0.5) * H * (0.4 + front * 0.7), rr = M * p.r * (0.8 + front * 0.9) * (1 + 0.06 * Math.sin(t + p.p));
          var g = x.createRadialGradient(X, Y, 0, X, Y, rr);
          g.addColorStop(0, s.col(0.22 * front, 0.45)); g.addColorStop(1, s.col(0));
          x.fillStyle = g; x.beginPath(); x.arc(X, Y, rr, 0, 6.283); x.fill();
        }
        x.lineCap = 'round';
        for (var j = 0; j < GR.length; j++) {
          var q = GR[j]; q[0] -= dt * 0.18 * q[2] * wind; if (q[0] < 0) { q[0] = 1; q[1] = Math.random(); }
          var gx = q[0] * W, gy = hz - q[1] * H * 0.55 + Math.sin(t * 3 + j) * 3, L = 6 + 14 * q[2] * wind;
          x.strokeStyle = s.col(0.08 + 0.25 * q[2], 0.6); x.lineWidth = 0.6 + q[2]; x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + L, gy - L * 0.05); x.stroke();
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function tesseract(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, V = [], E = [], a1 = 0, a2 = 0, a3 = 0, sp = 1;
    for (var i = 0; i < 16; i++) V.push([(i & 1) ? 1 : -1, (i & 2) ? 1 : -1, (i & 4) ? 1 : -1, (i & 8) ? 1 : -1]);
    for (var a = 0; a < 16; a++) for (var b = a + 1; b < 16; b++) { var d = a ^ b; if ((d & (d - 1)) === 0) E.push([a, b]); }
    return {
      frame: function (t, dt) {
        var target = s.mx > -1e3 ? 0.4 + 2 * (s.mx / s.w) : 1;
        sp += (target - sp) * Math.min(1, dt * 2);
        a1 += dt * 0.5 * sp; a2 += dt * 0.31 * sp; a3 += dt * 0.17;
        var W = s.w, H = s.h, M = Math.min(W, H), cx = W / 2, cy = H / 2, P = [];
        s.clear();
        var glow = x.createRadialGradient(cx, cy, 0, cx, cy, M * 0.55);
        glow.addColorStop(0, s.col(0.18, 0.5)); glow.addColorStop(1, s.col(0));
        x.fillStyle = glow; x.fillRect(0, 0, W, H);
        var c1 = Math.cos(a1), s1 = Math.sin(a1), c2 = Math.cos(a2), s2 = Math.sin(a2), c3 = Math.cos(a3), s3 = Math.sin(a3);
        for (var i = 0; i < 16; i++) {
          var v = V[i], X = v[0], Y = v[1], Z = v[2], Wd = v[3];
          var X1 = X * c1 - Wd * s1, W1 = X * s1 + Wd * c1;
          var Y1 = Y * c2 - Z * s2, Z1 = Y * s2 + Z * c2;
          var Z2 = Z1 * c3 - W1 * s3, W2 = Z1 * s3 + W1 * c3;
          var k4 = 1.6 / (3 - W2), X3 = X1 * k4, Y3 = Y1 * k4, Z3 = Z2 * k4;
          var X4 = X3 * Math.cos(a3 * 0.7) - Z3 * Math.sin(a3 * 0.7), Z4 = X3 * Math.sin(a3 * 0.7) + Z3 * Math.cos(a3 * 0.7);
          var k3 = 3 / (4.2 - Z4);
          P.push([cx + X4 * k3 * M * 0.26, cy + Y3 * k3 * M * 0.26, Z4, W2]);
        }
        x.globalCompositeOperation = s.blend; x.lineCap = 'round';
        for (var e = 0; e < E.length; e++) {
          var p = P[E[e][0]], q = P[E[e][1]], dz = (p[2] + q[2]) / 2, dw = (p[3] + q[3]) / 2, al = 0.25 + 0.6 * (dz + 1.5) / 3;
          x.strokeStyle = (p[3] > 0) === (q[3] > 0) ? s.col(al, 0.5 + 0.4 * (dw + 1) / 2) : s.hsl(80, al * 0.8, 10);
          x.lineWidth = 1 + (dz + 1.5) * 0.9; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke();
        }
        for (var n = 0; n < 16; n++) {
          var pt = P[n], r = 2 + (pt[2] + 1.5) * 1.6, g = x.createRadialGradient(pt[0], pt[1], 0, pt[0], pt[1], r * 4);
          g.addColorStop(0, s.col(0.9, 0.95)); g.addColorStop(1, s.col(0));
          x.fillStyle = g; x.beginPath(); x.arc(pt[0], pt[1], r * 4, 0, 6.283); x.fill();
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function wormholeJourney(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, ST = [], DK = [], PL = [], T = 0, L = 22, vx = 0, vy = 0;
    function build() {
      ST = []; DK = []; PL = [];
      var n = Math.round(420 * s.density);
      for (var i = 0; i < n; i++) ST.push({ x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random(), b: Math.random() });
      var m = Math.round(700 * s.density);
      for (var j = 0; j < m; j++) DK.push({ a: Math.random() * 6.283, r: 1.15 + Math.pow(Math.random(), 2) * 1.6, sp: 0.6 + Math.random() * 0.8 });
      for (var k = 0; k < 5; k++) PL.push({ r: 0.16 + k * 0.12, a: Math.random() * 6.283, s: 0.5 / (1 + k * 0.6), z: [3, 4.2, 5.5, 3.6, 4.8][k], h: [-40, 70, 150, 20, -110][k] });
    }
    function ease(v) { return v * v * (3 - 2 * v); }
    function stars(cx, cy, speed, dt, lens, R) {
      var D = Math.max(s.w, s.h);
      for (var i = 0; i < ST.length; i++) {
        var p = ST[i]; p.z -= dt * speed; if (p.z <= 0.02) { p.z = 1; p.x = (Math.random() - 0.5) * 2; p.y = (Math.random() - 0.5) * 2; }
        var X = cx + p.x / p.z * D * 0.25, Y = cy + p.y / p.z * D * 0.25;
        if (lens) { var dx = X - cx, dy = Y - cy, d = Math.hypot(dx, dy) || 1; if (d < R * 3) { var push = R * R / d * 0.9; X += dx / d * push; Y += dy / d * push; } }
        var al = Math.min(1, (1 - p.z) * 1.6) * (0.4 + 0.6 * p.b);
        if (speed > 0.6) {
          var X0 = cx + p.x / (p.z + dt * speed * 2.5) * D * 0.25, Y0 = cy + p.y / (p.z + dt * speed * 2.5) * D * 0.25;
          x.strokeStyle = s.col(al, 0.7); x.lineWidth = 1.2; x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X, Y); x.stroke();
        } else { var z = 0.6 + (1 - p.z) * 1.6; x.fillStyle = s.col(al, 0.8); x.fillRect(X, Y, z, z); }
      }
    }
    return {
      resize: build,
      frame: function (t, dt) {
        T += dt; if (T > L) T -= L;
        if (s.clicks && s.clicks.length) { s.clicks.length = 0; T = T < 7 ? 7 : T < 11.5 ? 11.5 : 0; }
        var tx = s.mx > -1e3 ? (s.mx - s.w / 2) * 0.08 : 0, ty = s.my > -1e3 ? (s.my - s.h / 2) * 0.08 : 0;
        vx += (tx - vx) * Math.min(1, dt * 2); vy += (ty - vy) * Math.min(1, dt * 2);
        var cx = s.w / 2 + vx, cy = s.h / 2 + vy, M = Math.min(s.w, s.h);
        s.clear();
        x.globalCompositeOperation = s.blend; x.lineCap = 'round';
        if (T < 7) {
          var f = ease(T / 7), R = M * (0.05 + Math.pow(f, 2.2) * 0.9);
          stars(cx, cy, 0.05 + f * 0.3, dt, true, R);
          var hg = x.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 3.2);
          hg.addColorStop(0, s.col(0.55, 0.7)); hg.addColorStop(0.25, s.col(0.18, 0.4)); hg.addColorStop(1, s.col(0));
          x.fillStyle = hg; x.fillRect(0, 0, s.w, s.h);
          for (var i = 0; i < DK.length; i++) {
            var d = DK[i]; d.a += dt * d.sp * (1.6 / d.r) * (1 + f * 2);
            var rr = R * d.r, ex = Math.cos(d.a) * rr, ey = Math.sin(d.a) * rr * 0.28, front = Math.sin(d.a) > 0;
            x.strokeStyle = s.col((front ? 0.75 : 0.35) / d.r, 0.85); x.lineWidth = Math.max(1, R * 0.012);
            var a2 = d.a - 0.08 * d.sp, ex2 = Math.cos(a2) * rr, ey2 = Math.sin(a2) * rr * 0.28;
            x.beginPath(); x.moveTo(cx + ex2, cy + ey2); x.lineTo(cx + ex, cy + ey); x.stroke();
          }
          x.globalCompositeOperation = 'source-over';
          x.fillStyle = s.light ? '#0b0a0d' : '#000'; x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.fill();
          x.strokeStyle = s.col(0.9, 0.95); x.lineWidth = Math.max(1, R * 0.03); x.beginPath(); x.arc(cx, cy, R * 1.04, 0, 6.283); x.stroke();
          if (f > 0.85) { x.fillStyle = 'rgba(0,0,0,' + (f - 0.85) / 0.15 + ')'; x.fillRect(0, 0, s.w, s.h); }
        } else if (T < 11.5) {
          var u = (T - 7) / 4.5;
          x.fillStyle = s.light ? '#0b0a0d' : '#000'; x.fillRect(0, 0, s.w, s.h);
          x.globalCompositeOperation = 'lighter';
          for (var k = 0; k < 26; k++) {
            var z = ((k / 26) - T * 0.9) % 1; if (z < 0) z += 1; z = 0.04 + z * 0.96;
            var rad = M * 0.09 / z, tw = T * 1.3 + k * 0.4;
            x.strokeStyle = s.hsl(k * 9 + u * 200, Math.min(1, (1 - z) * 1.4) * 0.38, 10); x.lineWidth = Math.max(0.8, 0.9 / z);
            x.beginPath(); x.ellipse(cx + Math.sin(tw) * 30 * (1 - z), cy + Math.cos(tw * 0.8) * 20 * (1 - z), rad, rad * 0.92, tw * 0.2, 0, 6.283); x.stroke();
          }
          stars(cx, cy, 2.4, dt, false, 0);
          var core = x.createRadialGradient(cx, cy, 0, cx, cy, M * 0.25);
          core.addColorStop(0, s.hsl(180, 0.3 + u * 0.7, 30)); core.addColorStop(1, s.hsl(180, 0));
          x.fillStyle = core; x.fillRect(0, 0, s.w, s.h);
          if (u > 0.82) { x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(255,255,255,' + (u - 0.82) / 0.18 + ')'; x.fillRect(0, 0, s.w, s.h); }
        } else {
          var v = (T - 11.5) / (L - 11.5), fl = Math.max(0, 1 - v * 6), zoom = 1.25 - ease(Math.min(1, v * 2)) * 0.25;
          stars(cx, cy, 0.03, dt, false, 0);
          var sr = M * 0.07 * zoom, sg = x.createRadialGradient(cx, cy, 0, cx, cy, sr * 4);
          sg.addColorStop(0, s.hsl(180, 1, 40)); sg.addColorStop(0.15, s.hsl(180, 0.7, 25)); sg.addColorStop(0.5, s.hsl(180, 0.06, 10)); sg.addColorStop(1, s.hsl(180, 0));
          x.fillStyle = sg; x.fillRect(0, 0, s.w, s.h);
          for (var p = 0; p < PL.length; p++) {
            var q = PL[p], orx = M * q.r * 1.6 * zoom, ory = orx * 0.32; q.a += dt * q.s;
            x.strokeStyle = s.col(0.12, 0.5); x.lineWidth = 1; x.beginPath(); x.ellipse(cx, cy, orx, ory, 0, 0, 6.283); x.stroke();
            var X = cx + Math.cos(q.a) * orx, Y = cy + Math.sin(q.a) * ory, pr = Math.max(2, M * 0.006 * q.z * zoom);
            x.globalCompositeOperation = 'source-over';
            if (Math.sin(q.a) < 0 && Math.hypot(X - cx, Y - cy) < sr) continue;
            var pg = x.createRadialGradient(X - pr * 0.4, Y - pr * 0.4, 0, X, Y, pr);
            pg.addColorStop(0, s.hsl(q.h + 180, 1, 30)); pg.addColorStop(1, s.hsl(q.h + 180, 0.9, -15));
            x.fillStyle = pg; x.beginPath(); x.arc(X, Y, pr, 0, 6.283); x.fill();
            x.globalCompositeOperation = s.blend;
          }
          x.globalCompositeOperation = 'source-over';
          if (fl > 0) { x.fillStyle = 'rgba(255,255,255,' + fl + ')'; x.fillRect(0, 0, s.w, s.h); }
          if (v > 0.9) { x.fillStyle = 'rgba(0,0,0,' + (v - 0.9) * 10 * (s.light ? 0.3 : 1) + ')'; x.fillRect(0, 0, s.w, s.h); }
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function galaxyMerger(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, G = [], R = 1, T = 0;
    function make(sign) {
      var P = [], n = Math.round(1100 * s.density);
      for (var i = 0; i < n; i++) {
        var arm = i % 2, k = Math.pow(Math.random(), 0.8), disc = Math.random() < 0.3, j = (Math.random() + Math.random() - 1) * 0.42 * (1.2 - k);
        P.push({ k: k, a: disc ? Math.random() * 6.283 : arm * 3.1416 + k * 4.2 * sign + j, z: Math.random() });
      }
      return { P: P, sign: sign };
    }
    function build() { R = Math.min(s.w, s.h) * 0.25; G = [make(1), make(-1)]; }
    return {
      resize: build,
      frame: function (t, dt) {
        T += dt;
        var cyc = (T % 46) / 46, sep = R * (2.3 - 1.9 * Math.pow(cyc, 1.6)), orb = T * 0.11 + cyc * 4;
        var mx = s.mx > -1e3 ? (s.mx - s.w / 2) * 0.03 : 0, my = s.my > -1e3 ? (s.my - s.h / 2) * 0.03 : 0;
        var C = [[s.w / 2 + Math.cos(orb) * sep + mx, s.h / 2 + Math.sin(orb) * sep * 0.5 + my], [s.w / 2 - Math.cos(orb) * sep + mx, s.h / 2 - Math.sin(orb) * sep * 0.5 + my]];
        s.clear();
        x.globalCompositeOperation = s.blend;
        for (var g = 0; g < 2; g++) {
          var c = C[g], d = C[1 - g], dx = d[0] - c[0], dy = d[1] - c[1], dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;
          var gl = x.createRadialGradient(c[0], c[1], 0, c[0], c[1], R * 0.6);
          gl.addColorStop(0, g ? s.hsl(160, 0.75, 20) : s.col(0.75, 0.85)); gl.addColorStop(1, s.col(0));
          x.fillStyle = gl; x.fillRect(c[0] - R, c[1] - R, R * 2, R * 2);
          var tilt = g ? 0.45 : 0.62, ct = Math.cos(g ? 0.5 : -0.3), sn = Math.sin(g ? 0.5 : -0.3), tid = 0.25 + 1.4 * cyc * cyc;
          x.fillStyle = g ? s.hsl(160, 0.7, 10) : s.col(0.7, 0.6);
          var P = G[g].P;
          for (var i = 0; i < P.length; i++) {
            var p = P[i]; p.a += dt * 0.5 * (1.2 - p.k * 0.7) * G[g].sign;
            var r = p.k * R, ex = Math.cos(p.a) * r, ey = Math.sin(p.a) * r * tilt;
            var px = ex * ct - ey * sn, py = ex * sn + ey * ct;
            var along = px * ux + py * uy, pull = p.k * p.k * p.k * tid * R;
            px += ux * pull * Math.sign(along) * 1.3 - uy * pull * 0.6 * G[g].sign; py += uy * pull * Math.sign(along) * 1.3 + ux * pull * 0.6 * G[g].sign;
            var z = 0.8 + (1 - p.k) * 1.2 * p.z;
            x.globalAlpha = 0.35 + (1 - p.k) * 0.6;
            x.fillRect(c[0] + px, c[1] + py, z, z);
          }
          x.globalAlpha = 1;
        }
        if (cyc > 0.9) { x.fillStyle = s.col((cyc - 0.9) * 4, 0.9); x.beginPath(); x.arc(s.w / 2 + mx, s.h / 2 + my, R * (cyc - 0.9) * 6, 0, 6.283); x.fill(); }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function barredGalaxy(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, P = [], Rm = 1, inc = 0.5, rot = 0;
    function build() {
      P = []; Rm = Math.min(s.w, s.h) * 0.48;
      var n = Math.round(3000 * s.density), rb = 0.28;
      for (var i = 0; i < n; i++) {
        var q = Math.random(), u, v;
        if (q < 0.3) { u = (Math.random() * 2 - 1) * rb; v = (Math.random() + Math.random() - 1) * 0.05; }
        else {
          var arm = i % 2, k = rb * 0.6 + Math.pow(Math.random(), 1.1) * (1 - rb * 0.6), disc = q > 0.86, th = disc ? Math.random() * 6.283 : arm * 3.1416 + Math.max(0, k - rb) * 5.2 + (Math.random() + Math.random() - 1) * 0.28;
          u = Math.cos(th) * k; v = Math.sin(th) * k;
        }
        P.push({ u: u, v: v, w: (Math.random() - 0.5) * 0.03, z: Math.random(), k: Math.hypot(u, v) });
      }
    }
    return {
      resize: build,
      frame: function (t, dt) {
        rot += dt * 0.12;
        var target = s.my > -1e3 ? 0.25 + 0.65 * (s.my / s.h) : 0.45 + 0.12 * Math.sin(t * 0.15);
        inc += (target - inc) * Math.min(1, dt * 2);
        var cx = s.w / 2, cy = s.h / 2, cr = Math.cos(rot), sr = Math.sin(rot), ci = Math.cos(inc * 1.4), tl = -0.35, ct = Math.cos(tl), st = Math.sin(tl);
        s.clear();
        var g = x.createRadialGradient(cx, cy, 0, cx, cy, Rm * 0.35);
        g.addColorStop(0, s.col(0.85, 0.9)); g.addColorStop(0.3, s.col(0.3, 0.5)); g.addColorStop(1, s.col(0));
        x.fillStyle = g; x.fillRect(0, 0, s.w, s.h);
        x.globalCompositeOperation = s.blend;
        for (var i = 0; i < P.length; i++) {
          var p = P[i], u = p.u * cr - p.v * sr, v = p.u * sr + p.v * cr;
          var X = u * Rm, Y = v * Rm * ci + p.w * Rm, sx = cx + X * ct - Y * st, sy = cy + X * st + Y * ct;
          var hot = p.k < 0.3 ? 1 : 0, z = 0.7 + (1 - p.k) * 1.3 * p.z;
          x.fillStyle = p.k > 0.55 && i % 5 === 0 ? s.hsl(-60, 0.55, 12) : s.col(0.3 + (1 - p.k) * 0.6, hot ? 0.9 : 0.4 + p.z * 0.4);
          x.fillRect(sx, sy, z, z);
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function deepField(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, G = [], S = [], px = 0, py = 0;
    function gal() {
      return { x: Math.random(), y: Math.random(), z: 0.15 + Math.random() * 0.85, a: Math.random() * 3.14, e: 0.25 + Math.random() * 0.75,
        h: (Math.random() - 0.5) * 220, sp: Math.random() < 0.45, rs: (Math.random() - 0.5) * 0.4, ph: Math.random() * 6.283 };
    }
    function build() {
      G = []; S = [];
      var n = Math.round(90 * s.density); for (var i = 0; i < n; i++) G.push(gal());
      var m = Math.round(160 * s.density); for (var j = 0; j < m; j++) S.push([Math.random(), Math.random(), Math.random()]);
      G.sort(function (a, b) { return a.z - b.z; });
    }
    return {
      resize: build,
      frame: function (t, dt) {
        var tx = s.mx > -1e3 ? (s.mx / s.w - 0.5) : 0, ty = s.my > -1e3 ? (s.my / s.h - 0.5) : 0;
        px += (tx - px) * Math.min(1, dt * 2); py += (ty - py) * Math.min(1, dt * 2);
        s.clear();
        for (var j = 0; j < S.length; j++) { var q = S[j]; x.fillStyle = s.col(0.2 + 0.5 * q[2] * (0.6 + 0.4 * Math.sin(t * 2 + j)), 0.8); x.fillRect(q[0] * s.w, q[1] * s.h, 1, 1); }
        x.globalCompositeOperation = s.blend;
        var D = Math.min(s.w, s.h);
        for (var i = 0; i < G.length; i++) {
          var g = G[i];
          g.z += dt * 0.012; if (g.z > 1.15) { var ng = gal(); ng.z = 0.12; G[i] = ng; continue; }
          var sc = g.z * g.z, r = D * (0.012 + 0.07 * sc), cx = ((g.x - 0.5) * (0.6 + sc * 1.4) + 0.5 - px * sc * 0.15) * s.w, cy = ((g.y - 0.5) * (0.6 + sc * 1.4) + 0.5 - py * sc * 0.15) * s.h;
          if (cx < -r * 2 || cy < -r * 2 || cx > s.w + r * 2 || cy > s.h + r * 2) continue;
          var al = Math.min(1, g.z * 1.6) * Math.min(1, (1.15 - g.z) * 6);
          x.save(); x.translate(cx, cy); x.rotate(g.a + t * g.rs * 0.1); x.scale(1, g.e);
          var gr = x.createRadialGradient(0, 0, 0, 0, 0, r);
          gr.addColorStop(0, s.hsl(g.h, 0.9 * al, 25)); gr.addColorStop(0.25, s.hsl(g.h, 0.35 * al, 5)); gr.addColorStop(1, s.hsl(g.h, 0));
          x.fillStyle = gr; x.beginPath(); x.arc(0, 0, r, 0, 6.283); x.fill();
          if (g.sp && r > 6) {
            x.strokeStyle = s.hsl(g.h, 0.35 * al, 15); x.lineWidth = Math.max(0.6, r * 0.06);
            for (var a = 0; a < 2; a++) { x.beginPath(); for (var k = 0; k <= 24; k++) { var f = k / 24, th = a * 3.1416 + f * 4 + t * 0.05, rr = r * (0.12 + f * 0.85); if (k) x.lineTo(Math.cos(th) * rr, Math.sin(th) * rr); else x.moveTo(Math.cos(th) * rr, Math.sin(th) * rr); } x.stroke(); }
          }
          x.restore();
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function warpSpeed(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, S = [], fx = 0, fy = 0;
    function star(z) { return { x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: z == null ? Math.random() : z }; }
    function build() { S = []; for (var i = 0; i < Math.round(700 * s.density); i++) S.push(star()); fx = s.w / 2; fy = s.h / 2; }
    return {
      resize: build,
      frame: function (t, dt) {
        fx += ((s.mx > -1e3 ? s.mx : s.w / 2) - fx) * 0.05; fy += ((s.my > -1e3 ? s.my : s.h / 2) - fy) * 0.05;
        s.clear();
        var f = Math.max(s.w, s.h) * 0.5, bands = [[], [], [], []];
        for (var i = 0; i < S.length; i++) {
          var p = S[i], z0 = p.z; p.z -= dt * 0.45;
          if (p.z < 0.03) { S[i] = star(1); continue; }
          var k = 1 - p.z;
          bands[Math.min(3, Math.floor(k * 4))].push(fx + p.x / z0 * f * 0.5, fy + p.y / z0 * f * 0.5, fx + p.x / p.z * f * 0.5, fy + p.y / p.z * f * 0.5);
        }
        x.lineCap = 'round';
        for (var b = 0; b < 4; b++) {
          var L = bands[b]; x.strokeStyle = s.col(0.2 + b * 0.25, 0.3 + b * 0.2); x.lineWidth = 0.6 + b * 0.6; x.beginPath();
          for (var q = 0; q < L.length; q += 4) { x.moveTo(L[q], L[q + 1]); x.lineTo(L[q + 2], L[q + 3]); }
          x.stroke();
        }
      }
    };
  });
}

function solarSystem(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, pl = [];
    for (var i = 1; i <= 6; i++) pl.push({ k: i / 6, a: Math.random() * 6.283, z: 2 + Math.random() * 3.5 });
    return {
      frame: function (t, dt) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w * 0.46, s.h * 1.15), sq = 0.34, rot = -0.22 + (s.mx > -1e3 ? (s.mx / s.w - 0.5) * 0.3 : 0);
        var ct = Math.cos(rot), sn = Math.sin(rot);
        function P(a, r) { var ex = Math.cos(a) * r, ey = Math.sin(a) * r * sq; return [cx + ex * ct - ey * sn, cy + ex * sn + ey * ct]; }
        x.lineWidth = 1;
        for (var i = 0; i < pl.length; i++) {
          var p = pl[i], r = R * p.k;
          x.strokeStyle = s.col(0.14, 0.3); x.beginPath(); x.ellipse(cx, cy, r, r * sq, rot, 0, 6.283); x.stroke();
          p.a += dt * 0.5 / Math.pow(p.k + 0.2, 1.5);
          for (var j = 1; j <= 14; j++) { var q = P(p.a - j * 0.03, r), q2 = P(p.a - (j - 1) * 0.03, r); x.strokeStyle = s.col((1 - j / 14) * 0.7, 0.4); x.lineWidth = 2; x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q2[0], q2[1]); x.stroke(); }
        }
        function planets(front) {
          for (var i = 0; i < pl.length; i++) {
            var p = pl[i]; if ((Math.sin(p.a) > 0) !== front) continue;
            var q = P(p.a, R * p.k); x.fillStyle = s.col(1, 0.6); x.beginPath(); x.arc(q[0], q[1], p.z, 0, 6.283); x.fill();
          }
        }
        planets(false);
        var g = x.createRadialGradient(cx, cy, 0, cx, cy, R * 0.16);
        g.addColorStop(0, s.col(1, 0.9)); g.addColorStop(0.35, s.col(0.9, 0.3)); g.addColorStop(1, s.col(0));
        x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R * 0.16, 0, 6.283); x.fill();
        planets(true);
      }
    };
  });
}

function morphCloud(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, n = Math.round(1100 * s.density), A = [], Bs = [], C = [], i, ry = 0;
    for (i = 0; i < n; i++) {
      var u = i / n, ga = i * 2.39996, y = 1 - u * 2, r = Math.sqrt(1 - y * y);
      A.push([Math.cos(ga) * r, y, Math.sin(ga) * r]);
      var a1 = u * 6.283 * 18, a2 = u * 6.283;
      Bs.push([(1 + 0.38 * Math.cos(a1)) * Math.cos(a2) * 0.78, 0.38 * Math.sin(a1) * 0.78, (1 + 0.38 * Math.cos(a1)) * Math.sin(a2) * 0.78]);
      var f = Math.floor(Math.random() * 6), p = Math.random() * 2 - 1, q = Math.random() * 2 - 1, sd = f % 2 ? 0.7 : -0.7;
      C.push(f < 2 ? [sd, p * 0.7, q * 0.7] : f < 4 ? [p * 0.7, sd, q * 0.7] : [p * 0.7, q * 0.7, sd]);
    }
    var S = [A, Bs, C];
    return {
      frame: function (t, dt) {
        s.clear();
        var R = Math.min(s.w, s.h) * 0.36, cx = s.w / 2, cy = s.h / 2, ph = t / 4 + 1, k = Math.floor(ph) % 3, f = ph - Math.floor(ph);
        f = f < 0.6 ? 0 : (f - 0.6) / 0.4; f = f * f * (3 - 2 * f);
        var P = S[k], Q = S[(k + 1) % 3];
        ry += dt * (s.mx > -1e3 ? (s.mx / s.w - 0.5) * 3 : 0.45);
        var c1 = Math.cos(ry), s1 = Math.sin(ry), c2 = Math.cos(0.45), s2 = Math.sin(0.45), bk = [[], [], [], [], []];
        for (var i = 0; i < n; i++) {
          var a = P[i], b = Q[i], X = a[0] + (b[0] - a[0]) * f, Y = a[1] + (b[1] - a[1]) * f, Z = a[2] + (b[2] - a[2]) * f;
          var X2 = X * c1 + Z * s1, Z2 = -X * s1 + Z * c1, Y2 = Y * c2 - Z2 * s2; Z2 = Y * s2 + Z2 * c2;
          bk[Math.max(0, Math.min(4, Math.floor((Z2 + 1) / 2 * 5)))].push(cx + X2 * R, cy + Y2 * R);
        }
        for (var j = 0; j < 5; j++) { var L = bk[j], z = 1 + j * 0.5; x.fillStyle = s.col(0.15 + j * 0.2, j * 0.15); for (var q = 0; q < L.length; q += 2) x.fillRect(L[q], L[q + 1], z, z); }
      }
    };
  });
}

function atomOrbit(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, E = [0, 2.1, 4.2];
    return {
      frame: function (t, dt) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) * 0.38, pre = t * 0.15;
        var g = x.createRadialGradient(cx, cy, 0, cx, cy, R * 0.35); g.addColorStop(0, s.col(0.5, 0.4)); g.addColorStop(1, s.col(0));
        x.fillStyle = g; x.fillRect(0, 0, s.w, s.h);
        for (var i = 0; i < 3; i++) {
          var rot = pre + i * 1.047, ct = Math.cos(rot), sn = Math.sin(rot);
          x.strokeStyle = s.col(0.28, 0.3); x.lineWidth = 1.2; x.beginPath(); x.ellipse(cx, cy, R, R * 0.3, rot, 0, 6.283); x.stroke();
          E[i] += dt * (1.6 + i * 0.25);
          for (var j = 0; j < 18; j++) {
            var a = E[i] - j * 0.05, ex = Math.cos(a) * R, ey = Math.sin(a) * R * 0.3, a2 = a + 0.05, fx = Math.cos(a2) * R, fy = Math.sin(a2) * R * 0.3;
            x.strokeStyle = s.col((1 - j / 18) * 0.9, 0.5); x.lineWidth = 3 * (1 - j / 18) + 0.5;
            x.beginPath(); x.moveTo(cx + fx * ct - fy * sn, cy + fx * sn + fy * ct); x.lineTo(cx + ex * ct - ey * sn, cy + ex * sn + ey * ct); x.stroke();
          }
          var ex2 = Math.cos(E[i]) * R, ey2 = Math.sin(E[i]) * R * 0.3;
          x.fillStyle = s.col(1, 0.85); x.beginPath(); x.arc(cx + ex2 * ct - ey2 * sn, cy + ex2 * sn + ey2 * ct, 4, 0, 6.283); x.fill();
        }
        for (i = 0; i < 9; i++) { var a3 = i * 2.4 + t * 0.8, rr = R * 0.07 * (i % 3) / 2; x.fillStyle = s.col(0.95, i % 2 ? 0.7 : 0.1); x.beginPath(); x.arc(cx + Math.cos(a3) * rr, cy + Math.sin(a3) * rr, R * 0.05, 0, 6.283); x.fill(); }
      }
    };
  });
}

function meteorShower(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, M = [], st = [], next = 0;
    return {
      resize: function () { st = []; for (var i = 0; i < 150; i++) st.push([Math.random() * s.w, Math.random() * s.h, Math.random()]); },
      frame: function (t, dt) {
        s.clear();
        x.fillStyle = s.col(0.5, 0.7);
        for (var i = 0; i < st.length; i++) { x.globalAlpha = 0.25 + 0.6 * st[i][2] * (0.5 + 0.5 * Math.sin(t * 1.5 + i)); x.fillRect(st[i][0], st[i][1], 1.3, 1.3); }
        x.globalAlpha = 1;
        if (t > next) { M.push({ x: Math.random() * s.w * 1.2, y: -20, v: 500 + Math.random() * 500, l: 80 + Math.random() * 160 }); next = t + (0.15 + Math.random() * 0.5) / s.density; }
        x.lineCap = 'round';
        for (i = M.length - 1; i >= 0; i--) {
          var m = M[i]; m.x -= m.v * 0.75 * dt; m.y += m.v * 0.66 * dt;
          if (m.y > s.h + 200) { M.splice(i, 1); continue; }
          var tx = m.x + m.l * 0.75, ty = m.y - m.l * 0.66, g = x.createLinearGradient(m.x, m.y, tx, ty);
          g.addColorStop(0, s.col(1, 0.85)); g.addColorStop(1, s.col(0));
          x.strokeStyle = g; x.lineWidth = 2; x.beginPath(); x.moveTo(m.x, m.y); x.lineTo(tx, ty); x.stroke();
        }
      }
    };
  });
}

function spacetimeFabric(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var M = [[Math.sin(t * 0.4) * 3, 8 + Math.cos(t * 0.4) * 3, 1.4], [Math.sin(t * 0.4 + 3.14) * 3, 8 + Math.cos(t * 0.4 + 3.14) * 3, 0.9]];
        if (s.mx > -1e3) M.push([(s.mx / s.w - 0.5) * 16, 4 + (1 - s.my / s.h) * 12, 1]);
        var hz = s.h * 0.28, f = s.w * 0.9, cam = 3.2, cx = s.w / 2, N = Math.round(26 * Math.min(1.5, s.density));
        function dep(X, Z) { var d = 0; for (var k = 0; k < M.length; k++) { var dx = X - M[k][0], dz = Z - M[k][1]; d += M[k][2] * 2.2 / (dx * dx + dz * dz + 1.2); } return d; }
        function P(X, Z) { var Y = -dep(X, Z); return [cx + X / Z * f * 0.5, hz + (cam - Y) / Z * f * 0.5]; }
        x.lineWidth = 1;
        for (var pass = 0; pass < 2; pass++) for (var i = 0; i <= N; i++) {
          x.beginPath();
          for (var j = 0; j <= 60; j++) {
            var X = pass ? -10 + 20 * i / N : -10 + 20 * j / 60, Z = pass ? 2 + 18 * j / 60 : 2 + 18 * i / N, p = P(X, Z);
            j ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]);
          }
          x.strokeStyle = s.col(pass ? 0.3 : 0.12 + 0.5 * (1 - i / N), 0.2); x.stroke();
        }
        for (var k = 0; k < M.length; k++) {
          var q = P(M[k][0], M[k][1]), r = M[k][2] * 14 / M[k][1] * 8; q[1] -= r * 1.2;
          var g = x.createRadialGradient(q[0] - r * 0.3, q[1] - r * 0.3, 1, q[0], q[1], r * 2.2); g.addColorStop(0, s.col(1, 0.85)); g.addColorStop(0.45, s.col(0.9)); g.addColorStop(1, s.col(0));
          x.fillStyle = g; x.beginPath(); x.arc(q[0], q[1], r * 2.2, 0, 6.283); x.fill();
        }
      }
    };
  });
}

function solarFlare(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, E = [], loops = [], sp = [], tex = document.createElement('canvas'), i;
    tex.width = tex.height = 256; var q = tex.getContext('2d');
    for (i = 0; i < 2600; i++) { var r = 2 + Math.random() * 5; q.fillStyle = 'rgba(255,255,255,' + (0.03 + Math.random() * 0.06) + ')'; q.beginPath(); q.arc(Math.random() * 256, Math.random() * 256, r, 0, 6.283); q.fill(); }
    var base = Math.random() * 6.283; for (i = 0; i < 3; i++) loops.push({ a: base + i * (1.7 + Math.random() * 0.8), w: 0.07 + Math.random() * 0.12, h: 0.25 + Math.random() * 0.45, p: Math.random() * 6.283, sp: 0.25 + Math.random() * 0.35 });
    for (i = 0; i < 180; i++) sp.push({ a: i / 180 * 6.283, p: Math.random() * 6.283, f: 2 + Math.random() * 4 });
    return {
      frame: function (t, dt) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) * 0.24, aim = s.mx > -1e3 ? Math.atan2(s.my - cy, s.mx - cx) : null;
        var co = x.createRadialGradient(cx, cy, R * 0.95, cx, cy, R * 2.8);
        co.addColorStop(0, s.hsl(5, s.light ? 0.35 : 0.45, 8)); co.addColorStop(0.35, s.hsl(-5, 0.12)); co.addColorStop(1, s.hsl(-10, 0));
        x.fillStyle = co; x.fillRect(0, 0, s.w, s.h);
        x.globalCompositeOperation = s.blend; x.lineCap = 'round';
        // spicules: flickering tongues of fire all around the limb
        for (i = 0; i < sp.length; i++) {
          var p = sp[i], len = R * (0.04 + 0.07 * Math.pow(0.5 + 0.5 * Math.sin(t * p.f + p.p), 2)), a = p.a + Math.sin(t * 0.7 + p.p) * 0.02;
          if (aim !== null) { var da = Math.abs(((a - aim + 9.42) % 6.283) - 3.14); if (da < 0.5) len *= 1 + (0.5 - da) * 3; }
          x.strokeStyle = s.hsl(15, s.light ? 0.6 : 0.35, 15); x.lineWidth = 2.2;
          x.beginPath(); x.moveTo(cx + Math.cos(a) * R * 0.97, cy + Math.sin(a) * R * 0.97); x.quadraticCurveTo(cx + Math.cos(a + 0.02) * (R + len * 0.6), cy + Math.sin(a + 0.02) * (R + len * 0.6), cx + Math.cos(a - 0.01) * (R + len), cy + Math.sin(a - 0.01) * (R + len)); x.stroke();
        }
        // prominences: bundles of thin plasma strands arcing off the surface
        for (i = 0; i < loops.length; i++) {
          var L = loops[i], ac = L.a + t * 0.04, h = R * L.h * (0.8 + 0.2 * Math.sin(t * L.sp + L.p));
          for (var k = 0; k < 9; k++) {
            var off = (k - 4) * 0.008, a1 = ac - L.w + off, a2 = ac + L.w * (0.6 + k * 0.05) + off, hh = h * (0.6 + k * 0.05);
            var x1 = cx + Math.cos(a1) * R * 0.98, y1 = cy + Math.sin(a1) * R * 0.98, x2 = cx + Math.cos(a2) * R * 0.98, y2 = cy + Math.sin(a2) * R * 0.98;
            var mx = cx + Math.cos(ac + Math.sin(t * 0.6 + k) * 0.05) * (R + hh * 2), my = cy + Math.sin(ac + Math.sin(t * 0.6 + k) * 0.05) * (R + hh * 2);
            x.strokeStyle = s.hsl(10 + k * 2, s.light ? 0.4 : 0.22, 10 + k); x.lineWidth = 1.2 + (k % 3) * 0.6;
            x.beginPath(); x.moveTo(x1, y1); x.quadraticCurveTo(mx, my, x2, y2); x.stroke();
          }
          if (Math.random() < dt * 14 * s.density) { var u = Math.random(); E.push({ x: cx + Math.cos(ac) * (R + h * u), y: cy + Math.sin(ac) * (R + h * u), vx: Math.cos(ac) * 50, vy: Math.sin(ac) * 50, l: 1 }); }
        }
        // ejected plasma, streaming out (aimed at the cursor if present)
        var em = (aim !== null ? 4 : 1.5) * dt * 50 * s.density;
        for (i = 0; i < em; i++) {
          var an = aim !== null && Math.random() < 0.7 ? aim + (Math.random() - 0.5) * 0.35 : Math.random() * 6.283, v = 40 + Math.random() * 160;
          E.push({ x: cx + Math.cos(an) * R, y: cy + Math.sin(an) * R, vx: Math.cos(an) * v, vy: Math.sin(an) * v, l: 1 });
        }
        for (i = E.length - 1; i >= 0; i--) {
          var e = E[i]; e.l -= dt * 0.6; if (e.l <= 0) { E.splice(i, 1); continue; }
          var dx = e.x - cx, dy = e.y - cy, d = Math.sqrt(dx * dx + dy * dy) || 1;
          e.vx += -dy / d * 30 * dt; e.vy += dx / d * 30 * dt;
          var nx = e.x + e.vx * dt, ny = e.y + e.vy * dt;
          x.strokeStyle = s.hsl(e.l * 25 - 10, e.l * 0.7, e.l * 18); x.lineWidth = 0.6 + e.l * 1.6;
          x.beginPath(); x.moveTo(e.x - e.vx * 0.05, e.y - e.vy * 0.05); x.lineTo(nx, ny); x.stroke();
          e.x = nx; e.y = ny;
        }
        x.globalCompositeOperation = 'source-over';
        // the disc: limb-darkened, with slowly turning granulation
        var g = x.createRadialGradient(cx - R * 0.15, cy - R * 0.15, 0, cx, cy, R);
        g.addColorStop(0, s.hsl(30, 1, 32, 10)); g.addColorStop(0.5, s.hsl(18, 1, 14)); g.addColorStop(0.85, s.hsl(5, 1, 0)); g.addColorStop(1, s.hsl(-8, 1, -14));
        x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.fill();
        x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.clip();
        x.translate(cx, cy); x.rotate(t * 0.02); x.globalAlpha = 0.7;
        for (var tx = -2; tx < 2; tx++) for (var ty = -2; ty < 2; ty++) x.drawImage(tex, tx * R * 0.9, ty * R * 0.9, R * 0.9, R * 0.9);
        x.restore();
        var rim = x.createRadialGradient(cx, cy, R * 0.7, cx, cy, R);
        rim.addColorStop(0, 'rgba(0,0,0,0)'); rim.addColorStop(1, 'rgba(0,0,0,' + (s.light ? 0.25 : 0.35) + ')');
        x.fillStyle = rim; x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.fill();
      }
    };
  });
}

function eclipse(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, rays = [], mxo = 0;
    for (var i = 0; i < 90; i++) rays.push({ a: i / 90 * 6.283 + Math.random() * 0.05, l: 0.4 + Math.pow(Math.random(), 2) * 1.6, p: Math.random() * 6.283 });
    return {
      frame: function (t, dt) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) * 0.17;
        mxo += ((s.mx > -1e3 ? (s.mx - cx) / s.w * R * 1.4 : Math.sin(t * 0.3) * R * 0.08) - mxo) * 0.06;
        var off = Math.min(1, Math.abs(mxo) / R);
        var glow = x.createRadialGradient(cx, cy, R, cx, cy, R * 4);
        glow.addColorStop(0, s.col(0.5 + off * 0.4, 0.6)); glow.addColorStop(1, s.col(0));
        x.fillStyle = glow; x.fillRect(0, 0, s.w, s.h);
        x.globalCompositeOperation = s.blend; x.lineCap = 'round';
        for (i = 0; i < rays.length; i++) {
          var r = rays[i], len = R * r.l * (0.8 + 0.2 * Math.sin(t * 0.8 + r.p)), a = r.a + Math.sin(t * 0.2 + r.p) * 0.03;
          var g = x.createLinearGradient(cx, cy, cx + Math.cos(a) * (R + len), cy + Math.sin(a) * (R + len));
          g.addColorStop(0.4, s.col(0.5, 0.7)); g.addColorStop(1, s.col(0));
          x.strokeStyle = g; x.lineWidth = 1 + (r.l < 0.6 ? 3 : 1); x.beginPath(); x.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
          x.quadraticCurveTo(cx + Math.cos(a + 0.05) * (R + len * 0.6), cy + Math.sin(a + 0.05) * (R + len * 0.6), cx + Math.cos(a) * (R + len), cy + Math.sin(a) * (R + len)); x.stroke();
        }
        var sun = x.createRadialGradient(cx, cy, 0, cx, cy, R * 1.04); sun.addColorStop(0, s.col(1, 0.95)); sun.addColorStop(1, s.col(0.9, 0.7));
        x.fillStyle = sun; x.beginPath(); x.arc(cx, cy, R * 1.03, 0, 6.283); x.fill();
        x.globalCompositeOperation = 'source-over';
        x.fillStyle = s.light ? '#14161a' : '#000'; x.beginPath(); x.arc(cx + mxo, cy - mxo * 0.15, R, 0, 6.283); x.fill();
        if (off < 0.25) { var ba = mxo >= 0 ? Math.PI * 1.15 : -0.15, bx = cx + Math.cos(ba) * R, by = cy + Math.sin(ba) * R, bg = x.createRadialGradient(bx, by, 0, bx, by, R * 0.5);
          bg.addColorStop(0, s.col(1, 1)); bg.addColorStop(1, s.col(0)); x.globalCompositeOperation = s.blend; x.fillStyle = bg; x.fillRect(bx - R, by - R, R * 2, R * 2); x.globalCompositeOperation = 'source-over'; }
      }
    };
  });
}

function ringedPlanet(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, P = [], stars = [];
    function build() {
      P = []; stars = [];
      for (var i = 0; i < Math.round(1400 * s.density); i++) { var u = Math.random(), r = 1.35 + u * 1.0; if (r > 1.9 && r < 1.98) continue; P.push({ r: r, a: Math.random() * 6.283, b: Math.random() }); }
      for (i = 0; i < 120; i++) stars.push([Math.random() * s.w, Math.random() * s.h, Math.random()]);
    }
    function ring(front, cx, cy, R, ct, sn) {
      var tl = Math.atan2(sn, ct);
      for (var rr = 1.32; rr < 2.36; rr += 0.03) {
        if (rr > 1.88 && rr < 1.99) continue;
        var band = 0.18 + 0.14 * Math.sin(rr * 40) + (rr < 1.88 ? 0.12 : 0);
        x.strokeStyle = s.hsl(10 + rr * 6, band, 12); x.lineWidth = R * 0.032;
        x.beginPath(); x.ellipse(cx, cy, rr * R, rr * R * 0.22, tl, front ? 0 : Math.PI, front ? Math.PI : 6.283); x.stroke();
      }
      for (var b = 0; b < 3; b++) {
        x.fillStyle = s.hsl(10 + b * 8, 0.25 + b * 0.25, 10 + b * 10); x.beginPath();
        for (var i = 0; i < P.length; i++) {
          var p = P[i]; if (Math.floor(p.b * 3) !== b) continue; var si = Math.sin(p.a); if ((si > 0) !== front) continue;
          var ex = Math.cos(p.a) * p.r * R, ey = si * p.r * R * 0.22; x.rect(cx + ex * ct - ey * sn, cy + ex * sn + ey * ct, 1.4, 1.4);
        }
        x.fill();
      }
    }
    return {
      resize: build,
      frame: function (t, dt) {
        s.clear();
        if (!s.light) { x.fillStyle = 'rgba(255,255,255,.6)'; for (var i = 0; i < stars.length; i++) x.fillRect(stars[i][0], stars[i][1], stars[i][2] * 1.5, stars[i][2] * 1.5); }
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w * 0.17, s.h * 0.28), tilt = -0.32 + (s.my > -1e3 ? (s.my / s.h - 0.5) * 0.3 : 0), ct = Math.cos(tilt), sn = Math.sin(tilt);
        for (i = 0; i < P.length; i++) P[i].a += dt * 0.25 / Math.pow(P[i].r, 1.5);
        ring(false, cx, cy, R, ct, sn);
        x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.clip();
        x.translate(cx, cy); x.rotate(tilt);
        for (var y = -R; y < R; y += 3) { var v = Math.sin(y / R * 9 + 0.5) * 0.5 + Math.sin(y / R * 23) * 0.2; x.fillStyle = s.hsl(10 + v * 18, 1, v * 10 - 4); x.fillRect(-R, y, R * 2, 3.5); }
        x.setTransform(1, 0, 0, 1, 0, 0); x.scale(s.c.width / s.w, s.c.height / s.h);
        var sh = x.createRadialGradient(cx - R * 0.45, cy - R * 0.45, R * 0.1, cx, cy, R * 1.05);
        sh.addColorStop(0, 'rgba(255,255,255,.18)'); sh.addColorStop(0.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.75)');
        x.fillStyle = sh; x.fillRect(cx - R, cy - R, R * 2, R * 2);
        x.restore();
        ring(true, cx, cy, R, ct, sn);
      }
    };
  });
}

function gasGiant(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, moons = [0.5, 2.2, 4.1];
    return {
      frame: function (t) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) * 0.34, rot = t * 0.12 + (s.mx > -1e3 ? (s.mx / s.w - 0.5) : 0);
        var halo = x.createRadialGradient(cx, cy, R, cx, cy, R * 1.25); halo.addColorStop(0, s.col(0.35, 0.4)); halo.addColorStop(1, s.col(0)); x.fillStyle = halo; x.fillRect(0, 0, s.w, s.h);
        function moon(front) {
          for (var i = 0; i < moons.length; i++) { var a = t * (0.4 - i * 0.1) + moons[i], back = Math.sin(a) < 0; if (back === front) continue; var mr = R * (1.3 + i * 0.25); x.fillStyle = s.hsl(i * 20, 1, 15 - i * 5); x.beginPath(); x.arc(cx + Math.cos(a) * mr, cy + Math.sin(a) * mr * 0.18, R * (0.04 + i * 0.012), 0, 6.283); x.fill(); }
        }
        moon(false);
        x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.clip();
        for (var y = -R; y < R; y += 2) {
          var lat = y / R, v = Math.sin(lat * 14) * 0.6 + Math.sin(lat * 31 + 1) * 0.25, cw = Math.sqrt(Math.max(0, 1 - lat * lat)) * R;
          x.strokeStyle = s.hsl(v * 22, 0.9 + 0.1 * v, v * 14); x.lineWidth = 2.6; x.beginPath();
          for (var px = -cw; px <= cw; px += 8) { var lon = Math.asin(Math.max(-1, Math.min(1, px / R))) + rot; var yy = cy + y + Math.sin(lon * 6 + lat * 20 + t * 0.4) * 1.6 * (1 - Math.abs(lat)); px === -cw ? x.moveTo(cx + px, yy) : x.lineTo(cx + px, yy); }
          x.stroke();
        }
        var sl = ((-rot * 0.7) % 6.283 + 6.283) % 6.283 - Math.PI, slat = 0.36;
        if (Math.abs(sl) < 1.45) { var sx = cx + Math.sin(sl) * R * Math.sqrt(1 - slat * slat), sw = R * 0.22 * Math.cos(sl); x.fillStyle = s.hsl(-25, 0.85, -8); x.beginPath(); x.ellipse(sx, cy + R * slat, Math.max(1, sw), R * 0.09, 0, 0, 6.283); x.fill(); x.strokeStyle = s.hsl(-15, 0.6, 12); x.lineWidth = 2; x.stroke(); }
        var sh = x.createRadialGradient(cx - R * 0.5, cy - R * 0.4, R * 0.2, cx, cy, R * 1.05);
        sh.addColorStop(0, 'rgba(255,255,255,.12)'); sh.addColorStop(0.6, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.7)');
        x.fillStyle = sh; x.fillRect(cx - R, cy - R, R * 2, R * 2); x.restore();
        moon(true);
      }
    };
  });
}

function redPlanet(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, C = [], D = [];
    for (var i = 0; i < 70; i++) C.push({ lon: Math.random() * 6.283, lat: Math.asin(Math.random() * 2 - 1) * 0.9, r: 0.02 + Math.pow(Math.random(), 3) * 0.12 });
    for (i = 0; i < 18; i++) D.push({ lon: Math.random() * 6.283, lat: (Math.random() - 0.5) * 1.4, r: 0.15 + Math.random() * 0.25 });
    return {
      frame: function (t) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) * 0.33, rot = t * 0.15 + (s.mx > -1e3 ? (s.mx / s.w - 0.5) * 2 : 0);
        var at = x.createRadialGradient(cx, cy, R * 0.98, cx, cy, R * 1.12); at.addColorStop(0, s.col(0.45, 0.5)); at.addColorStop(1, s.col(0)); x.fillStyle = at; x.fillRect(0, 0, s.w, s.h);
        x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.clip();
        x.fillStyle = s.hsl(0, 1, -6); x.fillRect(cx - R, cy - R, R * 2, R * 2);
        function sp(f, fill) {
          var lo = f.lon + rot, z = Math.cos(lo) * Math.cos(f.lat); if (z < -0.1) return;
          var px = cx + Math.sin(lo) * Math.cos(f.lat) * R, py = cy - Math.sin(f.lat) * R, rr = f.r * R;
          x.beginPath(); x.ellipse(px, py, Math.max(0.5, rr * Math.max(0.05, Math.cos(lo))), rr * Math.max(0.15, Math.cos(f.lat)), 0, 0, 6.283); fill();
        }
        for (i = 0; i < D.length; i++) sp(D[i], function () { x.fillStyle = s.hsl(-8, 0.35, -18); x.fill(); });
        for (i = 0; i < C.length; i++) sp(C[i], function () { x.fillStyle = s.hsl(-5, 0.5, -14); x.fill(); x.strokeStyle = s.hsl(10, 0.6, 14); x.lineWidth = 1; x.stroke(); });
        x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.ellipse(cx, cy - R * 0.97, R * 0.32, R * 0.1, 0, 0, 6.283); x.fill();
        var dust = x.createLinearGradient(cx - R, 0, cx + R, 0); dust.addColorStop(0, s.col(0)); dust.addColorStop(0.5 + 0.3 * Math.sin(t * 0.2), s.col(0.18, 0.4)); dust.addColorStop(1, s.col(0));
        x.fillStyle = dust; x.fillRect(cx - R, cy - R * 0.2, R * 2, R * 0.5);
        var sh = x.createRadialGradient(cx - R * 0.45, cy - R * 0.35, R * 0.15, cx, cy, R * 1.05);
        sh.addColorStop(0, 'rgba(255,255,255,.15)'); sh.addColorStop(0.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.8)');
        x.fillStyle = sh; x.fillRect(cx - R, cy - R, R * 2, R * 2); x.restore();
      }
    };
  });
}

function icePlanet(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, cl = [];
    for (var i = 0; i < 26; i++) cl.push({ lat: (Math.random() - 0.5) * 1.6, lon: Math.random() * 6.283, w: 0.2 + Math.random() * 0.6, sp: 0.1 + Math.random() * 0.25 });
    return {
      frame: function (t) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) * 0.33, rot = t * 0.1;
        var at = x.createRadialGradient(cx, cy, R * 0.95, cx, cy, R * 1.3); at.addColorStop(0, s.col(0.6, 0.5)); at.addColorStop(1, s.col(0)); x.fillStyle = at; x.fillRect(0, 0, s.w, s.h);
        x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.clip();
        var base = x.createLinearGradient(0, cy - R, 0, cy + R); base.addColorStop(0, s.hsl(10, 1, 12)); base.addColorStop(0.5, s.hsl(0, 1, -4)); base.addColorStop(1, s.hsl(-10, 1, 6));
        x.fillStyle = base; x.fillRect(cx - R, cy - R, R * 2, R * 2);
        for (var y = -R; y < R; y += 6) { x.fillStyle = s.col(0.05 + 0.05 * Math.sin(y * 0.15), 0.6); x.fillRect(cx - R, cy + y, R * 2, 3); }
        x.lineCap = 'round';
        for (i = 0; i < cl.length; i++) {
          var c = cl[i], lo = c.lon + rot * (1 + c.sp), py = cy - Math.sin(c.lat) * R, cw = Math.cos(c.lat) * R;
          for (var k = 0; k < 12; k++) {
            var l1 = lo + k * c.w / 12, z = Math.cos(l1); if (z < 0) continue;
            x.strokeStyle = 'rgba(255,255,255,' + (0.5 * z) + ')'; x.lineWidth = 3 * z + 1; x.beginPath();
            x.moveTo(cx + Math.sin(l1) * cw, py); x.lineTo(cx + Math.sin(l1 + c.w / 12) * cw, py); x.stroke();
          }
        }
        var sl = ((rot * 1.2) % 6.283) - Math.PI; if (Math.cos(sl) > 0) { x.fillStyle = s.hsl(0, 0.85, -30); x.beginPath(); x.ellipse(cx + Math.sin(sl) * R * 0.85, cy + R * 0.3, R * 0.14 * Math.cos(sl) + 1, R * 0.07, 0, 0, 6.283); x.fill(); }
        var sh = x.createRadialGradient(cx - R * 0.5, cy - R * 0.4, R * 0.2, cx, cy, R * 1.05);
        sh.addColorStop(0, 'rgba(255,255,255,.2)'); sh.addColorStop(0.6, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.75)');
        x.fillStyle = sh; x.fillRect(cx - R, cy - R, R * 2, R * 2); x.restore();
        x.strokeStyle = s.col(0.35, 0.5); x.lineWidth = 1;
        x.beginPath(); x.ellipse(cx, cy, R * 1.6, R * 0.12, -0.1, Math.PI, 6.283); x.stroke();
      }
    };
  });
}

function nebula(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, B = [], st = [];
    return {
      resize: function () {
        B = []; st = []; var n = Math.round(18 * s.density) + 6;
        for (var i = 0; i < n; i++) B.push({ x: 0.5 + (Math.random() - 0.5) * 0.8, y: 0.5 + (Math.random() - 0.5) * 0.6, r: 0.12 + Math.random() * 0.25, h: (Math.random() - 0.5) * 120, p: Math.random() * 6.283 });
        for (i = 0; i < 220; i++) st.push([Math.random() * s.w, Math.random() * s.h, Math.random()]);
      },
      frame: function (t) {
        s.clear();
        var M = Math.max(s.w, s.h), px = s.mx > -1e3 ? (s.mx / s.w - 0.5) : 0, py = s.my > -1e3 ? (s.my / s.h - 0.5) : 0;
        x.globalCompositeOperation = s.blend;
        for (var i = 0; i < B.length; i++) {
          var b = B[i], bx = (b.x + Math.sin(t * 0.05 + b.p) * 0.04 - px * 0.04 * b.r * 4) * s.w, by = (b.y + Math.cos(t * 0.04 + b.p) * 0.04 - py * 0.04 * b.r * 4) * s.h, r = b.r * M;
          var g = x.createRadialGradient(bx, by, 0, bx, by, r); g.addColorStop(0, s.hsl(b.h, s.light ? 0.22 : 0.16, 5)); g.addColorStop(1, s.hsl(b.h, 0));
          x.fillStyle = g; x.fillRect(bx - r, by - r, r * 2, r * 2);
        }
        x.globalCompositeOperation = 'source-over';
        for (i = 0; i < st.length; i++) { var q = st[i]; x.fillStyle = s.light ? s.col(0.5 * q[2], 1) : 'rgba(255,255,255,' + (0.3 + 0.7 * q[2] * (0.6 + 0.4 * Math.sin(t * 2 + i))) + ')'; var z = q[2] > 0.95 ? 2.2 : 1.1; x.fillRect(q[0] - px * 10 * q[2], q[1] - py * 10 * q[2], z, z); }
      }
    };
  });
}

function pulsar(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, waves = [], lastP = 0;
    return {
      frame: function (t, dt) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, M = Math.max(s.w, s.h), R = Math.min(s.w, s.h) * 0.04, spin = t * 2.2, tilt = 0.45;
        x.strokeStyle = s.col(0.14, 0.3); x.lineWidth = 1;
        for (var k = 1; k <= 5; k++) { x.beginPath(); x.ellipse(cx - k * R * 1.6, cy, k * R * 1.6, k * R * 2.6, 0, 0, 6.283); x.stroke(); x.beginPath(); x.ellipse(cx + k * R * 1.6, cy, k * R * 1.6, k * R * 2.6, 0, 0, 6.283); x.stroke(); }
        if (Math.floor(t * 2.2 / Math.PI) !== lastP) { lastP = Math.floor(t * 2.2 / Math.PI); waves.push(0); }
        for (var i = waves.length - 1; i >= 0; i--) { waves[i] += dt * M * 0.35; if (waves[i] > M) { waves.splice(i, 1); continue; } x.strokeStyle = s.col(0.4 * (1 - waves[i] / M), 0.4); x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, waves[i], 0, 6.283); x.stroke(); }
        x.globalCompositeOperation = s.blend;
        for (var side = 0; side < 2; side++) {
          var a = -Math.PI / 2 + side * Math.PI + Math.sin(spin) * tilt, vis = 0.45 + 0.55 * Math.abs(Math.cos(spin));
          var ex = cx + Math.cos(a) * M, ey = cy + Math.sin(a) * M, g = x.createLinearGradient(cx, cy, ex, ey);
          g.addColorStop(0, s.col(0.9 * vis, 0.7)); g.addColorStop(0.5, s.col(0.15 * vis)); g.addColorStop(1, s.col(0));
          x.fillStyle = g; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a - 0.07) * M, cy + Math.sin(a - 0.07) * M); x.lineTo(cx + Math.cos(a + 0.07) * M, cy + Math.sin(a + 0.07) * M); x.closePath(); x.fill();
        }
        var c = x.createRadialGradient(cx, cy, 0, cx, cy, R * 4); c.addColorStop(0, s.col(1, 0.95)); c.addColorStop(0.25, s.col(0.8, 0.5)); c.addColorStop(1, s.col(0));
        x.fillStyle = c; x.beginPath(); x.arc(cx, cy, R * 4, 0, 6.283); x.fill();
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function binaryStars(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, S = [];
    return {
      frame: function (t, dt) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, D = Math.min(s.w, s.h) * 0.3, a = t * 0.6, sq = 0.45;
        var ax = cx + Math.cos(a) * D * 0.35, ay = cy + Math.sin(a) * D * 0.35 * sq, bx = cx - Math.cos(a) * D * 0.9, by = cy - Math.sin(a) * D * 0.9 * sq;
        var big = Math.min(s.w, s.h) * 0.1, small = big * 0.28;
        for (var i = 0; i < Math.round(8 * s.density); i++) { var u = (Math.random() - 0.5) * 0.6; S.push({ x: ax + Math.cos(Math.atan2(by - ay, bx - ax) + u) * big, y: ay + Math.sin(Math.atan2(by - ay, bx - ax) + u) * big, vx: 0, vy: 0, l: 1 }); }
        x.strokeStyle = s.col(0.12, 0.3); x.beginPath(); x.ellipse(cx, cy, D * 0.9, D * 0.9 * sq, 0, 0, 6.283); x.stroke();
        var disc = x.createRadialGradient(bx, by, small, bx, by, small * 5); disc.addColorStop(0, s.hsl(-40, 0.7, 10)); disc.addColorStop(1, s.hsl(-40, 0)); x.fillStyle = disc; x.beginPath(); x.ellipse(bx, by, small * 5, small * 5 * sq, 0, 0, 6.283); x.fill();
        x.globalCompositeOperation = s.blend;
        for (i = S.length - 1; i >= 0; i--) {
          var p = S[i], dx = bx - p.x, dy = by - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
          p.vx += (dx / d * 900 / Math.max(30, d) * 3 - dy / d * 120) * dt; p.vy += (dy / d * 900 / Math.max(30, d) * 3 + dx / d * 120) * dt; p.vx *= 0.985; p.vy *= 0.985;
          p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt * 0.5;
          if (d < small || p.l <= 0) { S.splice(i, 1); continue; }
          x.fillStyle = s.hsl(-20 * (1 - p.l), p.l * 0.8, 15); x.fillRect(p.x, p.y, 2, 2);
        }
        var g = x.createRadialGradient(ax, ay, 0, ax, ay, big * 1.6); g.addColorStop(0, s.col(1, 0.8)); g.addColorStop(0.6, s.col(0.9)); g.addColorStop(1, s.col(0));
        x.fillStyle = g; x.beginPath(); x.arc(ax, ay, big * 1.6, 0, 6.283); x.fill();
        var h = x.createRadialGradient(bx, by, 0, bx, by, small * 2.5); h.addColorStop(0, s.hsl(-40, 1, 40)); h.addColorStop(0.4, s.hsl(-40, 0.9, 20)); h.addColorStop(1, s.hsl(-40, 0));
        x.fillStyle = h; x.beginPath(); x.arc(bx, by, small * 2.5, 0, 6.283); x.fill();
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function cometPass(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, D = [], st = [];
    return {
      resize: function () { st = []; for (var i = 0; i < 160; i++) st.push([Math.random() * s.w, Math.random() * s.h, Math.random()]); },
      frame: function (t, dt) {
        s.clear();
        for (var i = 0; i < st.length; i++) { x.fillStyle = s.col(0.2 + 0.5 * st[i][2], 0.8); x.fillRect(st[i][0], st[i][1], 1.2, 1.2); }
        var u = (t * 0.07 + 0.45) % 1.25 - 0.1, hx = s.w * (1.1 - u * 1.2), hy = s.h * (0.2 + u * 0.55 + Math.sin(u * 3) * 0.08);
        var sx = s.mx > -1e3 ? s.mx : -s.w * 0.3, sy = s.my > -1e3 ? s.my : s.h * 1.2, aw = Math.atan2(hy - sy, hx - sx);
        for (i = 0; i < Math.round(10 * s.density); i++) { var sp = 40 + Math.random() * 60, j = (Math.random() - 0.5) * 0.4; D.push({ x: hx, y: hy, vx: Math.cos(aw + j) * sp, vy: Math.sin(aw + j) * sp, l: 1, c: Math.random() < 0.5 }); }
        x.globalCompositeOperation = s.blend;
        var L = Math.min(s.w, s.h) * 0.9, g = x.createLinearGradient(hx, hy, hx + Math.cos(aw) * L, hy + Math.sin(aw) * L);
        g.addColorStop(0, s.hsl(-30, 0.6, 20)); g.addColorStop(1, s.hsl(-30, 0));
        x.strokeStyle = g; x.lineWidth = 3; x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx + Math.cos(aw) * L, hy + Math.sin(aw) * L); x.stroke();
        for (i = D.length - 1; i >= 0; i--) {
          var p = D[i]; p.l -= dt * 0.45; if (p.l <= 0) { D.splice(i, 1); continue; }
          if (p.c) { p.vx += 15 * dt; p.vy += 30 * dt; }
          p.x += p.vx * dt; p.y += p.vy * dt;
          x.fillStyle = p.c ? s.hsl(25, p.l * 0.5, 10) : s.col(p.l * 0.6, 0.5); var z = 1 + p.l * 2; x.fillRect(p.x, p.y, z, z);
        }
        var c = x.createRadialGradient(hx, hy, 0, hx, hy, 26); c.addColorStop(0, s.col(1, 1)); c.addColorStop(0.3, s.col(0.7, 0.5)); c.addColorStop(1, s.col(0));
        x.fillStyle = c; x.beginPath(); x.arc(hx, hy, 26, 0, 6.283); x.fill();
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function moonCloseup(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, C = [], Mr = [], st = [], la = -0.6, i;
    for (i = 0; i < Math.round(1100 * s.density); i++) { var u = Math.random(); C.push({ lon: Math.random() * 6.283, lat: Math.asin(Math.random() * 2 - 1), r: 0.006 + Math.pow(u, 5) * 0.11 }); }
    C.sort(function (a, b) { return b.r - a.r; });
    for (i = 0; i < 14; i++) Mr.push({ lon: Math.random() * 6.283, lat: Math.asin(Math.random() * 2 - 1), r: 0.1 + Math.random() * 0.16 });
    return {
      resize: function () { st = []; for (var i = 0; i < 160; i++) st.push([Math.random() * s.w, Math.random() * s.h * 0.6, Math.random()]); },
      frame: function (t) {
        s.clear();
        if (!s.light) { x.fillStyle = 'rgba(255,255,255,.7)'; for (var i = 0; i < st.length; i++) x.fillRect(st[i][0], st[i][1], st[i][2] * 1.6, st[i][2] * 1.6); }
        var R = Math.max(s.w, s.h) * 0.8, cx = s.w / 2, cy = s.h * 0.3 + R, rot = t * 0.025, ck = Math.cos(0.75), sk = Math.sin(0.75);
        var tl = s.mx > -1e3 ? Math.atan2(s.my - cy, s.mx - cx) : -Math.PI / 2 - 0.6; la += (tl - la) * 0.05;
        var lx = Math.cos(la), ly = Math.sin(la);
        var glow = x.createRadialGradient(cx, cy, R, cx, cy, R * 1.08); glow.addColorStop(0, s.col(0.35, 0.5)); glow.addColorStop(1, s.col(0)); x.fillStyle = glow; x.fillRect(0, 0, s.w, s.h);
        x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.clip();
        x.fillStyle = s.col(1, 0.15); x.fillRect(0, 0, s.w, s.h);
        function proj(f) {
          var lo = f.lon + rot, X = Math.sin(lo) * Math.cos(f.lat), Y = Math.sin(f.lat), Z = Math.cos(lo) * Math.cos(f.lat);
          var Y2 = Y * ck + Z * sk, z = -Y * sk + Z * ck; if (z < 0.02) return null;
          var px = cx + X * R, py = cy - Y2 * R;
          if (py < -f.r * R * 2 || py > s.h + f.r * R * 2 || px < -f.r * R * 2 || px > s.w + f.r * R * 2) return null;
          return [px, py, f.r * R * Math.max(0.15, Math.sqrt(1 - X * X)), f.r * R * Math.max(0.12, z), z];
        }
        for (i = 0; i < Mr.length; i++) { var m = proj(Mr[i]); if (!m) continue; var g = x.createRadialGradient(m[0], m[1], 0, m[0], m[1], Math.max(m[2], m[3]) * 1.4); g.addColorStop(0, 'rgba(0,0,0,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(m[0], m[1], m[2] * 1.4, m[3] * 1.4, 0, 0, 6.283); x.fill(); }
        for (i = 0; i < C.length; i++) {
          var c = proj(C[i]); if (!c) continue; var rx = c[2], ry = c[3], w = Math.max(0.6, Math.min(rx, ry) * 0.18);
          x.fillStyle = 'rgba(0,0,0,.16)'; x.beginPath(); x.ellipse(c[0], c[1], rx, ry, 0, 0, 6.283); x.fill();
          x.fillStyle = 'rgba(0,0,0,.32)'; x.beginPath(); x.ellipse(c[0] + lx * rx * 0.25, c[1] + ly * ry * 0.25, rx * 0.82, ry * 0.82, 0, 0, 6.283); x.fill();
          x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = w; x.beginPath(); x.ellipse(c[0], c[1], rx, ry, 0, la + 2.2, la + 4.1); x.stroke();
          x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = w; x.beginPath(); x.ellipse(c[0] - lx * w, c[1] - ly * w, rx + w, ry + w, 0, la - 0.9, la + 0.9); x.stroke();
          if (C[i].r > 0.05) { x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(c[0], c[1], Math.max(1, rx * 0.12), 0, 6.283); x.fill(); }
        }
        var sh = x.createLinearGradient(cx + lx * R * 0.6, cy + ly * R * 0.6, cx - lx * R, cy - ly * R);
        sh.addColorStop(0, 'rgba(255,255,255,.08)'); sh.addColorStop(0.55, 'rgba(0,0,0,0)'); sh.addColorStop(0.9, 'rgba(0,0,0,.55)');
        x.fillStyle = sh; x.fillRect(0, 0, s.w, s.h);
        var lim = x.createRadialGradient(cx, cy, R * 0.92, cx, cy, R); lim.addColorStop(0, 'rgba(0,0,0,0)'); lim.addColorStop(1, 'rgba(0,0,0,.45)');
        x.fillStyle = lim; x.fillRect(0, 0, s.w, s.h);
        x.restore();
      }
    };
  });
}

function runner(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, dust = [], off = 0, jy = 0, jv = 0;
    function limb(x0, y0, a1, l1, a2, l2) { var x1 = x0 + Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.lineTo(x1 + Math.sin(a1 - a2) * l2, y1 + Math.cos(a1 - a2) * l2); x.stroke(); return [x1 + Math.sin(a1 - a2) * l2, y1 + Math.cos(a1 - a2) * l2]; }
    return {
      frame: function (t, dt) {
        s.clear();
        var gy = s.h * 0.74, S = Math.min(s.w, s.h) * 0.0042, sp = 1 + (s.mx > -1e3 ? s.mx / s.w : 0.3) * 1.2, p = t * 9 * sp;
        off += dt * 260 * sp * S;
        for (var k = 0; k < 2; k++) {
          x.fillStyle = s.col(0.06 + k * 0.06); x.beginPath(); x.moveTo(0, gy);
          for (var px = 0; px <= s.w + 20; px += 20) x.lineTo(px, gy - (40 + k * 30) * S * 3 * (0.5 + 0.5 * Math.sin((px + off * (0.2 + k * 0.25)) * 0.004 + k * 2)));
          x.lineTo(s.w, gy); x.closePath(); x.fill();
        }
        x.strokeStyle = s.col(0.5); x.lineWidth = 2; x.beginPath(); x.moveTo(0, gy); x.lineTo(s.w, gy); x.stroke();
        x.strokeStyle = s.col(0.25); x.setLineDash([24 * S, 40 * S]); x.lineDashOffset = off; x.beginPath(); x.moveTo(0, gy + 14 * S); x.lineTo(s.w, gy + 14 * S); x.stroke(); x.setLineDash([]);
        while (s.clicks.length) { s.clicks.shift(); if (jy === 0) jv = -430 * S; }
        jv += 1700 * S * dt; jy = Math.min(0, jy + jv * dt);
        if (jy === 0 && jv > 0) { if (jv > 300 * S) for (var dd = 0; dd < 10; dd++) dust.push({ x: s.w * 0.42, y: gy, vx: (Math.random() - 0.5) * 220, vy: -30 - Math.random() * 60, l: 1 }); jv = 0; }
        var air = jy < 0, cx = s.w * 0.42, L = 34 * S, bob = air ? 0 : Math.abs(Math.sin(p)) * 7 * S, hy = gy - L * 2.05 + bob + jy, lean = 0.22;
        x.lineCap = 'round'; x.lineJoin = 'round';
        for (var side = 0; side < 2; side++) {
          var ph = p + side * Math.PI, far = side === 0;
          x.strokeStyle = far ? s.col(0.45) : s.col(1, 0.2); x.lineWidth = 9 * S;
          var th = air ? (side ? 0.9 : -0.4) : 0.75 * Math.sin(ph), kn = air ? (side ? 1.7 : 0.5) : 0.25 + 1.25 * Math.max(0, Math.sin(ph + 1.4)), ft = limb(cx, hy, th, L, kn, L);
          if (!far && !air && ft[1] > gy - 3 * S && Math.random() < 0.5) dust.push({ x: ft[0], y: gy, vx: -60 - Math.random() * 80, vy: -20 - Math.random() * 40, l: 1 });
          var sh = [cx + Math.sin(lean) * L * 1.15, hy - Math.cos(lean) * L * 1.15], ar = -0.9 * Math.sin(ph);
          x.lineWidth = 7 * S; limb(sh[0], sh[1], ar, L * 0.72, -1.5, L * 0.62);
          if (side === 0) {
            x.strokeStyle = s.col(1, 0.2); x.lineWidth = 11 * S; x.beginPath(); x.moveTo(cx, hy); x.lineTo(sh[0], sh[1]); x.stroke();
            x.fillStyle = s.col(1, 0.2); x.beginPath(); x.arc(sh[0] + Math.sin(lean) * 16 * S, sh[1] - 18 * S, 11 * S, 0, 6.283); x.fill();
          }
        }
        for (var i = dust.length - 1; i >= 0; i--) { var d = dust[i]; d.l -= dt * 1.8; if (d.l <= 0) { dust.splice(i, 1); continue; } d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 80 * dt; x.fillStyle = s.col(d.l * 0.4); x.beginPath(); x.arc(d.x, d.y, (1 - d.l) * 5 * S + 1, 0, 6.283); x.fill(); }
      }
    };
  });
}

function endlessRunner(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, obs = [], y = 0, vy = 0, dist = 0, next = 1, jumpQ = false;
    function limb(x0, y0, a1, l1, a2, l2) { var x1 = x0 + Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.lineTo(x1 + Math.sin(a1 - a2) * l2, y1 + Math.cos(a1 - a2) * l2); x.stroke(); }
    return {
      frame: function (t, dt) {
        var S = Math.min(s.w, s.h) * 0.0035, gy = s.h * 0.72, sp = 330 * S, px = s.w * 0.22;
        while (s.clicks.length) { s.clicks.shift(); jumpQ = true; }
        dist += sp * dt; next -= dt;
        if (next <= 0) { var tall = Math.random() < 0.4; obs.push({ x: s.w + 20, w: (18 + Math.random() * 14) * S, h: (tall ? 46 : 26) * S }); next = 0.9 + Math.random() * 1.1; }
        var ahead = obs.some(function (b) { return b.x - px > 10 * S && b.x - px < 70 * S + b.h; });
        if ((ahead || jumpQ) && y === 0) { vy = -560 * S; jumpQ = false; }
        vy += 1500 * S * dt; y = Math.min(0, y + vy * dt); if (y === 0) vy = 0;
        s.clear();
        x.fillStyle = s.col(0.08);
        for (var i = 0; i < 6; i++) { var cxp = ((i * 260 * S - dist * 0.15) % (s.w + 300 * S) + s.w + 300 * S) % (s.w + 300 * S) - 150 * S; x.beginPath(); x.ellipse(cxp, s.h * 0.25 + (i % 3) * 22 * S, 50 * S, 14 * S, 0, 0, 6.283); x.fill(); }
        x.strokeStyle = s.col(0.55); x.lineWidth = 2; x.beginPath(); x.moveTo(0, gy); x.lineTo(s.w, gy); x.stroke();
        x.fillStyle = s.col(0.25);
        for (var gx = -(dist % (40 * S)); gx < s.w; gx += 40 * S) x.fillRect(gx, gy + 10 * S, 14 * S, 2);
        for (i = obs.length - 1; i >= 0; i--) {
          var b = obs[i]; b.x -= sp * dt; if (b.x < -60) { obs.splice(i, 1); continue; }
          x.fillStyle = s.col(0.85); x.beginPath(); x.roundRect ? x.roundRect(b.x, gy - b.h, b.w, b.h, 4 * S) : x.rect(b.x, gy - b.h, b.w, b.h); x.fill();
        }
        var L = 16 * S, p = t * 14, hy = gy - L * 2 + y - Math.abs(Math.sin(p)) * 3 * S * (y === 0 ? 1 : 0);
        x.lineCap = 'round'; x.strokeStyle = s.col(1, 0.25); x.lineWidth = 5 * S;
        for (var sd = 0; sd < 2; sd++) {
          var ph = p + sd * Math.PI, air = y < 0;
          limb(px, hy, air ? (sd ? 0.9 : -0.3) : 0.7 * Math.sin(ph), L, air ? (sd ? 1.6 : 0.4) : (0.2 + 1.2 * Math.max(0, Math.sin(ph + 1.4))), L);
          limb(px + 4 * S, hy - L, air ? (sd ? -2.2 : 2) : -0.9 * Math.sin(ph), L * 0.7, -1.4, L * 0.6);
        }
        x.lineWidth = 6 * S; x.beginPath(); x.moveTo(px, hy); x.lineTo(px + 4 * S, hy - L * 1.1); x.stroke();
        x.fillStyle = s.col(1, 0.25); x.beginPath(); x.arc(px + 7 * S, hy - L * 1.1 - 8 * S, 6 * S, 0, 6.283); x.fill();
        x.fillStyle = s.col(0.7); x.font = '600 ' + Math.round(13 * S + 4) + 'px system-ui,sans-serif'; x.textAlign = 'left';
        x.fillText(Math.floor(dist / (20 * S)) + ' m', 16, 28);
      }
    };
  });
}

function highwayRoad(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, z = 0, vx = 0, cars = [];
    for (var i = 0; i < 4; i++) cars.push({ z: 0.2 + i * 0.25, lane: i % 2 ? 0.35 : -0.35 });
    return {
      frame: function (t, dt) {
        s.clear();
        z += dt * 1.4;
        var hz = s.h * 0.42, target = s.mx > -1e3 ? (s.mx / s.w - 0.5) * s.w * 0.4 : Math.sin(t * 0.3) * s.w * 0.12; vx += (target - vx) * 0.04;
        var vp = s.w / 2 + vx, sky = x.createLinearGradient(0, 0, 0, hz);
        sky.addColorStop(0, s.col(0)); sky.addColorStop(1, s.col(0.25, 0.3)); x.fillStyle = sky; x.fillRect(0, 0, s.w, hz);
        var sun = x.createRadialGradient(vp, hz, 0, vp, hz, s.h * 0.25); sun.addColorStop(0, s.col(0.9, 0.7)); sun.addColorStop(1, s.col(0)); x.fillStyle = sun; x.beginPath(); x.arc(vp, hz, s.h * 0.25, Math.PI, 0); x.fill();
        function P(u, d) { var k = 1 / d; return [vp + (s.w / 2 - vp) * k + u * s.w * 0.45 * k, hz + (s.h - hz) * k]; }
        x.fillStyle = s.col(0.12);
        x.beginPath(); x.moveTo(vp, hz); var a = P(-1, 1), b = P(1, 1); x.lineTo(b[0], s.h); x.lineTo(a[0], s.h); x.closePath(); x.fill();
        x.strokeStyle = s.col(0.6); x.lineWidth = 2; x.beginPath(); x.moveTo(vp, hz); x.lineTo(a[0], s.h); x.moveTo(vp, hz); x.lineTo(b[0], s.h); x.stroke();
        for (var k = 0; k < 14; k++) {
          var d = 8 - ((z * 2 + k * 0.5) % 7);
          var p1 = P(0, d), p2 = P(0, d + 0.18), w = 4 / d;
          x.strokeStyle = s.col(Math.min(1, 1.2 / d), 0.4); x.lineWidth = Math.max(1, w); x.beginPath(); x.moveTo(p1[0], p1[1]); x.lineTo(p2[0], p2[1]); x.stroke();
          var l1 = P(-1.3, d), r1 = P(1.3, d), ph = s.h * 0.35 / d;
          x.fillStyle = s.col(Math.min(0.8, 1 / d)); x.fillRect(l1[0] - w / 2, l1[1] - ph, Math.max(1, w), ph); x.fillRect(r1[0] - w / 2, r1[1] - ph, Math.max(1, w), ph);
          x.fillStyle = s.col(Math.min(1, 1.5 / d), 0.8); x.beginPath(); x.arc(l1[0], l1[1] - ph, w * 1.4 + 0.5, 0, 6.283); x.arc(r1[0], r1[1] - ph, w * 1.4 + 0.5, 0, 6.283); x.fill();
        }
        for (i = 0; i < cars.length; i++) {
          var c = cars[i]; c.z += dt * 0.12; if (c.z > 1) c.z -= 1;
          var dd = 7.5 - c.z * 6.3, q = P(c.lane, dd), cw = s.w * 0.12 / dd;
          x.fillStyle = s.col(0.8, 0.2); x.fillRect(q[0] - cw / 2, q[1] - cw * 0.55, cw, cw * 0.45);
          var gl = x.createRadialGradient(q[0], q[1] - cw * 0.3, 0, q[0], q[1] - cw * 0.3, cw); gl.addColorStop(0, s.col(0.5, 0.6)); gl.addColorStop(1, s.col(0));
          x.fillStyle = gl; x.fillRect(q[0] - cw, q[1] - cw * 1.3, cw * 2, cw * 2);
        }
      }
    };
  });
}

function cityDrive(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, off = 0, B = [];
    for (var l = 0; l < 2; l++) { var arr = []; for (var i = 0; i < 40; i++) arr.push({ w: 40 + Math.random() * 60, h: 60 + Math.random() * (l ? 120 : 200), win: Math.random() }); B.push(arr); }
    function wheel(cx, cy, r, a) {
      x.fillStyle = s.col(1, 0.2); x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.fill();
      x.fillStyle = s.bg === 'transparent' ? '#000' : s.bg; x.beginPath(); x.arc(cx, cy, r * 0.55, 0, 6.283); x.fill();
      x.strokeStyle = s.col(0.9, 0.3); x.lineWidth = Math.max(1, r * 0.1); x.beginPath();
      for (var k = 0; k < 5; k++) { var an = a + k * 1.2566; x.moveTo(cx, cy); x.lineTo(cx + Math.cos(an) * r * 0.5, cy + Math.sin(an) * r * 0.5); } x.stroke();
    }
    return {
      frame: function (t, dt) {
        var S = Math.min(s.w / 900, s.h / 500), sp = (s.mx > -1e3 ? 0.5 + s.mx / s.w * 2 : 1) * 300 * S;
        off += sp * dt; s.clear();
        var gy = s.h * 0.72;
        for (var l = 0; l < 2; l++) {
          var f = l ? 0.5 : 0.2, bx = -((off * f) % 3000), arr = B[l]; x.fillStyle = s.col(l ? 0.18 : 0.08);
          for (var i = 0; bx < s.w; i = (i + 1) % arr.length) {
            var b = arr[i], bw = b.w * S, bh = b.h * S * (l ? 1 : 1.3);
            x.fillRect(bx, gy - bh, bw - 4 * S, bh);
            if (l) { x.fillStyle = s.col(0.35, 0.5); for (var wy = gy - bh + 8 * S; wy < gy - 10 * S; wy += 14 * S) for (var wx = bx + 6 * S; wx < bx + bw - 12 * S; wx += 12 * S) if (((wx + wy) * 7 + i) % 5 > 2) x.fillRect(wx, wy, 5 * S, 6 * S); x.fillStyle = s.col(0.18); }
            bx += bw;
          }
        }
        x.fillStyle = s.col(0.1); x.fillRect(0, gy, s.w, s.h - gy);
        x.fillStyle = s.col(0.5); for (var dx = -(off % (80 * S)); dx < s.w; dx += 80 * S) x.fillRect(dx, gy + 30 * S, 40 * S, 3 * S);
        var cx = s.w * 0.45, bob = Math.sin(t * 18) * 1.2 * S, cy = gy + 12 * S + bob, r = 18 * S;
        var beam = x.createLinearGradient(cx + 110 * S, 0, cx + 360 * S, 0); beam.addColorStop(0, s.col(0.35, 0.7)); beam.addColorStop(1, s.col(0));
        x.fillStyle = beam; x.beginPath(); x.moveTo(cx + 108 * S, cy - 30 * S); x.lineTo(cx + 380 * S, cy - 60 * S); x.lineTo(cx + 380 * S, cy + 10 * S); x.closePath(); x.fill();
        x.fillStyle = s.col(0.95, 0.15); x.beginPath();
        x.moveTo(cx - 110 * S, cy - 8 * S); x.lineTo(cx - 110 * S, cy - 34 * S); x.quadraticCurveTo(cx - 100 * S, cy - 42 * S, cx - 60 * S, cy - 44 * S);
        x.lineTo(cx - 35 * S, cy - 70 * S); x.lineTo(cx + 40 * S, cy - 70 * S); x.lineTo(cx + 70 * S, cy - 44 * S); x.quadraticCurveTo(cx + 108 * S, cy - 40 * S, cx + 112 * S, cy - 24 * S); x.lineTo(cx + 112 * S, cy - 8 * S); x.closePath(); x.fill();
        x.fillStyle = s.bg === 'transparent' ? 'rgba(0,0,0,.5)' : s.bg; x.globalAlpha = 0.75;
        x.beginPath(); x.moveTo(cx - 28 * S, cy - 64 * S); x.lineTo(cx, cy - 64 * S); x.lineTo(cx, cy - 46 * S); x.lineTo(cx - 44 * S, cy - 46 * S); x.closePath(); x.fill();
        x.beginPath(); x.moveTo(cx + 8 * S, cy - 64 * S); x.lineTo(cx + 36 * S, cy - 64 * S); x.lineTo(cx + 58 * S, cy - 46 * S); x.lineTo(cx + 8 * S, cy - 46 * S); x.closePath(); x.fill(); x.globalAlpha = 1;
        x.fillStyle = s.col(1, 0.9); x.fillRect(cx + 104 * S, cy - 32 * S, 8 * S, 6 * S);
        wheel(cx - 62 * S, cy - 6 * S, r, off / r); wheel(cx + 66 * S, cy - 6 * S, r, off / r);
      }
    };
  });
}

function trainRide(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, off = 0, puffs = [], hop = 0, hv = 0;
    return {
      frame: function (t, dt) {
        var S = Math.min(s.w / 900, s.h / 500), sp = 260 * S * (s.mx > -1e3 ? 0.4 + s.mx / s.w * 1.8 : 1);
        off += sp * dt; s.clear();
        var gy = s.h * 0.7;
        for (var k = 0; k < 2; k++) { x.fillStyle = s.col(0.06 + k * 0.07); x.beginPath(); x.moveTo(0, gy);
          for (var px = 0; px <= s.w + 20; px += 20) x.lineTo(px, gy - (60 + k * 40) * S * (0.6 + 0.4 * Math.sin((px + off * (0.1 + k * 0.2)) * 0.005 + k * 3))); x.lineTo(s.w, gy); x.closePath(); x.fill(); }
        x.strokeStyle = s.col(0.3); x.lineWidth = 1;
        for (var pole = -(off % (220 * S)); pole < s.w; pole += 220 * S) { x.beginPath(); x.moveTo(pole, gy); x.lineTo(pole, gy - 150 * S); x.stroke(); }
        x.beginPath(); for (pole = -(off % (220 * S)) - 220 * S; pole < s.w; pole += 220 * S) { x.moveTo(pole, gy - 145 * S); x.quadraticCurveTo(pole + 110 * S, gy - 128 * S, pole + 220 * S, gy - 145 * S); } x.stroke();
        x.fillStyle = s.col(0.25); for (var sl = -(off % (24 * S)); sl < s.w; sl += 24 * S) x.fillRect(sl, gy + 4 * S, 12 * S, 4 * S);
        x.fillStyle = s.col(0.6); x.fillRect(0, gy, s.w, 2.5 * S);
        while (s.clicks.length) { s.clicks.shift(); if (hop === 0) { hv = -420 * S; for (var pb = 0; pb < 8; pb++) puffs.push({ x: s.w * 0.12 + 3 * 150 * S + 119 * S + (Math.random() - 0.5) * 30 * S, y: gy - 100 * S, r: 10 * S, l: 1 }); } }
        hv += 1400 * S * dt; hop = Math.min(0, hop + hv * dt); if (hop === 0) hv = 0;
        var tx = s.w * 0.12, ty = gy - 4 * S + hop, bounce = Math.sin(t * 22) * 0.8 * S, cars = 3;
        x.fillStyle = s.col(0.9, 0.15);
        for (var c = 0; c < cars; c++) {
          var cx = tx + c * 150 * S;
          x.beginPath(); x.roundRect ? x.roundRect(cx, ty - 72 * S + bounce, 140 * S, 58 * S, 8 * S) : x.rect(cx, ty - 72 * S + bounce, 140 * S, 58 * S); x.fill();
          x.fillStyle = s.col(0.9, 0.85); for (var w = 0; w < 4; w++) x.fillRect(cx + 12 * S + w * 32 * S, ty - 62 * S + bounce, 20 * S, 18 * S);
          x.fillStyle = s.col(0.9, 0.15);
        }
        var lx = tx + cars * 150 * S;
        x.beginPath(); x.moveTo(lx, ty - 14 * S + bounce); x.lineTo(lx, ty - 92 * S + bounce); x.lineTo(lx + 60 * S, ty - 92 * S + bounce); x.lineTo(lx + 60 * S, ty - 62 * S + bounce); x.lineTo(lx + 150 * S, ty - 62 * S + bounce); x.quadraticCurveTo(lx + 180 * S, ty - 50 * S, lx + 176 * S, ty - 14 * S + bounce); x.closePath(); x.fill();
        x.fillRect(lx + 110 * S, ty - 92 * S + bounce, 18 * S, 30 * S);
        x.fillStyle = s.col(0.9, 0.85); x.fillRect(lx + 12 * S, ty - 84 * S + bounce, 36 * S, 22 * S);
        if (Math.random() < dt * 9) puffs.push({ x: lx + 119 * S, y: ty - 96 * S, r: 8 * S, l: 1 });
        for (var i = puffs.length - 1; i >= 0; i--) { var p = puffs[i]; p.l -= dt * 0.5; if (p.l <= 0) { puffs.splice(i, 1); continue; } p.x -= sp * dt * 0.9; p.y -= 30 * S * dt; p.r += 18 * S * dt; x.fillStyle = s.col(p.l * 0.35, 0.6); x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill(); }
        for (var wl = 0; wl < cars * 2 + 3; wl++) {
          var wx2 = wl < cars * 2 ? tx + Math.floor(wl / 2) * 150 * S + (wl % 2 ? 112 : 28) * S : lx + (30 + (wl - cars * 2) * 55) * S, rr = (wl >= cars * 2 ? 15 : 11) * S, wy2 = ty - rr + 3 * S;
          x.fillStyle = s.col(1, 0.3); x.beginPath(); x.arc(wx2, wy2, rr, 0, 6.283); x.fill();
          x.strokeStyle = s.bg === 'transparent' ? '#000' : s.bg; x.lineWidth = 2 * S; var an = off / rr; x.beginPath(); x.moveTo(wx2 - Math.cos(an) * rr * 0.7, wy2 - Math.sin(an) * rr * 0.7); x.lineTo(wx2 + Math.cos(an) * rr * 0.7, wy2 + Math.sin(an) * rr * 0.7); x.stroke();
        }
        x.strokeStyle = s.col(0.8, 0.5); x.lineWidth = 3 * S; var ra = off / (15 * S);
        x.beginPath(); x.moveTo(lx + 30 * S + Math.cos(ra) * 8 * S, ty - 12 * S + Math.sin(ra) * 8 * S); x.lineTo(lx + 140 * S + Math.cos(ra) * 8 * S, ty - 12 * S + Math.sin(ra) * 8 * S); x.stroke();
      }
    };
  });
}

function motorbike(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, off = 0, lines = [], puffs = [];
    for (var i = 0; i < 30; i++) lines.push({ y: Math.random(), x: Math.random(), l: 0.05 + Math.random() * 0.15 });
    return {
      frame: function (t, dt) {
        var S = Math.min(s.w / 900, s.h / 500) * 1.1, sp = (s.mx > -1e3 ? 0.5 + s.mx / s.w * 2 : 1.2), gy = s.h * 0.76, r = 40 * S;
        off += 400 * S * sp * dt; s.clear();
        x.lineCap = 'round';
        for (i = 0; i < lines.length; i++) { var L = lines[i]; L.x -= dt * sp * 1.4; if (L.x + L.l < 0) { L.x = 1; L.y = Math.random(); } x.strokeStyle = s.col(0.25); x.lineWidth = 1.5; x.beginPath(); x.moveTo(L.x * s.w, L.y * gy); x.lineTo((L.x + L.l) * s.w, L.y * gy); x.stroke(); }
        x.fillStyle = s.col(0.1); x.fillRect(0, gy, s.w, s.h - gy);
        x.fillStyle = s.col(0.5); for (var dx = -(off % (90 * S)); dx < s.w; dx += 90 * S) x.fillRect(dx, gy + 20 * S, 45 * S, 3 * S);
        var lean = Math.sin(t * 2) * 0.03, cx = s.w * 0.47, wheelie = s.over && s.my < s.h * 0.35 ? 0.18 : 0;
        x.save(); x.translate(cx - 70 * S, gy - r); x.rotate(-wheelie + lean); x.translate(-(cx - 70 * S), -(gy - r));
        var rw = [cx - 70 * S, gy - r], fw = [cx + 80 * S, gy - r], rot = off / r;
        [rw, fw].forEach(function (w) { x.fillStyle = s.col(1, 0.2); x.beginPath(); x.arc(w[0], w[1], r, 0, 6.283); x.fill(); x.fillStyle = s.bg === 'transparent' ? '#000' : s.bg; x.beginPath(); x.arc(w[0], w[1], r * 0.62, 0, 6.283); x.fill(); x.strokeStyle = s.col(0.6); x.lineWidth = 2 * S; x.beginPath(); for (var k = 0; k < 6; k++) { var an = rot + k * 1.047; x.moveTo(w[0], w[1]); x.lineTo(w[0] + Math.cos(an) * r * 0.6, w[1] + Math.sin(an) * r * 0.6); } x.stroke(); });
        x.fillStyle = s.col(0.95, 0.15); x.beginPath();
        x.moveTo(rw[0], rw[1]); x.lineTo(cx - 40 * S, gy - r - 50 * S); x.lineTo(cx + 30 * S, gy - r - 58 * S); x.lineTo(cx + 60 * S, gy - r - 40 * S); x.lineTo(fw[0], fw[1]); x.lineTo(cx + 10 * S, gy - r - 8 * S); x.closePath(); x.fill();
        x.strokeStyle = s.col(0.95, 0.15); x.lineWidth = 5 * S; x.beginPath(); x.moveTo(fw[0], fw[1]); x.lineTo(cx + 62 * S, gy - r - 72 * S); x.lineTo(cx + 48 * S, gy - r - 80 * S); x.stroke();
        x.fillStyle = s.col(1, 0.9); x.beginPath(); x.arc(cx + 76 * S, gy - r - 52 * S, 6 * S, 0, 6.283); x.fill();
        x.fillStyle = s.col(1, 0.4); var hip = [cx - 20 * S, gy - r - 62 * S];
        x.strokeStyle = s.col(1, 0.4); x.lineWidth = 12 * S; x.lineJoin = 'round';
        x.beginPath(); x.moveTo(hip[0], hip[1]); x.lineTo(cx + 18 * S, gy - r - 40 * S); x.lineTo(cx + 6 * S, gy - r - 12 * S); x.stroke();
        x.beginPath(); x.moveTo(hip[0], hip[1]); x.lineTo(cx + 20 * S, gy - r - 108 * S); x.stroke();
        x.lineWidth = 8 * S; x.beginPath(); x.moveTo(cx + 20 * S, gy - r - 104 * S); x.lineTo(cx + 44 * S, gy - r - 86 * S); x.lineTo(cx + 50 * S, gy - r - 78 * S); x.stroke();
        x.beginPath(); x.arc(cx + 32 * S, gy - r - 124 * S, 17 * S, 0, 6.283); x.fill();
        x.fillStyle = s.col(0.9, 0.85); x.beginPath(); x.ellipse(cx + 42 * S, gy - r - 124 * S, 8 * S, 6 * S, 0, 0, 6.283); x.fill();
        x.restore();
        if (Math.random() < dt * 20) puffs.push({ x: cx - 90 * S, y: gy - r - 10 * S, r: 4 * S, l: 1 });
        for (i = puffs.length - 1; i >= 0; i--) { var p = puffs[i]; p.l -= dt * 1.2; if (p.l <= 0) { puffs.splice(i, 1); continue; } p.x -= 250 * S * sp * dt; p.r += 25 * S * dt; x.fillStyle = s.col(p.l * 0.25, 0.5); x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill(); }
      }
    };
  });
}

function bicycle(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, off = 0;
    function ik(hx, hy, fx, fy, a, b, dir) {
      var dx = fx - hx, dy = fy - hy, d = Math.min(a + b - 0.01, Math.sqrt(dx * dx + dy * dy)), base = Math.atan2(dy, dx);
      var ang = Math.acos((a * a + d * d - b * b) / (2 * a * d)) * dir; return [hx + Math.cos(base + ang) * a, hy + Math.sin(base + ang) * a];
    }
    function wheel(cx, cy, r, rot) {
      x.strokeStyle = s.col(1, 0.2); x.lineWidth = Math.max(2, r * 0.09); x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.stroke();
      x.strokeStyle = s.col(0.35); x.lineWidth = 1; x.beginPath();
      for (var k = 0; k < 12; k++) { var an = rot + k * 0.5236; x.moveTo(cx, cy); x.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); } x.stroke();
    }
    return {
      frame: function (t, dt) {
        var S = Math.min(s.w / 900, s.h / 500) * 1.1, sp = (s.mx > -1e3 ? 0.4 + s.mx / s.w * 1.8 : 1), gy = s.h * 0.76, r = 52 * S;
        off += 200 * S * sp * dt; s.clear();
        for (var k = 0; k < 2; k++) { x.fillStyle = s.col(0.05 + k * 0.06); x.beginPath(); x.moveTo(0, gy);
          for (var px = 0; px <= s.w + 20; px += 20) x.lineTo(px, gy - (50 + k * 50) * S * (0.5 + 0.5 * Math.sin((px + off * (0.15 + k * 0.25)) * 0.004 + k))); x.lineTo(s.w, gy); x.closePath(); x.fill(); }
        x.strokeStyle = s.col(0.5); x.lineWidth = 2; x.beginPath(); x.moveTo(0, gy); x.lineTo(s.w, gy); x.stroke();
        var cx = s.w * 0.47, rw = [cx - 85 * S, gy - r], fw = [cx + 85 * S, gy - r], rot = off / r, bb = [cx - 10 * S, gy - r + 4 * S];
        wheel(rw[0], rw[1], r, rot); wheel(fw[0], fw[1], r, rot);
        var seat = [cx - 30 * S, gy - r - 62 * S], bar = [cx + 62 * S, gy - r - 70 * S];
        x.strokeStyle = s.col(1, 0.2); x.lineWidth = 4 * S; x.lineJoin = 'round'; x.lineCap = 'round'; x.beginPath();
        x.moveTo(rw[0], rw[1]); x.lineTo(bb[0], bb[1]); x.lineTo(seat[0], seat[1] + 8 * S); x.lineTo(rw[0], rw[1]);
        x.moveTo(bb[0], bb[1]); x.lineTo(bar[0] - 8 * S, bar[1] + 12 * S); x.lineTo(seat[0], seat[1] + 8 * S);
        x.moveTo(fw[0], fw[1]); x.lineTo(bar[0], bar[1]); x.lineTo(bar[0] - 14 * S, bar[1] - 4 * S); x.stroke();
        x.lineWidth = 6 * S; x.beginPath(); x.moveTo(seat[0] - 12 * S, seat[1]); x.lineTo(seat[0] + 10 * S, seat[1]); x.stroke();
        var crank = 22 * S, ca = off / (r * 0.55), hip = [seat[0] + 2 * S, seat[1] - 6 * S], sh = [hip[0] + 55 * S, hip[1] - 52 * S];
        for (var side = 0; side < 2; side++) {
          var a = ca + side * Math.PI, pd = [bb[0] + Math.cos(a) * crank, bb[1] + Math.sin(a) * crank];
          x.strokeStyle = side ? s.col(1, 0.4) : s.col(0.45); x.lineWidth = 8 * S;
          var kn = ik(hip[0], hip[1], pd[0], pd[1], 52 * S, 50 * S, -1);
          x.beginPath(); x.moveTo(hip[0], hip[1]); x.lineTo(kn[0], kn[1]); x.lineTo(pd[0], pd[1]); x.stroke();
          x.strokeStyle = s.col(0.8); x.lineWidth = 3 * S; x.beginPath(); x.moveTo(bb[0], bb[1]); x.lineTo(pd[0], pd[1]); x.stroke();
        }
        x.strokeStyle = s.col(1, 0.4); x.lineWidth = 11 * S; x.beginPath(); x.moveTo(hip[0], hip[1]); x.lineTo(sh[0], sh[1]); x.stroke();
        x.lineWidth = 7 * S; var el2 = ik(sh[0], sh[1], bar[0] - 12 * S, bar[1] - 4 * S, 30 * S, 30 * S, 1);
        x.beginPath(); x.moveTo(sh[0], sh[1]); x.lineTo(el2[0], el2[1]); x.lineTo(bar[0] - 12 * S, bar[1] - 4 * S); x.stroke();
        x.fillStyle = s.col(1, 0.4); x.beginPath(); x.arc(sh[0] + 14 * S, sh[1] - 18 * S, 14 * S, 0, 6.283); x.fill();
        x.fillStyle = s.col(0.9, 0.15); x.beginPath(); x.ellipse(sh[0] + 12 * S, sh[1] - 26 * S, 17 * S, 9 * S, -0.2, Math.PI, 0); x.fill();
      }
    };
  });
}

function flightPath(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, D = [], pins = [], route = null, u = 0;
    function land(px, py) { var v = Math.sin(px * 7.1) * Math.cos(py * 5.3) + Math.sin(px * 2.3 + py * 3.1) * 0.8 + Math.cos(px * 13 - py * 2) * 0.3; return v > 0.05; }
    function build() {
      D = []; pins = []; var g = Math.max(9, 14 / Math.sqrt(s.density));
      for (var py = g; py < s.h - g / 2; py += g) for (var px = g; px < s.w - g / 2; px += g) if (land(px / s.w, py / s.h)) D.push(px, py);
      for (var i = 0; i < 7; i++) { var k = Math.floor(Math.random() * D.length / 2) * 2; pins.push([D[k], D[k + 1]]); }
    }
    function newRoute() { var a = Math.floor(Math.random() * pins.length), b = (a + 1 + Math.floor(Math.random() * (pins.length - 1))) % pins.length; route = [pins[a], pins[b]]; u = 0; }
    function at(q) { var a = route[0], b = route[1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.35; return [(1 - q) * (1 - q) * a[0] + 2 * q * (1 - q) * mx + q * q * b[0], (1 - q) * (1 - q) * a[1] + 2 * q * (1 - q) * my + q * q * b[1]]; }
    return {
      resize: function () { build(); newRoute(); },
      frame: function (t, dt) {
        s.clear();
        x.fillStyle = s.col(0.32); for (var i = 0; i < D.length; i += 2) x.fillRect(D[i] - 1.3, D[i + 1] - 1.3, 2.6, 2.6);
        u += dt * 0.22; if (u > 1.25) newRoute();
        var q = Math.min(1, u);
        x.strokeStyle = s.col(0.35); x.setLineDash([3, 6]); x.lineWidth = 1.5; x.beginPath();
        for (var k = 0; k <= 60; k++) { var p = at(k / 60); k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.stroke(); x.setLineDash([]);
        x.strokeStyle = s.col(0.9, 0.3); x.lineWidth = 2.5; x.beginPath();
        for (k = 0; k <= 60 * q; k++) { p = at(k / 60); k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.stroke();
        for (i = 0; i < pins.length; i++) {
          var pn = pins[i], act = pn === route[0] || pn === route[1], pr = 5 + (act ? 3 * (0.5 + 0.5 * Math.sin(t * 5)) : 0);
          if (act) { x.fillStyle = s.col(0.15); x.beginPath(); x.arc(pn[0], pn[1], pr * 3, 0, 6.283); x.fill(); }
          x.fillStyle = act ? s.col(1, 0.4) : s.col(0.6); x.beginPath(); x.arc(pn[0], pn[1], act ? 5 : 3.5, 0, 6.283); x.fill();
        }
        var pp = at(q), pq = at(Math.min(1, q + 0.01)), an = Math.atan2(pq[1] - pp[1], pq[0] - pp[0]), z = Math.min(s.w, s.h) * 0.035 * (1 + Math.sin(q * Math.PI) * 0.5);
        x.save(); x.translate(pp[0], pp[1]); x.rotate(an); x.fillStyle = s.col(1, 0.85);
        x.beginPath(); x.moveTo(z, 0); x.lineTo(z * 0.6, -z * 0.12); x.lineTo(-z * 0.1, -z * 0.12); x.lineTo(-z * 0.45, -z * 0.8); x.lineTo(-z * 0.65, -z * 0.8); x.lineTo(-z * 0.4, -z * 0.12); x.lineTo(-z * 0.8, -z * 0.12); x.lineTo(-z, -z * 0.4); x.lineTo(-z * 1.1, -z * 0.4); x.lineTo(-z * 0.95, 0);
        x.lineTo(-z * 1.1, z * 0.4); x.lineTo(-z, z * 0.4); x.lineTo(-z * 0.8, z * 0.12); x.lineTo(-z * 0.4, z * 0.12); x.lineTo(-z * 0.65, z * 0.8); x.lineTo(-z * 0.45, z * 0.8); x.lineTo(-z * 0.1, z * 0.12); x.lineTo(z * 0.6, z * 0.12); x.closePath(); x.fill(); x.restore();
      }
    };
  });
}

function hotAirBalloons(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, B = [], C = [];
    function mk(b, start) { b = b || {}; b.z = 0.35 + Math.random() * 0.65; b.x = Math.random() * s.w; b.y = start ? Math.random() * s.h : s.h + 120; b.p = Math.random() * 6.283; b.c = Math.random(); return b; }
    return {
      resize: function () { B = []; C = []; for (var i = 0; i < Math.round(7 * s.density) + 2; i++) B.push(mk(null, true)); B.sort(function (a, b) { return a.z - b.z; }); for (i = 0; i < 6; i++) C.push({ x: Math.random() * s.w, y: Math.random() * s.h * 0.8, w: 60 + Math.random() * 90 }); },
      frame: function (t, dt) {
        s.clear();
        x.fillStyle = s.col(0.08);
        for (var i = 0; i < C.length; i++) { var c = C[i]; c.x += 8 * dt; if (c.x > s.w + c.w) c.x = -c.w; x.beginPath(); x.ellipse(c.x, c.y, c.w, c.w * 0.25, 0, 0, 6.283); x.ellipse(c.x + c.w * 0.4, c.y - c.w * 0.12, c.w * 0.5, c.w * 0.22, 0, 0, 6.283); x.fill(); }
        for (i = 0; i < B.length; i++) {
          var b = B[i], R = 46 * b.z * Math.min(s.w, s.h) / 500; b.y -= (14 + 18 * b.z) * dt; if (b.y < -R * 3) mk(b, false);
          var bx = b.x + Math.sin(t * 0.5 + b.p) * 20 * b.z, by = b.y;
          if (s.mx > -1e3 && Math.abs(s.mx - bx) < R * 2 && Math.abs(s.my - by) < R * 2) b.x += (bx > s.mx ? 1 : -1) * 30 * dt;
          x.globalAlpha = 0.45 + b.z * 0.55;
          x.save(); x.beginPath(); x.arc(bx, by - R * 0.15, R, Math.PI * 0.85, Math.PI * 0.15); x.bezierCurveTo(bx + R * 0.85, by + R * 0.55, bx + R * 0.35, by + R * 0.85, bx + R * 0.22, by + R * 1.08);
          x.lineTo(bx - R * 0.22, by + R * 1.08); x.bezierCurveTo(bx - R * 0.35, by + R * 0.85, bx - R * 0.85, by + R * 0.55, bx + Math.cos(Math.PI * 0.85) * R, by - R * 0.15 + Math.sin(Math.PI * 0.85) * R); x.closePath(); x.clip();
          for (var g = 0; g < 4; g++) { x.fillStyle = g % 2 ? s.col(1, 0.55) : s.hsl((b.c - 0.5) * 40, 1, 4); x.beginPath(); x.ellipse(bx, by, R * (1 - g * 0.27), R * 1.6, 0, 0, 6.283); x.fill(); }
          var sh = x.createLinearGradient(bx - R, 0, bx + R, 0); sh.addColorStop(0, 'rgba(255,255,255,.18)'); sh.addColorStop(0.6, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.3)'); x.fillStyle = sh; x.fillRect(bx - R, by - R * 1.2, R * 2, R * 2.4);
          x.restore();
          x.strokeStyle = s.col(0.6); x.lineWidth = 1; x.beginPath(); x.moveTo(bx - R * 0.22, by + R * 1.08); x.lineTo(bx - R * 0.16, by + R * 1.5); x.moveTo(bx + R * 0.22, by + R * 1.08); x.lineTo(bx + R * 0.16, by + R * 1.5); x.stroke();
          x.fillStyle = s.col(0.9, 0.2); x.fillRect(bx - R * 0.17, by + R * 1.5, R * 0.34, R * 0.24);
          x.globalAlpha = 1;
        }
      }
    };
  });
}

function sailboat(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, storm = 0;
    function wave(px, t, k) { return Math.sin(px * 0.008 + t * (1 + k * 0.3) + k) * (12 + k * 6) * (1 + storm) + Math.sin(px * 0.021 - t * 1.4 + k * 2) * 5 * (1 + storm); }
    return {
      frame: function (t) {
        s.clear(); storm += ((s.over ? 1 - s.my / s.h : 0.2) * 1.6 - storm) * 0.03;
        var sun = x.createRadialGradient(s.w * 0.72, s.h * 0.3, 0, s.w * 0.72, s.h * 0.3, s.h * 0.2); sun.addColorStop(0, s.col(0.8, 0.7)); sun.addColorStop(0.4, s.col(0.3)); sun.addColorStop(1, s.col(0));
        x.fillStyle = sun; x.fillRect(0, 0, s.w, s.h);
        var base = s.h * 0.6, bx = s.w * 0.42;
        for (var k = 2; k >= 0; k--) {
          if (k === 1) {
            var y0 = base + 10 + wave(bx - 40, t, 1), y1 = base + 10 + wave(bx + 40, t, 1), by = (y0 + y1) / 2, ang = Math.atan2(y1 - y0, 80), S = Math.min(s.w, s.h) / 500;
            x.save(); x.translate(bx, by); x.rotate(ang);
            x.fillStyle = s.col(1, 0.25); x.beginPath(); x.moveTo(-60 * S, -10 * S); x.lineTo(60 * S, -10 * S); x.lineTo(42 * S, 10 * S); x.lineTo(-44 * S, 10 * S); x.closePath(); x.fill();
            x.strokeStyle = s.col(1, 0.25); x.lineWidth = 3 * S; x.beginPath(); x.moveTo(0, -10 * S); x.lineTo(0, -120 * S); x.stroke();
            var bil = Math.sin(t * 1.3) * 6 * S;
            x.fillStyle = s.col(0.95, 0.75); x.beginPath(); x.moveTo(4 * S, -116 * S); x.quadraticCurveTo(50 * S + bil, -60 * S, 52 * S, -18 * S); x.lineTo(4 * S, -18 * S); x.closePath(); x.fill();
            x.fillStyle = s.col(0.8, 0.5); x.beginPath(); x.moveTo(-4 * S, -104 * S); x.quadraticCurveTo(-36 * S + bil * 0.6, -60 * S, -40 * S, -22 * S); x.lineTo(-4 * S, -22 * S); x.closePath(); x.fill();
            x.restore();
          }
          x.fillStyle = s.col(0.1 + (2 - k) * 0.11, k * 0.1); x.beginPath(); x.moveTo(0, s.h);
          for (var px = 0; px <= s.w + 10; px += 10) x.lineTo(px, base + k * 24 + wave(px, t, k)); x.lineTo(s.w, s.h); x.closePath(); x.fill();
        }
      }
    };
  });
}

function paperPlanes(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, P = [];
    function mk(p) { p = p || {}; p.x = -40; p.y = s.h * (0.15 + Math.random() * 0.7); p.a = (Math.random() - 0.5) * 0.4; p.v = 90 + Math.random() * 90; p.z = 0.6 + Math.random() * 0.7; p.ph = Math.random() * 6.283; p.loop = 0; p.trail = []; return p; }
    return {
      resize: function () { P = []; for (var i = 0; i < Math.round(5 * s.density) + 1; i++) { var p = mk(); p.x = Math.random() * s.w; P.push(p); } },
      frame: function (t, dt) {
        s.clear();
        for (var i = 0; i < P.length; i++) {
          var p = P[i];
          if (!p.loop && Math.random() < dt * 0.15) p.loop = 6.283;
          var turn = Math.sin(t * 0.8 + p.ph) * 0.4;
          if (p.loop > 0) { var st = dt * 3.2; p.a -= st; p.loop -= st; if (p.loop < 0) p.loop = 0; }
          else { p.a += (turn * 0.3 - Math.atan2(Math.sin(p.a), Math.cos(p.a)) * 0.6) * dt; }
          if (s.mx > -1e3) { var dx = s.mx - p.x, dy = s.my - p.y; if (dx * dx + dy * dy < 40000) p.a += Math.sign(Math.sin(Math.atan2(dy, dx) - p.a)) * dt * 1.5; }
          p.x += Math.cos(p.a) * p.v * dt; p.y += Math.sin(p.a) * p.v * dt;
          p.trail.push(p.x, p.y); if (p.trail.length > 120) p.trail.splice(0, 2);
          if (p.x > s.w + 60 || p.y < -80 || p.y > s.h + 80) mk(p);
          x.strokeStyle = s.col(0.3); x.setLineDash([4, 7]); x.lineWidth = 1.2; x.beginPath();
          for (var k = 0; k < p.trail.length; k += 2) k ? x.lineTo(p.trail[k], p.trail[k + 1]) : x.moveTo(p.trail[k], p.trail[k + 1]); x.stroke(); x.setLineDash([]);
          var z = 18 * p.z * Math.min(s.w, s.h) / 500;
          x.save(); x.translate(p.x, p.y); x.rotate(p.a);
          x.fillStyle = s.col(1, 0.75); x.beginPath(); x.moveTo(z, 0); x.lineTo(-z, -z * 0.7); x.lineTo(-z * 0.55, 0); x.closePath(); x.fill();
          x.fillStyle = s.col(0.75, 0.35); x.beginPath(); x.moveTo(z, 0); x.lineTo(-z, z * 0.45); x.lineTo(-z * 0.55, 0); x.closePath(); x.fill();
          x.restore();
        }
      }
    };
  });
}

function cherryBlossom(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, segs = [], flowers = [], P = [], wind = 0, roots = [], cmx = -1e4, cmy = -1e4, cv = 0, T = 0;
    function grow(x0, y0, a, len, w, d, r) {
      if (d > 7 || len < 6) { flowers.push([x0, y0, 0.6 + Math.random() * 0.6, Math.random() * 6.283, r]); return; }
      var x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; segs.push([x0, y0, x1, y1, w, r]);
      if (d > 3 && Math.random() < 0.6) flowers.push([x1, y1, 0.5 + Math.random() * 0.7, Math.random() * 6.283, r]);
      grow(x1, y1, a + 0.25 + Math.random() * 0.35, len * (0.7 + Math.random() * 0.15), w * 0.7, d + 1, r);
      if (Math.random() < 0.85) grow(x1, y1, a - 0.3 - Math.random() * 0.45, len * (0.62 + Math.random() * 0.15), w * 0.62, d + 1, r);
    }
    // One smooth displacement field bends every branch point and flower, so branches stay joined.
    function bend(px, py, r) {
      var S = Math.min(s.w, s.h), rt = roots[r], w = Math.min(1, Math.hypot(px - rt[0], py - rt[1]) / (S * 0.75)); w = w * w;
      var sway = (Math.sin(T * 0.9 + px * 0.004) * 0.6 + Math.sin(T * 1.7 + py * 0.006) * 0.4) * 10 * w * (S / 500);
      var dx = px - cmx, dy = py - cmy, d = Math.sqrt(dx * dx + dy * dy) || 1, R = S * 0.32, k = Math.exp(-d * d / (2 * R * R)) * S * 0.07 * w * cv;
      return [px + dx / d * k + sway * 0.5, py + dy / d * k + sway];
    }
    function petal(sz) { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(sz * 0.6, -sz * 0.35, sz * 0.9, sz * 0.05, sz, -sz * 0.08); x.lineTo(sz * 0.85, sz * 0.12); x.bezierCurveTo(sz * 0.8, sz * 0.4, sz * 0.4, sz * 0.4, 0, 0); x.fill(); }
    function flower(cx, cy, sz, r) {
      x.save(); x.translate(cx, cy); x.rotate(r);
      for (var k = 0; k < 5; k++) { x.rotate(1.2566); x.fillStyle = s.col(0.9, 0.55 - k * 0.04); petal(sz); }
      x.fillStyle = s.hsl(20, 1, -18); x.beginPath(); x.arc(0, 0, sz * 0.16, 0, 6.283); x.fill(); x.restore();
    }
    function mk(p, top) { p = p || {}; p.x = top ? Math.random() * s.w * 0.8 : Math.random() * s.w; p.y = top ? -20 - Math.random() * 60 : Math.random() * s.h; p.z = 0.5 + Math.random() * 0.8; p.r = Math.random() * 6.283; p.vr = (Math.random() - 0.5) * 3; p.ph = Math.random() * 6.283; return p; }
    return {
      resize: function () {
        segs = []; flowers = []; P = []; var S = Math.min(s.w, s.h);
        roots = [[-S * 0.05, S * 0.18], [s.w + S * 0.05, s.h * 0.05]];
        grow(roots[0][0], roots[0][1], 0.12, S * 0.3, S * 0.045, 0, 0);
        grow(roots[1][0], roots[1][1], Math.PI - 0.35, S * 0.22, S * 0.032, 1, 1);
        for (var i = 0; i < Math.round(60 * s.density); i++) P.push(mk(null, false));
      },
      frame: function (t, dt) {
        s.clear(); wind += ((s.mx > -1e3 ? (s.mx / s.w - 0.3) * 120 : 25 + Math.sin(t * 0.4) * 20) - wind) * 0.03;
        T = t; var on = s.mx > -1e3;
        if (on) { if (cmx < -1e3) { cmx = s.mx; cmy = s.my; } cmx += (s.mx - cmx) * 0.12; cmy += (s.my - cmy) * 0.12; }
        cv += ((on ? 1 : 0) - cv) * (on ? 0.08 : 0.04);
        x.lineCap = 'round'; x.strokeStyle = s.light ? s.hsl(10, 0.9, -35, -40) : s.hsl(10, 0.9, -45, -40);
        for (var i = 0; i < segs.length; i++) { var g = segs[i], a = bend(g[0], g[1], g[5]), b = bend(g[2], g[3], g[5]); x.lineWidth = g[4]; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
        var S = Math.min(s.w, s.h) / 500;
        for (i = 0; i < flowers.length; i++) {
          var f = flowers[i], q = bend(f[0], f[1], f[4]); flower(q[0], q[1], 9 * f[2] * S, f[3] + Math.sin(t + i) * 0.05);
          if (cv > 0.3 && P.length < 160 && Math.hypot(q[0] - cmx, q[1] - cmy) < Math.min(s.w, s.h) * 0.18 && Math.random() < dt * 0.8) { var np = mk(null, true); np.x = q[0]; np.y = q[1]; P.push(np); }
        }
        for (i = 0; i < P.length; i++) {
          var p = P[i]; p.y += (28 + 20 * p.z) * dt; p.x += (wind + Math.sin(t * 1.3 + p.ph) * 25) * dt * p.z; p.r += p.vr * dt;
          if (p.y > s.h + 20 || p.x > s.w + 30 || p.x < -30) { if (P.length > Math.round(60 * s.density)) { P.splice(i, 1); i--; continue; } mk(p, true); }
          var fl = Math.cos(t * 2 + p.ph);
          x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, Math.max(0.2, Math.abs(fl)));
          x.fillStyle = s.col(0.55 + p.z * 0.35, fl > 0 ? 0.55 : 0.35); petal(8 * p.z * S); x.restore();
        }
      }
    };
  });
}

function fallingLeaves(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, F = [], wind = 0;
    function mk(f, top) { f = f || {}; f.x = Math.random() * s.w; f.y = top ? -30 - Math.random() * s.h * 0.5 : Math.random() * s.h; f.z = 0.5 + Math.random() * 0.8; f.r = Math.random() * 6.283; f.vr = (Math.random() - 0.5) * 2; f.p = Math.random() * 6.283; f.f = 1 + Math.random() * 2; f.c = Math.random(); return f; }
    function leaf(sz) {
      x.beginPath(); x.moveTo(0, -sz); x.bezierCurveTo(sz * 0.7, -sz * 0.6, sz * 0.7, sz * 0.5, 0, sz); x.bezierCurveTo(-sz * 0.7, sz * 0.5, -sz * 0.7, -sz * 0.6, 0, -sz); x.fill();
      x.beginPath(); x.moveTo(0, -sz * 0.9); x.lineTo(0, sz * 1.25); for (var k = -1; k <= 1; k += 2) for (var j = 0; j < 3; j++) { x.moveTo(0, -sz * 0.4 + j * sz * 0.4); x.lineTo(k * sz * 0.35, -sz * 0.6 + j * sz * 0.4); } x.stroke();
    }
    return {
      resize: function () { F = []; for (var i = 0; i < Math.round(45 * s.density); i++) F.push(mk(null, false)); },
      frame: function (t, dt) {
        s.clear(); wind += ((s.mx > -1e3 ? (s.mx / s.w - 0.5) * 160 : Math.sin(t * 0.3) * 30) - wind) * 0.03;
        for (var i = 0; i < F.length; i++) {
          var f = F[i]; f.y += (30 + 25 * f.z) * dt; f.x += (Math.sin(t * f.f * 0.5 + f.p) * 40 + wind) * dt * f.z; f.r += f.vr * dt;
          if (f.y > s.h + 30 || f.x < -60 || f.x > s.w + 60) { mk(f, true); if (wind > 20) f.x = -20; if (wind < -20) f.x = s.w + 20; }
          var sz = 9 + 9 * f.z, flip = Math.cos(t * f.f + f.p);
          x.save(); x.translate(f.x, f.y); x.rotate(f.r); x.scale(Math.max(0.15, Math.abs(flip)), 1);
          x.fillStyle = s.hsl((f.c - 0.5) * 60, 0.55 + f.z * 0.35, flip > 0 ? 0 : -12); x.strokeStyle = s.col(0.45, 0.6); x.lineWidth = 1;
          leaf(sz); x.restore();
        }
      }
    };
  });
}

function supernova(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, ph = 0, D = [], st = [];
    function boom() { ph = 0.0001; D = []; for (var i = 0; i < Math.round(700 * s.density); i++) { var a = Math.random() * 6.283, v = 0.25 + Math.pow(Math.random(), 0.5) * 0.75; D.push({ a: a, v: v, c: Math.random(), w: Math.random() * 6.283 }); } }
    return {
      resize: function () { st = []; for (var i = 0; i < 180; i++) st.push([Math.random() * s.w, Math.random() * s.h, Math.random()]); },
      frame: function (t, dt) {
        while (s.clicks.length) { s.clicks.shift(); boom(); }
        ph += dt / 9; if (ph >= 1) boom();
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, M = Math.min(s.w, s.h), p = ph;
        for (var i = 0; i < st.length; i++) { x.fillStyle = s.light ? s.col(0.3 * st[i][2]) : 'rgba(255,255,255,' + (0.2 + 0.5 * st[i][2]) + ')'; x.fillRect(st[i][0], st[i][1], 1.2, 1.2); }
        x.globalCompositeOperation = s.blend;
        if (p < 0.18) {
          var k = p / 0.18, r = M * (0.05 + 0.07 * k + Math.sin(t * 30) * 0.004 * k);
          var g = x.createRadialGradient(cx, cy, 0, cx, cy, r * 2.5); g.addColorStop(0, s.col(1, 0.9)); g.addColorStop(0.35, s.hsl(-20, 0.8, 5)); g.addColorStop(1, s.col(0));
          x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * 2.5, 0, 6.283); x.fill();
        } else {
          var e = (p - 0.18) / 0.82, R = M * 0.62 * Math.pow(e, 0.55);
          if (e < 0.1) { var f = 1 - e / 0.1, fl = x.createRadialGradient(cx, cy, 0, cx, cy, M * 0.9); fl.addColorStop(0, s.col(f, 1)); fl.addColorStop(0.3, s.col(f * 0.6, 0.6)); fl.addColorStop(1, s.col(0)); x.fillStyle = fl; x.fillRect(0, 0, s.w, s.h); }
          x.strokeStyle = s.col(0.6 * (1 - e), 0.7); x.lineWidth = 2 + 6 * (1 - e); x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.stroke();
          for (i = 0; i < D.length; i++) {
            var d = D[i], rr = R * d.v * (1 + 0.05 * Math.sin(d.w + t)), px = cx + Math.cos(d.a) * rr, py = cy + Math.sin(d.a) * rr, tail = 10 + 30 * (1 - e);
            x.strokeStyle = s.hsl((d.c - 0.5) * 80, (1 - e * 0.7) * 0.7, 10 - d.c * 10); x.lineWidth = 1.2;
            x.beginPath(); x.moveTo(px - Math.cos(d.a) * tail * d.v, py - Math.sin(d.a) * tail * d.v); x.lineTo(px, py); x.stroke();
          }
          var neb = x.createRadialGradient(cx, cy, R * 0.2, cx, cy, R); neb.addColorStop(0, s.col(0)); neb.addColorStop(0.7, s.hsl(-30, 0.12 * (1 - e * 0.5))); neb.addColorStop(1, s.col(0));
          x.fillStyle = neb; x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.fill();
          var pr = 3 + Math.sin(t * 20) * 1.5; x.fillStyle = s.col(1, 1); x.beginPath(); x.arc(cx, cy, pr, 0, 6.283); x.fill();
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function einsteinRing(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, B = [], lx = 0, ly = 0;
    function build() {
      B = []; var n = Math.round(1400 * s.density);
      for (var i = 0; i < n; i++) B.push([Math.random() * s.w, Math.random() * s.h, Math.random() * 0.9 + 0.1]);
      for (i = 0; i < Math.round(700 * s.density); i++) { var r = Math.pow(Math.random(), 0.7) * Math.min(s.w, s.h) * 0.09, a = Math.random() * 6.283; B.push([s.w * 0.5 + Math.cos(a) * r * 1.6, s.h * 0.5 + Math.sin(a) * r, 2]); }
      lx = s.w / 2 + 40; ly = s.h / 2 - 20;
    }
    return {
      resize: build,
      frame: function (t) {
        s.clear();
        var tx = s.mx > -1e3 ? s.mx : s.w / 2 + Math.cos(t * 0.35) * s.w * 0.12, ty = s.my > -1e3 ? s.my : s.h / 2 + Math.sin(t * 0.5) * s.h * 0.1;
        lx += (tx - lx) * 0.08; ly += (ty - ly) * 0.08;
        var TE = Math.min(s.w, s.h) * 0.16, bk = [[], [], []];
        for (var i = 0; i < B.length; i++) {
          var b = B[i], dx = b[0] - lx, dy = b[1] - ly, be = Math.sqrt(dx * dx + dy * dy) || 0.01, q = Math.sqrt(be * be + 4 * TE * TE);
          var t1 = (be + q) / 2, t2 = (be - q) / 2, ux = dx / be, uy = dy / be;
          var mag = Math.min(3, TE * TE / (be * Math.abs(be - TE) + 40)), k = b[2] === 2 ? 2 : Math.min(2, Math.floor(b[2] * 2 + mag));
          bk[k].push(lx + ux * t1, ly + uy * t1, 1 + mag * 0.4);
          if (be < TE * 3) bk[Math.min(2, k)].push(lx + ux * t2, ly + uy * t2, 0.8 + mag * 0.3);
        }
        x.globalCompositeOperation = s.blend;
        for (var c = 0; c < 3; c++) { var L = bk[c]; x.fillStyle = c === 2 ? s.col(0.9, 0.5) : s.col(0.35 + c * 0.3, 0.6); for (var j = 0; j < L.length; j += 3) x.fillRect(L[j], L[j + 1], L[j + 2], L[j + 2]); }
        var g = x.createRadialGradient(lx, ly, 0, lx, ly, TE * 0.5); g.addColorStop(0, s.col(0.5, 0.8)); g.addColorStop(1, s.col(0));
        x.fillStyle = g; x.beginPath(); x.arc(lx, ly, TE * 0.5, 0, 6.283); x.fill();
        x.globalCompositeOperation = 'source-over';
        x.strokeStyle = s.col(0.12); x.setLineDash([3, 6]); x.beginPath(); x.arc(lx, ly, TE, 0, 6.283); x.stroke(); x.setLineDash([]);
      }
    };
  });
}

function gravitationalWaves(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, cyc = 0, rings = [], last = 0;
    return {
      frame: function (t, dt) {
        cyc += dt / 10; if (cyc > 1) { cyc = 0; rings = []; }
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, M = Math.max(s.w, s.h), m = Math.min(s.w, s.h), phase = cyc < 0.8 ? cyc / 0.8 : 1;
        var sep = m * 0.2 * Math.pow(1 - phase, 0.6) + 2, om = 1.5 + 20 * Math.pow(phase, 3), ang = t * om;
        if (cyc < 0.8 && t - last > Math.PI / om) { rings.push({ r: sep, a: 0.3 + phase * 0.7 }); last = t; }
        if (cyc >= 0.8 && cyc - dt / 10 < 0.8) for (var q = 0; q < 6; q++) rings.push({ r: q * 12, a: 1 });
        var g = 22 / Math.sqrt(s.density), bk = [[], [], [], []];
        for (var py = g / 2; py < s.h; py += g) for (var px = g / 2; px < s.w; px += g) {
          var dx = px - cx, dy = py - cy, d = Math.sqrt(dx * dx + dy * dy) || 1, off = 0;
          for (var i = 0; i < rings.length; i++) { var w = d - rings[i].r; if (Math.abs(w) < 40) off += Math.sin(w / 40 * Math.PI) * 7 * rings[i].a * Math.min(1, 200 / d) * (0.5 + 0.5 * Math.cos(2 * (Math.atan2(dy, dx) - ang))); }
          bk[Math.min(3, Math.floor(Math.abs(off) / 2))].push(px + dx / d * off, py + dy / d * off);
        }
        for (var b = 0; b < 4; b++) { var L = bk[b]; x.fillStyle = s.col(0.18 + b * 0.25, b * 0.2); for (var j = 0; j < L.length; j += 2) x.fillRect(L[j] - 1, L[j + 1] - 1, 2, 2); }
        for (i = rings.length - 1; i >= 0; i--) { rings[i].r += dt * m * 0.45; if (rings[i].r > M) rings.splice(i, 1); }
        x.globalCompositeOperation = s.blend;
        if (cyc < 0.8) {
          for (var k = 0; k < 2; k++) {
            var bx = cx + Math.cos(ang + k * Math.PI) * sep, by = cy + Math.sin(ang + k * Math.PI) * sep * 0.6, r = m * (0.03 + k * 0.008);
            var gl = x.createRadialGradient(bx, by, r * 0.6, bx, by, r * 2.6); gl.addColorStop(0, s.col(0.7, 0.6)); gl.addColorStop(1, s.col(0)); x.fillStyle = gl; x.beginPath(); x.arc(bx, by, r * 2.6, 0, 6.283); x.fill();
            x.fillStyle = s.light ? '#14121a' : '#000'; x.globalCompositeOperation = 'source-over'; x.beginPath(); x.arc(bx, by, r, 0, 6.283); x.fill(); x.globalCompositeOperation = s.blend;
          }
        } else {
          var e = (cyc - 0.8) / 0.2, rr = m * 0.045, fl = x.createRadialGradient(cx, cy, 0, cx, cy, m * 0.5 * (1 - e) + rr * 2);
          fl.addColorStop(0, s.col(1 - e, 1)); fl.addColorStop(1, s.col(0)); x.fillStyle = fl; x.fillRect(0, 0, s.w, s.h);
          x.globalCompositeOperation = 'source-over'; x.fillStyle = s.light ? '#14121a' : '#000'; x.beginPath(); x.arc(cx, cy, rr, 0, 6.283); x.fill();
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function cosmicWeb(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, N = [], F = [], P = [];
    function build() {
      N = []; F = []; P = []; var n = Math.round(14 * s.density) + 6, W = s.w * 1.3, H = s.h * 1.3;
      for (var i = 0; i < n; i++) N.push([Math.random() * W - s.w * 0.15, Math.random() * H - s.h * 0.15, 0.5 + Math.random()]);
      for (i = 0; i < n; i++) { var dists = N.map(function (q, j) { return [Math.hypot(q[0] - N[i][0], q[1] - N[i][1]), j]; }).sort(function (a, b) { return a[0] - b[0]; }); for (var k = 1; k <= 3; k++) if (dists[k][1] > i) F.push([i, dists[k][1]]); }
      F.forEach(function (f) { for (var k = 0; k < Math.round(70 * s.density); k++) P.push([f[0], f[1], Math.random(), (Math.random() - 0.5) * 2, Math.random()]); });
    }
    return {
      resize: build,
      frame: function (t) {
        s.clear();
        var px = s.mx > -1e3 ? (s.mx / s.w - 0.5) * 30 : Math.sin(t * 0.1) * 20, py = s.my > -1e3 ? (s.my / s.h - 0.5) * 30 : Math.cos(t * 0.13) * 15;
        x.globalCompositeOperation = s.blend;
        var bk = [[], [], []];
        for (var i = 0; i < P.length; i++) {
          var p = P[i], a = N[p[0]], b = N[p[1]], u = p[2], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
          var spread = (p[3] * 14) * Math.sin(u * Math.PI) + Math.sin(t * 0.3 + p[4] * 6) * 2, depth = 0.5 + p[4] * 0.5;
          bk[Math.floor(p[4] * 3)].push(a[0] + dx * u - dy / L * spread + px * depth, a[1] + dy * u + dx / L * spread + py * depth);
        }
        for (var c = 0; c < 3; c++) { var B = bk[c]; x.fillStyle = s.col(0.25 + c * 0.25, c * 0.2); for (var j = 0; j < B.length; j += 2) x.fillRect(B[j], B[j + 1], 1 + c * 0.4, 1 + c * 0.4); }
        for (i = 0; i < N.length; i++) {
          var nx = N[i][0] + px, ny = N[i][1] + py, r = 18 * N[i][2] * (1 + 0.08 * Math.sin(t + i));
          var g = x.createRadialGradient(nx, ny, 0, nx, ny, r * 2.5); g.addColorStop(0, s.col(0.8, 0.7)); g.addColorStop(0.3, s.col(0.25, 0.2)); g.addColorStop(1, s.col(0));
          x.fillStyle = g; x.beginPath(); x.arc(nx, ny, r * 2.5, 0, 6.283); x.fill();
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function quasar(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, J = [], D = [];
    for (var i = 0; i < 900; i++) D.push({ r: 1.2 + Math.pow(Math.random(), 1.5) * 2.4, a: Math.random() * 6.283 });
    return {
      frame: function (t, dt) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) * 0.06, tilt = 0.28, sq = 0.22, ct = Math.cos(tilt), sn = Math.sin(tilt);
        var ja = -Math.PI / 2 + tilt, jx = Math.cos(ja), jy = Math.sin(ja), sp = s.over ? 2.2 : 1;
        for (i = 0; i < Math.round(14 * s.density * sp); i++) { var side = i % 2 ? 1 : -1; J.push({ d: R * 0.6, v: (300 + Math.random() * 300) * Math.min(s.w, s.h) / 500, side: side, w: (Math.random() - 0.5) * 0.06, l: 1, ph: Math.random() * 6.283 }); }
        var halo = x.createRadialGradient(cx, cy, 0, cx, cy, R * 9); halo.addColorStop(0, s.col(0.35, 0.4)); halo.addColorStop(1, s.col(0)); x.fillStyle = halo; x.fillRect(0, 0, s.w, s.h);
        x.globalCompositeOperation = s.blend;
        function disk(front) {
          var bk = [[], [], []];
          for (var i = 0; i < D.length; i++) { var p = D[i]; if (front) p.a += dt * 2.5 / Math.pow(p.r, 1.5); var si = Math.sin(p.a); if ((si > 0) !== front) continue; var ex = Math.cos(p.a) * p.r * R, ey = si * p.r * R * sq; bk[Math.min(2, Math.floor((3.6 - p.r) / 1.2))].push(cx + ex * ct - ey * sn, cy + ex * sn + ey * ct); }
          for (var c = 0; c < 3; c++) { var L = bk[c]; x.fillStyle = s.col(0.3 + c * 0.3, c * 0.35); for (var j = 0; j < L.length; j += 2) x.fillRect(L[j], L[j + 1], 1.6, 1.6); }
        }
        disk(false);
        for (i = J.length - 1; i >= 0; i--) {
          var p = J[i]; p.d += p.v * dt * sp; p.l -= dt * 0.55; if (p.l <= 0) { J.splice(i, 1); continue; }
          var wob = Math.sin(p.d * 0.02 + p.ph) * p.d * 0.03, a = p.d * p.w;
          var px = cx + jx * p.d * p.side + (-jy) * (wob + a), py = cy + jy * p.d * p.side + jx * (wob + a);
          x.fillStyle = s.col(p.l * 0.8, 0.5 + p.l * 0.4); var z = 1 + p.l * 2.5; x.fillRect(px - z / 2, py - z / 2, z, z);
        }
        var core = x.createRadialGradient(cx, cy, 0, cx, cy, R * 1.6); core.addColorStop(0, s.col(1, 1)); core.addColorStop(0.4, s.col(0.8, 0.6)); core.addColorStop(1, s.col(0));
        x.fillStyle = core; x.beginPath(); x.arc(cx, cy, R * 1.6, 0, 6.283); x.fill();
        disk(true);
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function exoplanetTransit(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, curve = [], acc = 0;
    return {
      frame: function (t, dt) {
        s.clear();
        var cx = s.w * 0.5, cy = s.h * 0.36, R = Math.min(s.w, s.h) * 0.2, per = 7, u = (t % per) / per, pr = R * (s.over ? 0.3 : 0.2);
        var px = cx + (u * 2 - 1) * R * 2.2, py = cy + R * 0.25, front = u > 0.1 && u < 0.9;
        var g = x.createRadialGradient(cx, cy, 0, cx, cy, R * 1.8); g.addColorStop(0, s.col(0.5, 0.6)); g.addColorStop(1, s.col(0)); x.fillStyle = g; x.fillRect(0, 0, s.w, s.h);
        var sg = x.createRadialGradient(cx - R * 0.2, cy - R * 0.2, 0, cx, cy, R); sg.addColorStop(0, s.col(1, 0.95)); sg.addColorStop(0.75, s.col(1, 0.5)); sg.addColorStop(1, s.col(0.9, 0.1));
        x.fillStyle = sg; x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.fill();
        var dx = Math.abs(px - cx), ov = 0;
        if (dx < R + pr) { var d = dx, a = Math.min(1, Math.max(0, (R + pr - d) / (2 * pr))); ov = a * (pr * pr) / (R * R); }
        x.fillStyle = s.light ? '#1b1820' : '#08060a'; x.beginPath(); x.arc(px, py, pr, 0, 6.283); x.fill();
        x.strokeStyle = s.col(0.4, 0.6); x.lineWidth = 1; x.stroke();
        acc += dt; if (acc > 0.03) { acc = 0; curve.push(1 - ov); if (curve.length > 240) curve.shift(); }
        var gx = s.w * 0.08, gw = s.w * 0.84, gy = s.h * 0.72, gh = s.h * 0.2;
        x.strokeStyle = s.col(0.15); x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + gw, gy); x.moveTo(gx, gy + gh); x.lineTo(gx + gw, gy + gh); x.stroke();
        x.fillStyle = s.col(0.55); x.font = '600 12px system-ui,sans-serif'; x.fillText('brightness', gx, gy - 8);
        x.strokeStyle = s.col(0.95, 0.4); x.lineWidth = 2; x.beginPath();
        for (var i = 0; i < curve.length; i++) { var qx = gx + i / 239 * gw, qy = gy + (1 - curve[i]) * gh * 6; i ? x.lineTo(qx, qy) : x.moveTo(qx, qy); }
        x.stroke();
      }
    };
  });
}

function wordSwarm(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, P = [];
    function build() {
      var txt = String((s.o.text || 'MOTION')).slice(0, 14), oc = document.createElement('canvas'), w = Math.ceil(s.w), h = Math.ceil(s.h);
      oc.width = w; oc.height = h; var q = oc.getContext('2d');
      var fs = Math.min(h * 0.42, w * 0.92 / (txt.length * 0.66));
      q.font = '800 ' + fs + 'px system-ui,-apple-system,Segoe UI,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#fff';
      q.fillText(txt, w / 2, h / 2);
      var data = q.getImageData(0, 0, w, h).data, gap = Math.max(3, Math.round(5 / s.density)), old = P; P = [];
      for (var yy = 0; yy < h; yy += gap) for (var xx = 0; xx < w; xx += gap) if (data[(yy * w + xx) * 4 + 3] > 128) {
        var p = old[P.length] || { x: Math.random() * w, y: Math.random() * h, vx: 0, vy: 0 };
        p.tx = xx; p.ty = yy; P.push(p);
      }
    }
    return {
      resize: build,
      frame: function (t, dt) {
        s.clear(); x.fillStyle = s.col(0.95, 0.35);
        var k = Math.min(1, dt * 60);
        for (var i = 0; i < P.length; i++) {
          var p = P[i], dx = p.x - s.mx, dy = p.y - s.my, d2 = dx * dx + dy * dy;
          p.vx += (p.tx + Math.sin(t * 2 + i) * 0.6 - p.x) * 0.05 * k; p.vy += (p.ty - p.y) * 0.05 * k;
          if (d2 < 19600) { var d = Math.sqrt(d2) || 1, f = (140 - d) / 140 * 7 * k; p.vx += (-dy / d * f) - dx / d * f * 0.35; p.vy += (dx / d * f) - dy / d * f * 0.35; }
          p.vx *= 0.84; p.vy *= 0.84; p.x += p.vx * k; p.y += p.vy * k;
          x.fillRect(p.x, p.y, 2, 2);
        }
      }
    };
  });
}

function windField(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, P = [];
    function spawn(p) { p = p || {}; p.x = Math.random() * s.w; p.y = Math.random() * s.h; p.l = 2 + Math.random() * 5; return p; }
    return {
      resize: function () { P = []; for (var i = 0; i < Math.round(900 * s.density); i++) P.push(spawn()); s.clear(); },
      frame: function (t, dt) {
        s.clear(0.06);
        x.strokeStyle = s.col(0.45, 0.25); x.lineWidth = 1; x.beginPath();
        for (var i = 0; i < P.length; i++) {
          var p = P[i], a = (Math.sin(p.x * 0.004 + t * 0.2) + Math.cos(p.y * 0.005 - t * 0.15) + Math.sin((p.x + p.y) * 0.002 + t * 0.1)) * 1.7;
          var dx = p.x - s.mx, dy = p.y - s.my, d2 = dx * dx + dy * dy;
          if (d2 < 14400) a = Math.atan2(dy, dx) + 1.2;
          var nx = p.x + Math.cos(a) * 70 * dt, ny = p.y + Math.sin(a) * 70 * dt;
          x.moveTo(p.x, p.y); x.lineTo(nx, ny); p.x = nx; p.y = ny; p.l -= dt;
          if (p.l < 0 || nx < 0 || ny < 0 || nx > s.w || ny > s.h) spawn(p);
        }
        x.stroke();
      }
    };
  });
}

function constellation(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, N = [];
    return {
      resize: function () {
        var n = Math.round(s.w * s.h / 9000 * s.density); N = [];
        for (var i = 0; i < n; i++) N.push({ x: Math.random() * s.w, y: Math.random() * s.h, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30 });
      },
      frame: function (t, dt) {
        s.clear();
        var D = 120, bk = [[], [], []];
        for (var i = 0; i < N.length; i++) {
          var p = N[i]; p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.x < 0 || p.x > s.w) p.vx *= -1; if (p.y < 0 || p.y > s.h) p.vy *= -1;
        }
        for (i = 0; i < N.length; i++) {
          var a = N[i];
          for (var j = i + 1; j < N.length; j++) {
            var b = N[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
            if (d < D * D) bk[Math.min(2, Math.floor((1 - Math.sqrt(d) / D) * 3))].push(a.x, a.y, b.x, b.y);
          }
          var mx = a.x - s.mx, my = a.y - s.my;
          if (mx * mx + my * my < 32400) bk[2].push(a.x, a.y, s.mx, s.my);
        }
        x.lineWidth = 1;
        for (var k = 0; k < 3; k++) {
          var L = bk[k]; x.strokeStyle = s.col(0.1 + k * 0.22, 0.2); x.beginPath();
          for (var q = 0; q < L.length; q += 4) { x.moveTo(L[q], L[q + 1]); x.lineTo(L[q + 2], L[q + 3]); }
          x.stroke();
        }
        x.fillStyle = s.col(0.95, 0.5); x.beginPath();
        for (i = 0; i < N.length; i++) { x.moveTo(N[i].x + 1.8, N[i].y); x.arc(N[i].x, N[i].y, 1.8, 0, 6.283); }
        x.fill();
      }
    };
  });
}

function inkTrail(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, T = [], hx = 0, hy = 0;
    return {
      frame: function (t, dt) {
        var tx = s.mx > -1e3 ? s.mx : s.w * (0.5 + 0.36 * Math.sin(t * 0.9)), ty = s.my > -1e3 ? s.my : s.h * (0.5 + 0.32 * Math.sin(t * 1.7));
        hx += (tx - hx) * 0.25; hy += (ty - hy) * 0.25;
        T.unshift({ x: hx, y: hy }); var max = Math.round(50 * s.density) + 10; if (T.length > max) T.length = max;
        s.clear(); x.lineCap = 'round'; x.lineJoin = 'round'; x.globalCompositeOperation = s.blend;
        for (var pass = 0; pass < 2; pass++) for (var i = 1; i < T.length; i++) {
          var l = 1 - i / T.length;
          x.strokeStyle = pass ? s.col(l * 0.9, 0.3 + l * 0.5) : s.col(l * 0.12);
          x.lineWidth = (pass ? 14 : 40) * l + 1;
          x.beginPath(); x.moveTo(T[i - 1].x, T[i - 1].y); x.lineTo(T[i].x, T[i].y); x.stroke();
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function boidsFlock(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, B = [];
    return {
      resize: function () { B = []; for (var i = 0; i < Math.round(110 * s.density); i++) { var a = Math.random() * 6.283; B.push({ x: Math.random() * s.w, y: Math.random() * s.h, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80 }); } },
      frame: function (t, dt) {
        s.clear(); x.fillStyle = s.col(0.9, 0.3);
        for (var i = 0; i < B.length; i++) {
          var b = B[i], ax = 0, ay = 0, cx = 0, cy = 0, sx = 0, sy = 0, n = 0;
          for (var j = 0; j < B.length; j++) {
            if (i === j) continue; var c = B[j], dx = c.x - b.x, dy = c.y - b.y, d2 = dx * dx + dy * dy;
            if (d2 < 3600) { n++; ax += c.vx; ay += c.vy; cx += c.x; cy += c.y; if (d2 < 400) { sx -= dx; sy -= dy; } }
          }
          if (n) { b.vx += ((ax / n - b.vx) * 0.05 + (cx / n - b.x) * 0.01 + sx * 0.08) * dt * 30; b.vy += ((ay / n - b.vy) * 0.05 + (cy / n - b.y) * 0.01 + sy * 0.08) * dt * 30; }
          var mx = b.x - s.mx, my = b.y - s.my, md = mx * mx + my * my;
          if (md < 14400) { b.vx += mx / Math.sqrt(md + 1) * 400 * dt; b.vy += my / Math.sqrt(md + 1) * 400 * dt; }
          var sp = Math.hypot(b.vx, b.vy) || 1, lim = Math.max(60, Math.min(160, sp)); b.vx = b.vx / sp * lim; b.vy = b.vy / sp * lim;
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.x < -10) b.x = s.w + 10; if (b.x > s.w + 10) b.x = -10; if (b.y < -10) b.y = s.h + 10; if (b.y > s.h + 10) b.y = -10;
          var a = Math.atan2(b.vy, b.vx), ca = Math.cos(a), sa = Math.sin(a);
          x.beginPath(); x.moveTo(b.x + ca * 7, b.y + sa * 7); x.lineTo(b.x - ca * 5 - sa * 3.5, b.y - sa * 5 + ca * 3.5); x.lineTo(b.x - ca * 5 + sa * 3.5, b.y - sa * 5 - ca * 3.5); x.fill();
        }
      }
    };
  });
}

function teslaArcs(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, bolts = [], next = 0;
    function bolt(x1, y1, x2, y2, dis) {
      var pts = [[x1, y1], [x2, y2]];
      for (var it = 0; it < 6; it++) {
        var np = [pts[0]];
        for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], m = (Math.random() - 0.5) * dis; np.push([(a[0] + b[0]) / 2 - dy * m / 100, (a[1] + b[1]) / 2 + dx * m / 100], b); }
        pts = np; dis *= 0.55;
      }
      return pts;
    }
    return {
      frame: function (t, dt) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) * 0.09;
        if (t > next) {
          var n = 1 + Math.round(Math.random() * 2 * s.density);
          for (var k = 0; k < n; k++) {
            var tx, ty; if (s.mx > -1e3 && k === 0) { tx = s.mx; ty = s.my; } else { var a = Math.random() * 6.283, d = Math.min(s.w, s.h) * (0.3 + Math.random() * 0.25); tx = cx + Math.cos(a) * d * 1.4; ty = cy + Math.sin(a) * d; }
            bolts.push({ p: bolt(cx, cy, tx, ty, 60), a: 1 });
          }
          next = t + 0.08 + Math.random() * 0.15;
        }
        var g = x.createRadialGradient(cx, cy, 0, cx, cy, R * 3); g.addColorStop(0, s.col(0.9, 0.8)); g.addColorStop(0.3, s.col(0.4)); g.addColorStop(1, s.col(0));
        x.fillStyle = g; x.fillRect(0, 0, s.w, s.h);
        x.globalCompositeOperation = s.blend; x.lineJoin = 'round';
        for (var i = bolts.length - 1; i >= 0; i--) {
          var b = bolts[i]; b.a -= dt * 4; if (b.a <= 0) { bolts.splice(i, 1); continue; }
          for (var pass = 0; pass < 2; pass++) {
            x.strokeStyle = pass ? s.col(b.a, 0.8) : s.col(b.a * 0.25); x.lineWidth = pass ? 1.4 : 6; x.beginPath();
            for (var q = 0; q < b.p.length; q++) q ? x.lineTo(b.p[q][0], b.p[q][1]) : x.moveTo(b.p[q][0], b.p[q][1]);
            x.stroke();
          }
        }
        x.globalCompositeOperation = 'source-over';
        x.fillStyle = s.col(1, 0.9); x.beginPath(); x.arc(cx, cy, R * 0.5, 0, 6.283); x.fill();
      }
    };
  });
}

function aurora(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, stars = [];
    return {
      resize: function () { stars = []; for (var i = 0; i < 120; i++) stars.push([Math.random() * s.w, Math.random() * s.h * 0.7, Math.random()]); },
      frame: function (t) {
        s.clear();
        for (var i = 0; i < (s.light ? 0 : stars.length); i++) { x.fillStyle = 'rgba(255,255,255,' + (0.2 + 0.5 * stars[i][2] * (0.6 + 0.4 * Math.sin(t * 2 + i))) + ')'; x.fillRect(stars[i][0], stars[i][1], 1.2, 1.2); }
        x.globalCompositeOperation = s.blend;
        var step = Math.max(2, Math.round(4 / s.density));
        for (var l = 0; l < 3; l++) {
          for (var px = 0; px < s.w; px += step) {
            var y0 = s.h * (0.3 + 0.09 * Math.sin(px * 0.004 + t * 0.5 + l * 1.7) + 0.05 * Math.sin(px * 0.013 - t * 0.8 + l));
            var len = s.h * (0.22 + 0.16 * (0.5 + 0.5 * Math.sin(px * 0.006 + t * 0.4 + l * 2.3)));
            var a = 0.08 + 0.1 * (0.5 + 0.5 * Math.sin(px * 0.02 + t * 1.3 + l * 3));
            var g = x.createLinearGradient(0, y0, 0, y0 + len);
            g.addColorStop(0, s.hsl(l * 28, 0)); g.addColorStop(0.15, s.hsl(l * 28, a * 1.4, 10)); g.addColorStop(1, s.hsl(l * 28 - 20, 0));
            x.fillStyle = g; x.fillRect(px, y0, step, len);
          }
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function fireflies(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, F = [], spr = document.createElement('canvas');
    spr.width = spr.height = 64; var q = spr.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, s.col(1, 0.8)); g.addColorStop(0.2, s.col(0.6, 0.2)); g.addColorStop(1, s.col(0)); q.fillStyle = g; q.fillRect(0, 0, 64, 64);
    return {
      resize: function () { F = []; for (var i = 0; i < Math.round(90 * s.density); i++) F.push({ x: Math.random() * s.w, y: Math.random() * s.h, a: Math.random() * 6.283, p: Math.random() * 6.283, z: 0.4 + Math.random() * 0.9 }); },
      frame: function (t, dt) {
        s.clear(); x.globalCompositeOperation = s.blend;
        for (var i = 0; i < F.length; i++) {
          var f = F[i]; f.a += (Math.random() - 0.5) * 2 * dt * 3;
          var vx = Math.cos(f.a) * 22 * f.z, vy = Math.sin(f.a) * 22 * f.z;
          if (s.mx > -1e3) { vx += (s.mx - f.x) * 0.25; vy += (s.my - f.y) * 0.25; }
          f.x += vx * dt; f.y += vy * dt;
          if (f.x < -20) f.x = s.w + 20; if (f.x > s.w + 20) f.x = -20; if (f.y < -20) f.y = s.h + 20; if (f.y > s.h + 20) f.y = -20;
          var b = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.2 + f.p), 3), z = 26 * f.z * (0.6 + b * 0.6);
          x.globalAlpha = b; x.drawImage(spr, f.x - z / 2, f.y - z / 2, z, z);
        }
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function rainfall(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, D = [], sp = [];
    function drop(p) { p = p || {}; p.x = Math.random() * (s.w + 200) - 100; p.y = -Math.random() * s.h; p.v = 500 + Math.random() * 400; p.g = s.h * (0.6 + Math.random() * 0.4); return p; }
    return {
      resize: function () { D = []; for (var i = 0; i < Math.round(220 * s.density); i++) { var p = drop(); p.y = Math.random() * s.h; D.push(p); } },
      frame: function (t, dt) {
        s.clear();
        x.strokeStyle = s.col(0.45, 0.4); x.lineWidth = 1; x.beginPath();
        for (var i = 0; i < D.length; i++) {
          var p = D[i]; p.y += p.v * dt; p.x += p.v * 0.15 * dt;
          var dx = p.x - s.mx, dy = p.y - s.my;
          if (dy < 0 && dy > -90 && Math.abs(dx) < 70) { sp.push({ x: p.x, y: p.y, a: 0 }); drop(p); continue; }
          x.moveTo(p.x, p.y); x.lineTo(p.x - 3, p.y - 18);
          if (p.y > p.g) { sp.push({ x: p.x, y: p.g, a: 0 }); drop(p); }
        }
        x.stroke();
        for (i = sp.length - 1; i >= 0; i--) {
          var q = sp[i]; q.a += dt * 2.2; if (q.a > 1) { sp.splice(i, 1); continue; }
          x.strokeStyle = s.col((1 - q.a) * 0.6, 0.3); x.beginPath(); x.ellipse(q.x, q.y, 2 + q.a * 16, 1 + q.a * 4, 0, 0, 6.283); x.stroke();
        }
      }
    };
  });
}

function snowfall(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, F = [];
    return {
      resize: function () { F = []; for (var i = 0; i < Math.round(260 * s.density); i++) F.push({ x: Math.random() * s.w, y: Math.random() * s.h, z: Math.random(), p: Math.random() * 6.283 }); },
      frame: function (t, dt) {
        s.clear();
        for (var b = 0; b < 3; b++) {
          x.fillStyle = s.col(0.35 + b * 0.3, 0.6); x.beginPath();
          for (var i = 0; i < F.length; i++) {
            var f = F[i]; if (Math.floor(f.z * 3) !== b) continue;
            var sp = 20 + f.z * 50; f.y += sp * dt; f.x += Math.sin(t * 0.8 + f.p) * 18 * dt * (0.5 + f.z);
            var dx = f.x - s.mx, dy = f.y - s.my, d2 = dx * dx + dy * dy;
            if (d2 < 6400) { var d = Math.sqrt(d2) || 1; f.x += dx / d * 90 * dt; f.y += dy / d * 40 * dt; }
            if (f.y > s.h + 5) { f.y = -5; f.x = Math.random() * s.w; } if (f.x > s.w + 5) f.x = -5; if (f.x < -5) f.x = s.w + 5;
            var r = 0.8 + f.z * 2.4; x.moveTo(f.x + r, f.y); x.arc(f.x, f.y, r, 0, 6.283);
          }
          x.fill();
        }
      }
    };
  });
}

function lanterns(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, L = [];
    function mk(l) { l = l || {}; l.z = 0.3 + Math.random() * 0.7; l.x = Math.random() * s.w; l.y = s.h + 40 + Math.random() * s.h * 0.5; l.p = Math.random() * 6.283; return l; }
    return {
      resize: function () { L = []; for (var i = 0; i < Math.round(28 * s.density); i++) { var l = mk(); l.y = Math.random() * s.h; L.push(l); } L.sort(function (a, b) { return a.z - b.z; }); },
      frame: function (t, dt) {
        s.clear();
        for (var i = 0; i < L.length; i++) {
          var l = L[i]; l.y -= (15 + 35 * l.z) * dt; var lx = l.x + Math.sin(t * 0.6 + l.p) * 14 * l.z;
          if (s.mx > -1e3) { var dx = lx - s.mx; if (Math.abs(dx) < 100 && Math.abs(l.y - s.my) < 100) l.x += (dx > 0 ? 1 : -1) * 40 * dt; }
          if (l.y < -50) mk(l);
          var w = 14 * l.z + 4, h = w * 1.3, fl = 0.85 + 0.15 * Math.sin(t * 8 + l.p * 5);
          var g = x.createRadialGradient(lx, l.y, 0, lx, l.y, w * 3.2); g.addColorStop(0, s.col(0.35 * fl * l.z)); g.addColorStop(1, s.col(0));
          x.fillStyle = g; x.fillRect(lx - w * 3.2, l.y - w * 3.2, w * 6.4, w * 6.4);
          var b = x.createLinearGradient(lx, l.y - h / 2, lx, l.y + h / 2); b.addColorStop(0, s.col(0.75 * fl, 0.2)); b.addColorStop(1, s.col(0.95 * fl, 0.75));
          x.fillStyle = b; x.beginPath(); x.moveTo(lx - w * 0.4, l.y - h / 2); x.lineTo(lx + w * 0.4, l.y - h / 2); x.lineTo(lx + w / 2, l.y + h / 2); x.lineTo(lx - w / 2, l.y + h / 2); x.closePath(); x.fill();
        }
      }
    };
  });
}

function bubbles(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, B = [], pops = [];
    function mk(b) { b = b || {}; b.r = 4 + Math.pow(Math.random(), 2) * 30; b.x = Math.random() * s.w; b.y = s.h + b.r + Math.random() * s.h; b.p = Math.random() * 6.283; return b; }
    return {
      resize: function () { B = []; for (var i = 0; i < Math.round(45 * s.density); i++) { var b = mk(); b.y = Math.random() * s.h; B.push(b); } },
      frame: function (t, dt) {
        while (s.clicks.length) { var c = s.clicks.shift(); for (var i = 0; i < B.length; i++) { var b = B[i]; if (Math.hypot(b.x - c.x, b.y - c.y) < b.r + 6) { pops.push({ x: b.x, y: b.y, r: b.r, a: 0 }); mk(b); } } }
        s.clear(); x.lineWidth = 1.2;
        for (i = 0; i < B.length; i++) {
          b = B[i]; b.y -= (25 + 40 / Math.sqrt(b.r)) * dt; var bx = b.x + Math.sin(t * 1.5 + b.p) * b.r * 0.4;
          if (b.y < -b.r) mk(b);
          x.strokeStyle = s.col(0.55, 0.3); x.fillStyle = s.col(0.06); x.beginPath(); x.arc(bx, b.y, b.r, 0, 6.283); x.fill(); x.stroke();
          x.strokeStyle = s.col(0.8, 0.7); x.beginPath(); x.arc(bx, b.y, b.r * 0.7, 3.6, 4.4); x.stroke();
        }
        for (i = pops.length - 1; i >= 0; i--) {
          var p = pops[i]; p.a += dt * 3; if (p.a > 1) { pops.splice(i, 1); continue; }
          x.strokeStyle = s.col(1 - p.a, 0.5);
          for (var k = 0; k < 8; k++) { var an = k * 0.785, r1 = p.r * (1 + p.a * 0.6), r2 = r1 + 6; x.beginPath(); x.moveTo(p.x + Math.cos(an) * r1, p.y + Math.sin(an) * r1); x.lineTo(p.x + Math.cos(an) * r2, p.y + Math.sin(an) * r2); x.stroke(); }
        }
      }
    };
  });
}

function windFarm(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, T = [], waves = [], hz = 0, wind = 1;
    function build() {
      T = []; waves = []; hz = s.h * 0.66;
      var n = Math.round(9 * s.density) + 4;
      for (var i = 0; i < n; i++) {
        var d = i / (n - 1), k = 1 / (1 + d * 6.5);
        T.push({ d: d, k: k, x: s.w * (0.8 - 0.86 * (1 - k) / (1 - 1 / 7.5)), ph: Math.random() * 6.283, sp: 0.85 + Math.random() * 0.3 });
      }
      T.reverse();
      var m = Math.round(70 * s.density);
      for (var j = 0; j < m; j++) { var r = Math.random(); waves.push({ x: Math.random(), y: r * r, l: 0.02 + Math.random() * 0.06, p: Math.random() * 6.283 }); }
    }
    function blade(cx, cy, L, a, alpha) {
      var w = L * 0.075, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
      x.fillStyle = s.col(alpha, 0.55); x.beginPath();
      x.moveTo(cx + px * w * 0.5, cy + py * w * 0.5);
      x.quadraticCurveTo(cx + ca * L * 0.25 + px * w * 1.3, cy + sa * L * 0.25 + py * w * 1.3, cx + ca * L, cy + sa * L);
      x.quadraticCurveTo(cx + ca * L * 0.3 - px * w * 0.2, cy + sa * L * 0.3 - py * w * 0.2, cx - px * w * 0.5, cy - py * w * 0.5);
      x.closePath(); x.fill();
    }
    return {
      resize: build,
      frame: function (t, dt) {
        s.clear();
        var g = x.createLinearGradient(0, hz - s.h * 0.5, 0, hz);
        g.addColorStop(0, s.col(0)); g.addColorStop(1, s.col(0.1, 0.3));
        x.fillStyle = g; x.fillRect(0, 0, s.w, hz);
        var wg = x.createLinearGradient(0, hz, 0, s.h);
        wg.addColorStop(0, s.col(0.08, 0.2)); wg.addColorStop(1, s.col(0.02));
        x.fillStyle = wg; x.fillRect(0, hz, s.w, s.h - hz);
        var target = s.mx > -1e3 ? 0.6 + 2.2 * (s.mx / s.w) : 1;
        wind += (target - wind) * Math.min(1, dt * 1.5);
        x.lineCap = 'round';
        for (var j = 0; j < waves.length; j++) {
          var v = waves[j], yy = hz + 4 + v.y * (s.h - hz), sc = 0.3 + v.y, xx = ((v.x + t * 0.004 * sc) % 1) * s.w;
          x.strokeStyle = s.col(0.05 + 0.1 * v.y * (0.5 + 0.5 * Math.sin(t * 1.4 + v.p)), 0.4);
          x.lineWidth = 0.6 + v.y * 1.4; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + v.l * s.w * sc, yy); x.stroke();
        }
        var base = Math.min(s.w * 0.9, s.h * 1.05);
        for (var i = 0; i < T.length; i++) {
          var u = T[i], k = u.k, fog = 0.25 + 0.75 * k, H = base * 0.62 * k, by = hz + (s.h - hz) * 0.55 * k * k + 2, hy = by - H, tw = Math.max(1.2, H * 0.028);
          var rg = x.createLinearGradient(0, by, 0, by + H * 0.35);
          rg.addColorStop(0, s.col(0.14 * fog, 0.4)); rg.addColorStop(1, s.col(0));
          x.fillStyle = rg; x.fillRect(u.x - tw, by, tw * 2, H * 0.35);
          var tg = x.createLinearGradient(u.x - tw, 0, u.x + tw, 0);
          tg.addColorStop(0, s.col(0.75 * fog, 0.65)); tg.addColorStop(1, s.col(0.4 * fog, 0.2));
          x.fillStyle = tg; x.beginPath(); x.moveTo(u.x - tw, by); x.lineTo(u.x - tw * 0.55, hy); x.lineTo(u.x + tw * 0.55, hy); x.lineTo(u.x + tw, by); x.closePath(); x.fill();
          x.fillStyle = s.col(0.6 * fog, 0.5); x.fillRect(u.x - tw * 1.6, by - tw * 0.9, tw * 3.2, tw * 0.9);
          x.fillStyle = s.col(0.8 * fog, 0.6); x.beginPath(); x.ellipse(u.x - tw * 0.2, hy, tw * 1.8, tw * 1.1, 0, 0, 6.283); x.fill();
          u.ph += dt * 1.1 * u.sp * wind;
          var L = H * 0.52;
          for (var b = 0; b < 3; b++) blade(u.x + tw * 1.1, hy, L, u.ph + b * 2.0944, 0.85 * fog);
          x.fillStyle = s.col(fog, 0.8); x.beginPath(); x.arc(u.x + tw * 1.1, hy, tw * 0.9, 0, 6.283); x.fill();
          if (k > 0.5) { x.fillStyle = 'rgba(255,90,70,' + (0.5 + 0.5 * Math.sin(t * 3 + i)) * 0.8 + ')'; x.beginPath(); x.arc(u.x, hy - tw * 1.3, Math.max(1, tw * 0.3), 0, 6.283); x.fill(); }
        }
      }
    };
  });
}

function sunburst(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var cx = s.w / 2, cy = s.h * 0.62, R = Math.hypot(s.w, s.h), n = Math.round(18 * s.density) + 6, rot = t * 0.12 + (s.mx > -1e3 ? (s.mx / s.w - 0.5) * 0.6 : 0);
        for (var i = 0; i < n; i++) {
          var a = rot + i * 6.283 / n, wdt = 6.283 / n * (0.3 + 0.15 * Math.sin(t * 1.3 + i));
          var g = x.createRadialGradient(cx, cy, 0, cx, cy, R * 0.6); g.addColorStop(0, s.col(0.35, 0.4)); g.addColorStop(1, s.col(0));
          x.fillStyle = g; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R, a, a + wdt); x.closePath(); x.fill();
        }
        var c = x.createRadialGradient(cx, cy, 0, cx, cy, Math.min(s.w, s.h) * 0.22);
        c.addColorStop(0, s.col(1, 0.85)); c.addColorStop(0.5, s.col(0.6, 0.3)); c.addColorStop(1, s.col(0));
        x.fillStyle = c; x.beginPath(); x.arc(cx, cy, Math.min(s.w, s.h) * 0.22, 0, 6.283); x.fill();
      }
    };
  });
}

function colorDrift(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, n = 5;
    return {
      frame: function (t) {
        s.clear();
        var M = Math.max(s.w, s.h);
        for (var i = 0; i < n; i++) {
          var px = s.w * (0.5 + 0.38 * Math.sin(t * 0.21 * (1 + i * 0.13) + i * 1.9));
          var py = s.h * (0.5 + 0.38 * Math.cos(t * 0.17 * (1 + i * 0.11) + i * 2.6));
          if (i === 0 && s.mx > -1e3) { px = px * 0.4 + s.mx * 0.6; py = py * 0.4 + s.my * 0.6; }
          var r = M * (0.45 + 0.12 * Math.sin(t * 0.3 + i)) * (0.7 + s.density * 0.3);
          var g = x.createRadialGradient(px, py, 0, px, py, r);
          g.addColorStop(0, s.hsl(i * 16 - 30, 0.85, i % 2 ? 10 : -2, 10)); g.addColorStop(1, s.hsl(i * 16 - 30, 0));
          x.fillStyle = g; x.fillRect(0, 0, s.w, s.h);
        }
      }
    };
  });
}

function lavaLamp(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, k = 5, gw = 1, gh = 1, oc = document.createElement('canvas'), q = oc.getContext('2d'), img = null, balls = [];
    for (var i = 0; i < 7; i++) balls.push({ p: Math.random() * 6.283, sx: 0.2 + Math.random() * 0.3, sy: 0.15 + Math.random() * 0.3, r: 0.09 + Math.random() * 0.07 });
    var rgb = s.rgb;
    return {
      resize: function () { gw = Math.ceil(s.w / k); gh = Math.ceil(s.h / k); oc.width = gw; oc.height = gh; img = q.createImageData(gw, gh); },
      frame: function (t) {
        var B = [], m = Math.min(gw, gh);
        for (var i = 0; i < balls.length; i++) { var b = balls[i]; B.push(gw * (0.5 + 0.38 * Math.sin(t * b.sx * 2 + b.p)), gh * (0.5 + 0.36 * Math.cos(t * b.sy * 2 + b.p * 1.3)), Math.pow(m * b.r * (0.8 + s.density * 0.2), 2)); }
        if (s.mx > -1e3) B.push(s.mx / k, s.my / k, Math.pow(m * 0.12, 2));
        var d = img.data, n = 0;
        for (var y = 0; y < gh; y++) for (var xx = 0; xx < gw; xx++) {
          var f = 0;
          for (var j = 0; j < B.length; j += 3) { var dx = xx - B[j], dy = y - B[j + 1]; f += B[j + 2] / (dx * dx + dy * dy + 1); }
          var a = f > 1 ? 1 : f > 0.75 ? (f - 0.75) * 4 : 0, l = f > 1 ? Math.min(0.6, (f - 1) * 0.25) : 0.4;
          d[n] = rgb[0] + (255 - rgb[0]) * l; d[n + 1] = rgb[1] + (255 - rgb[1]) * l; d[n + 2] = rgb[2] + (255 - rgb[2]) * l; d[n + 3] = a * 255; n += 4;
        }
        q.putImageData(img, 0, 0);
        s.clear(); x.imageSmoothingEnabled = true; x.drawImage(oc, 0, 0, s.w, s.h);
      }
    };
  });
}

function kaleidoscope(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, sh = [];
    for (var i = 0; i < 9; i++) sh.push({ r: 0.1 + Math.random() * 0.8, a: Math.random() * 0.39, z: 0.04 + Math.random() * 0.1, k: i % 3, sp: 0.2 + Math.random() * 0.6, h: i * 9 });
    return {
      frame: function (t) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.hypot(s.w, s.h) / 2, N = 8, tw = s.mx > -1e3 ? (s.mx / s.w - 0.5) * 2 : 0;
        x.globalCompositeOperation = s.blend;
        for (var w = 0; w < N * 2; w++) {
          x.save(); x.translate(cx, cy); x.rotate(Math.floor(w / 2) * 6.283 / N + t * 0.08); if (w % 2) x.scale(1, -1);
          for (var i = 0; i < sh.length; i++) {
            var p = sh[i], rr = R * ((p.r + t * p.sp * 0.05) % 1), a = p.a + Math.sin(t * p.sp + i) * 0.15 + tw * 0.2, px = Math.cos(a) * rr, py = Math.sin(a) * rr, z = R * p.z * (0.4 + rr / R);
            x.fillStyle = s.hsl(p.h - 40, 0.35, 0); x.strokeStyle = s.hsl(p.h - 40, 0.8, 10);
            x.beginPath();
            if (p.k === 0) x.arc(px, py, z, 0, 6.283);
            else if (p.k === 1) { x.moveTo(px, py - z); x.lineTo(px + z, py + z * 0.8); x.lineTo(px - z, py + z * 0.8); x.closePath(); }
            else x.rect(px - z / 2, py - z / 2, z, z);
            x.fill(); x.stroke();
          }
          x.restore();
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function waveLines(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var n = Math.round(26 * s.density) + 4, A = s.h * 0.05;
        x.lineWidth = 1.2;
        for (var i = 0; i < n; i++) {
          var base = s.h * (0.12 + 0.76 * i / (n - 1)), mid = 1 - Math.abs(i / (n - 1) - 0.5) * 2, st = s.my > -1e3 ? Math.exp(-Math.pow(base - s.my, 2) / 9000) * 2.2 : 0;
          x.strokeStyle = s.col(0.15 + mid * 0.65, mid * 0.4); x.beginPath();
          for (var px = -10; px <= s.w + 10; px += 8) {
            var y = base + (Math.sin(px * 0.008 + t * 1.1 + i * 0.28) * A + Math.sin(px * 0.017 - t * 0.7 + i * 0.4) * A * 0.5) * (1 + st) + Math.sin(px * 0.05 + t * 6) * st * 3;
            px < 0 ? x.moveTo(px, y) : x.lineTo(px, y);
          }
          x.stroke();
        }
      }
    };
  });
}

function wireTerrain(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    function hgt(X, Z) { var v = Math.sin(X * 0.45 + Z * 0.21) * Math.cos(Z * 0.33 - X * 0.17) + 0.5 * Math.sin(X * 0.9 - Z * 0.5); return v * Math.min(1, Math.abs(X) / 3.5) * 1.6; }
    return {
      frame: function (t) {
        s.clear();
        var hz = s.h * 0.42, cx = s.w / 2, f = s.w * 0.55, cam = 2.2, go = t * 3, base = Math.floor(go), fr = go - base;
        var sun = x.createLinearGradient(0, hz - s.h * 0.3, 0, hz);
        sun.addColorStop(0, s.col(0.95, 0.6)); sun.addColorStop(1, s.col(0.5));
        x.fillStyle = sun; x.beginPath(); x.arc(cx, hz, s.h * 0.2, Math.PI, 0); x.fill();
        x.fillStyle = s.bg; for (var b = 0; b < 5; b++) x.fillRect(cx - s.h * 0.2, hz - s.h * (0.03 + b * 0.035), s.h * 0.4, 2 + b * 0.8);
        var N = Math.round(30 * Math.min(1.6, s.density)), cols = 28, rowsP = [];
        for (var r = N; r >= 1; r--) {
          var z = r - fr, row = [];
          for (var c = -cols / 2; c <= cols / 2; c++) { var X = c * 0.8, Y = hgt(X, z + base); row.push(cx + X / z * f * 0.35, hz + (cam - Y) / z * f * 0.35); }
          rowsP.push([z, row]);
        }
        x.lineWidth = 1;
        for (var i = 0; i < rowsP.length; i++) {
          var a = Math.max(0, 1 - rowsP[i][0] / N); x.strokeStyle = s.col(a * 0.9, 0.2); x.beginPath();
          var L = rowsP[i][1]; for (var q = 0; q < L.length; q += 2) q ? x.lineTo(L[q], L[q + 1]) : x.moveTo(L[q], L[q + 1]); x.stroke();
          if (i) { var P = rowsP[i - 1][1]; x.beginPath(); for (q = 0; q < L.length; q += 2) { x.moveTo(P[q], P[q + 1]); x.lineTo(L[q], L[q + 1]); } x.stroke(); }
        }
      }
    };
  });
}

function vortexTunnel(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var N = Math.round(24 * s.density) + 6, M = Math.max(s.w, s.h), cxx = s.w / 2 + (s.mx > -1e3 ? (s.mx - s.w / 2) * 0.15 : 0), cyy = s.h / 2 + (s.my > -1e3 ? (s.my - s.h / 2) * 0.15 : 0);
        for (var i = 0; i < N; i++) {
          var p = (i / N + t * 0.12) % 1, r = M * 0.012 * Math.pow(60, p), a = p < 0.08 ? p / 0.08 : 1 - Math.pow(p, 4);
          var ox = s.w / 2 + (cxx - s.w / 2) * (1 - p) + Math.sin(t + p * 5) * 30 * p, oy = s.h / 2 + (cyy - s.h / 2) * (1 - p) + Math.cos(t * 0.8 + p * 5) * 30 * p;
          var dots = 40, z = 0.8 + p * 3.2; x.fillStyle = s.col(a * 0.9, 0.5 * (1 - p));
          for (var j = 0; j < dots; j++) { var an = j / dots * 6.283 + p * 3 + t * 0.4; x.fillRect(ox + Math.cos(an) * r - z / 2, oy + Math.sin(an) * r - z / 2, z, z); }
        }
      }
    };
  });
}

function dnaHelix(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var step = 16 / s.density, A = s.h * 0.2, pts = [];
        for (var px = -step; px < s.w + step; px += step) {
          var cy = s.h / 2 + Math.sin(px * 0.004 + t * 0.4) * s.h * 0.08, ph = px * 0.022 + t * 1.4;
          if (s.mx > -1e3) ph += Math.exp(-Math.pow(px - s.mx, 2) / 9000) * 1.5;
          var y1 = cy + Math.sin(ph) * A, y2 = cy - Math.sin(ph) * A, z = Math.cos(ph);
          x.strokeStyle = s.col(0.18); x.lineWidth = 1.5; x.beginPath(); x.moveTo(px, y1); x.lineTo(px, y2); x.stroke();
          pts.push([px, y1, z], [px, y2, -z]);
        }
        pts.sort(function (a, b) { return a[2] - b[2]; });
        for (var i = 0; i < pts.length; i++) { var p = pts[i], k = (p[2] + 1) / 2; x.fillStyle = s.col(0.25 + k * 0.75, k * 0.6); x.beginPath(); x.arc(p[0], p[1], 2 + k * 3.5, 0, 6.283); x.fill(); }
      }
    };
  });
}

function spirograph(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, R, r, d, th = 0, cyc = -1, last = null;
    function pick() { R = 1; r = [0.31, 0.42, 0.27, 0.37, 0.55][Math.floor(Math.random() * 5)] * (Math.random() > 0.5 ? 1 : -1); d = 0.3 + Math.random() * 0.5; th = 0; last = null; s.clear(); }
    return {
      resize: function () { pick(); },
      frame: function (t, dt) {
        if (th > 6.283 * 28) pick();
        s.clear(0.015);
        var S = Math.min(s.w, s.h) * 0.42 / (1 + Math.abs(d)), cx = s.w / 2, cy = s.h / 2, steps = Math.max(1, Math.round(60 * dt * 10 * s.density));
        x.strokeStyle = s.col(0.8, 0.3); x.lineWidth = 1.2; x.beginPath();
        for (var i = 0; i < steps; i++) {
          th += 0.02;
          var k = (R - r) / r, px = cx + ((R - r) * Math.cos(th) + d * Math.cos(k * th)) * S, py = cy + ((R - r) * Math.sin(th) - d * Math.sin(k * th)) * S;
          if (last) { x.moveTo(last[0], last[1]); x.lineTo(px, py); } last = [px, py];
        }
        x.stroke();
        if (last) { x.fillStyle = s.col(1, 0.8); x.beginPath(); x.arc(last[0], last[1], 3, 0, 6.283); x.fill(); }
      }
    };
  });
}

function pendulumWave(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var n = Math.round(18 * s.density) + 6, top = s.h * 0.08, span = s.w * 0.8, left = s.w * 0.1, maxL = s.h * 0.78;
        x.strokeStyle = s.col(0.5); x.lineWidth = 2; x.beginPath(); x.moveTo(left - 10, top); x.lineTo(left + span + 10, top); x.stroke();
        for (var i = 0; i < n; i++) {
          var w = 6.283 * (30 + i) / 60, L = Math.min(maxL, 9.81 / (w * w) * maxL * 1.1), amp = 0.45, a = amp * Math.cos(w * t * 0.5);
          var ax = left + span * i / (n - 1), bx = ax + Math.sin(a) * L, by = top + Math.cos(a) * L;
          x.strokeStyle = s.col(0.25); x.lineWidth = 1; x.beginPath(); x.moveTo(ax, top); x.lineTo(bx, by); x.stroke();
          var g = x.createRadialGradient(bx - 3, by - 3, 1, bx, by, 10); g.addColorStop(0, s.col(1, 0.8)); g.addColorStop(1, s.col(0.85));
          x.fillStyle = g; x.beginPath(); x.arc(bx, by, 8, 0, 6.283); x.fill();
        }
      }
    };
  });
}

function dotField(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var gap = 22 / Math.sqrt(s.density), ax = s.mx, ay = s.my;
        if (ax < -1e3) { ax = s.w * (0.5 + 0.35 * Math.sin(t * 0.7)); ay = s.h * (0.5 + 0.3 * Math.sin(t * 1.1)); }
        var bk = [[], [], [], []];
        for (var py = gap / 2; py < s.h; py += gap) for (var px = gap / 2; px < s.w; px += gap) {
          var dx = px - ax, dy = py - ay, d = Math.sqrt(dx * dx + dy * dy) || 1, f = Math.max(0, 1 - d / 140);
          f = f * f * (3 - 2 * f);
          bk[Math.min(3, Math.floor(f * 4))].push(px + dx / d * f * 16, py + dy / d * f * 16, 1.1 + f * 3.2);
        }
        for (var b = 0; b < 4; b++) {
          var L = bk[b]; x.fillStyle = s.col(0.22 + b * 0.26); x.beginPath();
          for (var q = 0; q < L.length; q += 3) { x.moveTo(L[q] + L[q + 2], L[q + 1]); x.arc(L[q], L[q + 1], L[q + 2], 0, 6.283); }
          x.fill();
        }
      }
    };
  });
}

function rippleGrid(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, rip = [], next = 0;
    return {
      frame: function (t, dt) {
        while (s.clicks.length) { var c = s.clicks.shift(); rip.push({ x: c.x, y: c.y, t: t }); }
        if (t > next) { rip.push({ x: Math.random() * s.w, y: Math.random() * s.h, t: t }); next = t + 1.8; }
        rip = rip.filter(function (r) { return t - r.t < 4; });
        s.clear();
        var gap = 28 / Math.sqrt(s.density), cols = Math.ceil(s.w / gap) + 1, rows = Math.ceil(s.h / gap) + 1, pts = [], dots = [];
        for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
          var px = i * gap, py = j * gap, ox = 0, oy = 0, e = 0;
          for (var k = 0; k < rip.length; k++) {
            var r = rip[k], a = t - r.t, dx = px - r.x, dy = py - r.y, d = Math.sqrt(dx * dx + dy * dy) || 1, f = a * 240 - d;
            var amp = 14 * Math.exp(-a * 1.1) * Math.exp(-f * f / 1800);
            ox += dx / d * amp; oy += dy / d * amp; e += amp;
          }
          pts.push(px + ox, py + oy); if (e > 2) dots.push(px + ox, py + oy, Math.min(1, e / 12));
        }
        x.strokeStyle = s.col(0.2); x.lineWidth = 1; x.beginPath();
        for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) { var q = (j * cols + i) * 2; i ? x.lineTo(pts[q], pts[q + 1]) : x.moveTo(pts[q], pts[q + 1]); }
        for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) { q = (j * cols + i) * 2; j ? x.lineTo(pts[q], pts[q + 1]) : x.moveTo(pts[q], pts[q + 1]); }
        x.stroke();
        for (q = 0; q < dots.length; q += 3) { x.fillStyle = s.col(dots[q + 2], 0.5); x.fillRect(dots[q] - 1.5, dots[q + 1] - 1.5, 3, 3); }
      }
    };
  });
}

function spotlightGrid(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, lx = 0, ly = 0;
    return {
      frame: function (t) {
        var tx = s.mx > -1e3 ? s.mx : s.w * (0.5 + 0.35 * Math.sin(t * 0.6)), ty = s.my > -1e3 ? s.my : s.h * (0.5 + 0.3 * Math.cos(t * 0.8));
        lx += (tx - lx) * 0.12; ly += (ty - ly) * 0.12;
        s.clear();
        var gap = 36 / Math.sqrt(s.density), bk = [[], [], [], [], []], sz = gap - 6;
        for (var py = 3; py < s.h; py += gap) for (var px = 3; px < s.w; px += gap) {
          var dx = px + sz / 2 - lx, dy = py + sz / 2 - ly, I = Math.exp(-(dx * dx + dy * dy) / 26000);
          bk[Math.min(4, Math.floor(I * 5))].push(px, py);
        }
        for (var b = 0; b < 5; b++) {
          var L = bk[b]; x.strokeStyle = s.col(0.07 + b * 0.18, b * 0.1); x.fillStyle = s.col(b * 0.05);
          x.beginPath(); for (var q = 0; q < L.length; q += 2) x.rect(L[q] + 0.5, L[q + 1] + 0.5, sz, sz);
          x.fill(); x.stroke();
        }
        var g = x.createRadialGradient(lx, ly, 0, lx, ly, 220); g.addColorStop(0, s.col(0.18)); g.addColorStop(1, s.col(0));
        x.fillStyle = g; x.fillRect(0, 0, s.w, s.h);
      }
    };
  });
}

function digitalRain(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, cols = [], fs = 16, acc = 0, chars = '01アイウエオカキクケコサシスセソ<>/{}=+*';
    return {
      resize: function () { fs = Math.round(18 / Math.sqrt(s.density)); cols = []; for (var i = 0; i < Math.ceil(s.w / fs); i++) cols.push(Math.random() * -s.h / fs); s.clear(); },
      frame: function (t, dt) {
        acc += dt; if (acc < 0.055) return; acc = 0;
        s.clear(0.12);
        x.font = fs + 'px ui-monospace,Menlo,monospace'; x.textBaseline = 'top';
        for (var i = 0; i < cols.length; i++) {
          var y = cols[i] * fs, ch = chars[Math.floor(Math.random() * chars.length)];
          var near = s.mx > -1e3 && Math.abs(i * fs - s.mx) < 60;
          x.fillStyle = s.col(1, near ? 0.9 : 0.6); x.fillText(ch, i * fs, y);
          x.fillStyle = s.col(0.6); x.fillText(chars[Math.floor(Math.random() * chars.length)], i * fs, y - fs);
          cols[i] += near ? 2 : 1;
          if (y > s.h && Math.random() > 0.975) cols[i] = 0;
        }
      }
    };
  });
}

function hexHive(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var r = 22 / Math.sqrt(s.density), hw = r * Math.sqrt(3), cx = s.mx > -1e3 ? s.mx : s.w / 2, cy = s.my > -1e3 ? s.my : s.h / 2, bk = [[], [], [], [], []];
        for (var row = -1, py = 0; py < s.h + r * 2; row++, py = row * r * 1.5) {
          for (var px = (row % 2 ? hw / 2 : 0) - hw; px < s.w + hw; px += hw) {
            var d = Math.hypot(px - cx, py - cy), v = 0.5 + 0.5 * Math.sin(d * 0.025 - t * 3);
            v = Math.pow(v, 3) * Math.max(0.25, 1 - d / Math.max(s.w, s.h));
            bk[Math.min(4, Math.floor(v * 5))].push(px, py);
          }
        }
        for (var b = 0; b < 5; b++) {
          var L = bk[b]; x.strokeStyle = s.col(0.12 + b * 0.2, b * 0.12); x.fillStyle = s.col(b * 0.06); x.lineWidth = 1; x.beginPath();
          for (var q = 0; q < L.length; q += 2) for (var k = 0; k < 6; k++) { var a = Math.PI / 6 + k * Math.PI / 3, hx = L[q] + Math.cos(a) * (r - 2), hy = L[q + 1] + Math.sin(a) * (r - 2); k ? x.lineTo(hx, hy) : x.moveTo(hx, hy); if (k === 5) x.closePath(); }
          x.fill(); x.stroke();
        }
      }
    };
  });
}

function tileWave(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var g = 34 / Math.sqrt(s.density), sz = g * 0.72, ox = s.mx > -1e3 ? s.mx : s.w * 0.15, oy = s.my > -1e3 ? s.my : s.h * 0.15;
        for (var py = g / 2; py < s.h + g; py += g) for (var px = g / 2; px < s.w + g; px += g) {
          var d = Math.hypot(px - ox, py - oy), ph = d * 0.012 - t * 1.6, c = Math.cos(ph), sx = Math.abs(c) * sz;
          x.fillStyle = c > 0 ? s.col(0.85, 0.15) : s.col(0.18, 0.4);
          x.save(); x.translate(px, py); x.rotate(Math.sin(ph) * 0.3); x.fillRect(-sx / 2, -sz / 2, sx, sz); x.restore();
        }
      }
    };
  });
}

function circuitBoard(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, T = [], P = [], g = 20;
    function build() {
      T = []; P = []; var n = Math.round(s.w * s.h / 9000 * s.density);
      var D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
      for (var i = 0; i < n; i++) {
        var px = Math.round(Math.random() * s.w / g) * g, py = Math.round(Math.random() * s.h / g) * g, dir = Math.floor(Math.random() * 8), pts = [[px, py]];
        for (var k = 0; k < 3 + Math.floor(Math.random() * 6); k++) {
          if (Math.random() < 0.35) dir = (dir + (Math.random() < 0.5 ? 1 : 7)) % 8;
          px += D[dir][0] * g; py += D[dir][1] * g; pts.push([px, py]);
        }
        T.push(pts);
      }
    }
    return {
      resize: build,
      frame: function (t, dt) {
        s.clear();
        x.strokeStyle = s.col(0.22); x.lineWidth = 1.5; x.lineJoin = 'round'; x.beginPath();
        for (var i = 0; i < T.length; i++) { var p = T[i]; x.moveTo(p[0][0], p[0][1]); for (var k = 1; k < p.length; k++) x.lineTo(p[k][0], p[k][1]); }
        x.stroke();
        x.fillStyle = s.bg === 'transparent' ? 'rgba(0,0,0,0)' : s.bg; x.strokeStyle = s.col(0.5);
        for (i = 0; i < T.length; i++) { var e = T[i][T[i].length - 1], b = T[i][0]; x.beginPath(); x.arc(e[0], e[1], 3, 0, 6.283); x.fill(); x.stroke(); x.fillStyle = s.col(0.5); x.fillRect(b[0] - 2, b[1] - 2, 4, 4); x.fillStyle = s.bg === 'transparent' ? 'rgba(0,0,0,0)' : s.bg; }
        if (Math.random() < dt * 14 * s.density) P.push({ i: Math.floor(Math.random() * T.length), u: 0 });
        for (i = 0; i < T.length && s.mx > -1e3; i++) { var h = T[i][0]; if (Math.abs(h[0] - s.mx) < 30 && Math.abs(h[1] - s.my) < 30 && Math.random() < 0.08) P.push({ i: i, u: 0 }); }
        x.globalCompositeOperation = s.blend;
        for (i = P.length - 1; i >= 0; i--) {
          var q = P[i], pts = T[q.i]; if (!pts) { P.splice(i, 1); continue; } q.u += dt * 4;
          if (q.u >= pts.length - 1) { P.splice(i, 1); continue; }
          var k2 = Math.floor(q.u), f = q.u - k2, a = pts[k2], c = pts[k2 + 1], qx = a[0] + (c[0] - a[0]) * f, qy = a[1] + (c[1] - a[1]) * f;
          var gr = x.createRadialGradient(qx, qy, 0, qx, qy, 10); gr.addColorStop(0, s.col(1, 0.8)); gr.addColorStop(1, s.col(0));
          x.fillStyle = gr; x.fillRect(qx - 10, qy - 10, 20, 20);
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}

function equalizer(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var bw = Math.max(4, 12 / s.density), gap = bw * 0.45, n = Math.floor(s.w / (bw + gap)), off = (s.w - n * (bw + gap) + gap) / 2, cy = s.h * 0.62;
        for (var i = 0; i < n; i++) {
          var u = i / n, v = Math.abs(Math.sin(u * 9 + t * 1.7) * 0.5 + Math.sin(u * 23 - t * 2.9) * 0.3 + Math.sin(u * 3.3 + t * 0.9) * 0.4);
          var px = off + i * (bw + gap);
          if (s.mx > -1e3) v += Math.exp(-Math.pow(px - s.mx, 2) / 6000) * 0.6;
          var hh = s.h * 0.48 * (0.08 + Math.min(1, v) * 0.92);
          x.fillStyle = s.col(0.95, u * 0.5);
          x.beginPath(); x.roundRect ? x.roundRect(px, cy - hh, bw, hh, bw / 2) : x.rect(px, cy - hh, bw, hh); x.fill();
          x.fillStyle = s.col(0.18, u * 0.5);
          x.beginPath(); x.roundRect ? x.roundRect(px, cy + 4, bw, hh * 0.45, bw / 2) : x.rect(px, cy + 4, bw, hh * 0.45); x.fill();
        }
      }
    };
  });
}

function radarSweep(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, bl = [];
    return {
      resize: function () { bl = []; for (var i = 0; i < Math.round(14 * s.density); i++) bl.push({ a: Math.random() * 6.283, r: 0.2 + Math.random() * 0.75, l: 0 }); },
      frame: function (t, dt) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) * 0.42, sw = (t * 1.3) % 6.283;
        x.strokeStyle = s.col(0.22); x.lineWidth = 1;
        for (var i = 1; i <= 4; i++) { x.beginPath(); x.arc(cx, cy, R * i / 4, 0, 6.283); x.stroke(); }
        x.beginPath(); x.moveTo(cx - R, cy); x.lineTo(cx + R, cy); x.moveTo(cx, cy - R); x.lineTo(cx, cy + R); x.stroke();
        for (i = 0; i < 40; i++) { x.fillStyle = s.col(0.3 * (1 - i / 40)); x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R, sw - (i + 1) * 0.025, sw - i * 0.025); x.closePath(); x.fill(); }
        x.strokeStyle = s.col(0.95, 0.4); x.lineWidth = 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(sw) * R, cy + Math.sin(sw) * R); x.stroke();
        for (i = 0; i < bl.length; i++) {
          var b = bl[i], d = ((sw - b.a) % 6.283 + 6.283) % 6.283;
          if (d < 0.08) b.l = 1; b.l = Math.max(0, b.l - dt * 0.45);
          if (b.l > 0) { var px = cx + Math.cos(b.a) * b.r * R, py = cy + Math.sin(b.a) * b.r * R; x.fillStyle = s.col(b.l, 0.6); x.beginPath(); x.arc(px, py, 3 + (1 - b.l) * 6, 0, 6.283); x.fill(); }
        }
      }
    };
  });
}

function pulseMonitor(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, buf = [], acc = 0;
    function beat(u) {
      u = u % 1;
      if (u < 0.1) return Math.sin(u / 0.1 * Math.PI) * 0.08;
      if (u < 0.16) return 0;
      if (u < 0.18) return -0.12 * (u - 0.16) / 0.02;
      if (u < 0.21) return -0.12 + 1.12 * (u - 0.18) / 0.03;
      if (u < 0.24) return 1 - 1.3 * (u - 0.21) / 0.03;
      if (u < 0.27) return -0.3 + 0.3 * (u - 0.24) / 0.03;
      if (u < 0.45) return Math.sin((u - 0.3) / 0.15 * Math.PI) * 0.18 * (u > 0.3 ? 1 : 0);
      return 0;
    }
    return {
      frame: function (t, dt) {
        var rate = s.mx > -1e3 ? 1.1 + (1 - s.my / s.h) * 1.6 : 1.1, step = 2;
        acc += dt * rate;
        var n = Math.ceil(s.w / step); while (buf.length < n) buf.push(0);
        buf.push(beat(acc)); while (buf.length > n) buf.shift();
        s.clear();
        x.strokeStyle = s.col(0.08); x.lineWidth = 1; x.beginPath();
        for (var gx = 0; gx < s.w; gx += 24) { x.moveTo(gx, 0); x.lineTo(gx, s.h); }
        for (var gy = 0; gy < s.h; gy += 24) { x.moveTo(0, gy); x.lineTo(s.w, gy); }
        x.stroke();
        var base = s.h * 0.58, A = s.h * 0.38;
        for (var pass = 0; pass < 2; pass++) {
          x.strokeStyle = pass ? s.col(0.95, 0.4) : s.col(0.15); x.lineWidth = pass ? 2 : 8; x.lineJoin = 'round'; x.beginPath();
          for (var i = 0; i < buf.length; i++) { var px = i * step, py = base - buf[i] * A; i ? x.lineTo(px, py) : x.moveTo(px, py); }
          x.stroke();
        }
        var hy = base - buf[buf.length - 1] * A, g = x.createRadialGradient(s.w - 2, hy, 0, s.w - 2, hy, 30);
        g.addColorStop(0, s.col(0.9, 0.7)); g.addColorStop(1, s.col(0)); x.fillStyle = g; x.fillRect(s.w - 40, hy - 30, 40, 60);
      }
    };
  });
}

var effects = {'black-hole': blackHole, 'spiral-galaxy': spiralGalaxy, 'lensed-black-hole': lensedBlackHole, 'ring-station': ringStation, 'dust-storm': dustStorm, 'tesseract': tesseract, 'wormhole-journey': wormholeJourney, 'galaxy-merger': galaxyMerger, 'barred-galaxy': barredGalaxy, 'deep-field': deepField, 'warp-speed': warpSpeed, 'solar-system': solarSystem, 'morph-cloud': morphCloud, 'atom-orbit': atomOrbit, 'meteor-shower': meteorShower, 'spacetime-fabric': spacetimeFabric, 'solar-flare': solarFlare, 'eclipse': eclipse, 'ringed-planet': ringedPlanet, 'gas-giant': gasGiant, 'red-planet': redPlanet, 'ice-planet': icePlanet, 'nebula': nebula, 'pulsar': pulsar, 'binary-stars': binaryStars, 'comet-pass': cometPass, 'moon-closeup': moonCloseup, 'runner': runner, 'endless-runner': endlessRunner, 'highway-road': highwayRoad, 'city-drive': cityDrive, 'train-ride': trainRide, 'motorbike': motorbike, 'bicycle': bicycle, 'flight-path': flightPath, 'hot-air-balloons': hotAirBalloons, 'sailboat': sailboat, 'paper-planes': paperPlanes, 'cherry-blossom': cherryBlossom, 'falling-leaves': fallingLeaves, 'supernova': supernova, 'einstein-ring': einsteinRing, 'gravitational-waves': gravitationalWaves, 'cosmic-web': cosmicWeb, 'quasar': quasar, 'exoplanet-transit': exoplanetTransit, 'word-swarm': wordSwarm, 'wind-field': windField, 'constellation': constellation, 'ink-trail': inkTrail, 'boids-flock': boidsFlock, 'tesla-arcs': teslaArcs, 'aurora': aurora, 'fireflies': fireflies, 'rainfall': rainfall, 'snowfall': snowfall, 'lanterns': lanterns, 'bubbles': bubbles, 'wind-farm': windFarm, 'sunburst': sunburst, 'color-drift': colorDrift, 'lava-lamp': lavaLamp, 'kaleidoscope': kaleidoscope, 'wave-lines': waveLines, 'wire-terrain': wireTerrain, 'vortex-tunnel': vortexTunnel, 'dna-helix': dnaHelix, 'spirograph': spirograph, 'pendulum-wave': pendulumWave, 'dot-field': dotField, 'ripple-grid': rippleGrid, 'spotlight-grid': spotlightGrid, 'digital-rain': digitalRain, 'hex-hive': hexHive, 'tile-wave': tileWave, 'circuit-board': circuitBoard, 'equalizer': equalizer, 'radar-sweep': radarSweep, 'pulse-monitor': pulseMonitor};
function mount(el, effect, options) {
  var fn = effects[effect] || effects[String(effect).replace(/[A-Z]/g, function (m) { return '-' + m.toLowerCase(); })];
  if (!fn) throw new Error('Motionverse: unknown effect "' + effect + '"');
  return fn(el, options || {});
}

  function readOpts(n) { var o = {}, d = n.dataset || {}; ['color', 'bg', 'text'].forEach(function (k) { var v = n.getAttribute(k) || d[k]; if (v) o[k] = v; }); ['speed', 'density'].forEach(function (k) { var v = n.getAttribute(k) || d[k]; if (v) o[k] = +v; }); return o; }
  function init(root) { (root || document).querySelectorAll('[data-motionverse]').forEach(function (n) { if (!n.__kk) n.__kk = mount(n, n.getAttribute('data-motionverse'), readOpts(n)); }); }
  if (typeof customElements !== 'undefined' && !customElements.get('motionverse-bg')) customElements.define('motionverse-bg', class extends HTMLElement {
    connectedCallback() { this.style.display = 'block'; this.__kk = mount(this, this.getAttribute('effect'), readOpts(this)); }
    disconnectedCallback() { this.__kk && this.__kk(); }
  });
  if (typeof document !== 'undefined') { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', function () { init(); }) : init(); }
  var api = { mount: mount, init: init, effects: effects, kkStage: kkStage, version: '0.1.0' };
  for (var k in effects) api[effects[k].name] = effects[k];
  g.Motionverse = api;
})(typeof window !== 'undefined' ? window : globalThis);
