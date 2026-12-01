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
