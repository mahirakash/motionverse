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
