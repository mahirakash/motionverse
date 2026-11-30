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
