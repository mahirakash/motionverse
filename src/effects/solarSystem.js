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
