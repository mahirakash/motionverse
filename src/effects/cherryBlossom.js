function cherryBlossom(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, segs = [], flowers = [], P = [], wind = 0;
    function grow(x0, y0, a, len, w, d) {
      if (d > 7 || len < 6) { flowers.push([x0, y0, 0.6 + Math.random() * 0.6, Math.random() * 6.283]); return; }
      var x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; segs.push([x0, y0, x1, y1, w]);
      if (d > 3 && Math.random() < 0.6) flowers.push([x1, y1, 0.5 + Math.random() * 0.7, Math.random() * 6.283]);
      grow(x1, y1, a + 0.25 + Math.random() * 0.35, len * (0.7 + Math.random() * 0.15), w * 0.7, d + 1);
      if (Math.random() < 0.85) grow(x1, y1, a - 0.3 - Math.random() * 0.45, len * (0.62 + Math.random() * 0.15), w * 0.62, d + 1);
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
        grow(-S * 0.05, S * 0.18, 0.12, S * 0.3, S * 0.045, 0);
        grow(s.w + S * 0.05, s.h * 0.05, Math.PI - 0.35, S * 0.22, S * 0.032, 1);
        for (var i = 0; i < Math.round(60 * s.density); i++) P.push(mk(null, false));
      },
      frame: function (t, dt) {
        s.clear(); wind += ((s.mx > -1e3 ? (s.mx / s.w - 0.3) * 120 : 25 + Math.sin(t * 0.4) * 20) - wind) * 0.03;
        var sway = Math.sin(t * 0.8) * 1.5;
        x.lineCap = 'round'; x.strokeStyle = s.light ? s.hsl(10, 0.9, -35, -40) : s.hsl(10, 0.9, -45, -40);
        for (var i = 0; i < segs.length; i++) { var g = segs[i]; x.lineWidth = g[4]; x.beginPath(); x.moveTo(g[0], g[1] + sway * (g[0] / s.w)); x.lineTo(g[2], g[3] + sway * (g[2] / s.w)); x.stroke(); }
        var S = Math.min(s.w, s.h) / 500;
        for (i = 0; i < flowers.length; i++) { var f = flowers[i]; flower(f[0], f[1] + sway * (f[0] / s.w), 9 * f[2] * S, f[3] + Math.sin(t + i) * 0.05); }
        for (i = 0; i < P.length; i++) {
          var p = P[i]; p.y += (28 + 20 * p.z) * dt; p.x += (wind + Math.sin(t * 1.3 + p.ph) * 25) * dt * p.z; p.r += p.vr * dt;
          if (p.y > s.h + 20 || p.x > s.w + 30 || p.x < -30) mk(p, true);
          var fl = Math.cos(t * 2 + p.ph);
          x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, Math.max(0.2, Math.abs(fl)));
          x.fillStyle = s.col(0.55 + p.z * 0.35, fl > 0 ? 0.55 : 0.35); petal(8 * p.z * S); x.restore();
        }
      }
    };
  });
}
