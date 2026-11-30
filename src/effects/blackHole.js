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
