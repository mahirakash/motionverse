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
