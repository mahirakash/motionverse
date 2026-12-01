function tesseract(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, V = [], E = [], a1 = 0, a2 = 0, a3 = 0, sp = 1;
    for (var i = 0; i < 16; i++) V.push([(i & 1) ? 1 : -1, (i & 2) ? 1 : -1, (i & 4) ? 1 : -1, (i & 8) ? 1 : -1]);
    for (var a = 0; a < 16; a++) for (var b = a + 1; b < 16; b++) { var d = a ^ b; if ((d & (d - 1)) === 0) E.push([a, b]); }
    return {
      frame: function (t, dt) {
        var target = s.mx > -1e3 ? 0.4 + 2 * (s.mx / s.w) : 1;
        sp += (target - sp) * Math.min(1, dt * 2);
        a1 += dt * 0.5 * sp; a2 += dt * 0.31 * sp; a3 += dt * 0.17;
        var W = s.w, H = s.h, M = Math.min(W, H), cx = W / 2, cy = H / 2, P = [];
        s.clear();
        var glow = x.createRadialGradient(cx, cy, 0, cx, cy, M * 0.55);
        glow.addColorStop(0, s.col(0.18, 0.5)); glow.addColorStop(1, s.col(0));
        x.fillStyle = glow; x.fillRect(0, 0, W, H);
        var c1 = Math.cos(a1), s1 = Math.sin(a1), c2 = Math.cos(a2), s2 = Math.sin(a2), c3 = Math.cos(a3), s3 = Math.sin(a3);
        for (var i = 0; i < 16; i++) {
          var v = V[i], X = v[0], Y = v[1], Z = v[2], Wd = v[3];
          var X1 = X * c1 - Wd * s1, W1 = X * s1 + Wd * c1;
          var Y1 = Y * c2 - Z * s2, Z1 = Y * s2 + Z * c2;
          var Z2 = Z1 * c3 - W1 * s3, W2 = Z1 * s3 + W1 * c3;
          var k4 = 1.6 / (3 - W2), X3 = X1 * k4, Y3 = Y1 * k4, Z3 = Z2 * k4;
          var X4 = X3 * Math.cos(a3 * 0.7) - Z3 * Math.sin(a3 * 0.7), Z4 = X3 * Math.sin(a3 * 0.7) + Z3 * Math.cos(a3 * 0.7);
          var k3 = 3 / (4.2 - Z4);
          P.push([cx + X4 * k3 * M * 0.26, cy + Y3 * k3 * M * 0.26, Z4, W2]);
        }
        x.globalCompositeOperation = s.blend; x.lineCap = 'round';
        for (var e = 0; e < E.length; e++) {
          var p = P[E[e][0]], q = P[E[e][1]], dz = (p[2] + q[2]) / 2, dw = (p[3] + q[3]) / 2, al = 0.25 + 0.6 * (dz + 1.5) / 3;
          x.strokeStyle = (p[3] > 0) === (q[3] > 0) ? s.col(al, 0.5 + 0.4 * (dw + 1) / 2) : s.hsl(80, al * 0.8, 10);
          x.lineWidth = 1 + (dz + 1.5) * 0.9; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke();
        }
        for (var n = 0; n < 16; n++) {
          var pt = P[n], r = 2 + (pt[2] + 1.5) * 1.6, g = x.createRadialGradient(pt[0], pt[1], 0, pt[0], pt[1], r * 4);
          g.addColorStop(0, s.col(0.9, 0.95)); g.addColorStop(1, s.col(0));
          x.fillStyle = g; x.beginPath(); x.arc(pt[0], pt[1], r * 4, 0, 6.283); x.fill();
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}
