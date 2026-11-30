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
