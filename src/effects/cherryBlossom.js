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
