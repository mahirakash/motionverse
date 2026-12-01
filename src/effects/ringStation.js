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
