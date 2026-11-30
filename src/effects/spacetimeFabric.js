function spacetimeFabric(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var M = [[Math.sin(t * 0.4) * 3, 8 + Math.cos(t * 0.4) * 3, 1.4], [Math.sin(t * 0.4 + 3.14) * 3, 8 + Math.cos(t * 0.4 + 3.14) * 3, 0.9]];
        if (s.mx > -1e3) M.push([(s.mx / s.w - 0.5) * 16, 4 + (1 - s.my / s.h) * 12, 1]);
        var hz = s.h * 0.28, f = s.w * 0.9, cam = 3.2, cx = s.w / 2, N = Math.round(26 * Math.min(1.5, s.density));
        function dep(X, Z) { var d = 0; for (var k = 0; k < M.length; k++) { var dx = X - M[k][0], dz = Z - M[k][1]; d += M[k][2] * 2.2 / (dx * dx + dz * dz + 1.2); } return d; }
        function P(X, Z) { var Y = -dep(X, Z); return [cx + X / Z * f * 0.5, hz + (cam - Y) / Z * f * 0.5]; }
        x.lineWidth = 1;
        for (var pass = 0; pass < 2; pass++) for (var i = 0; i <= N; i++) {
          x.beginPath();
          for (var j = 0; j <= 60; j++) {
            var X = pass ? -10 + 20 * i / N : -10 + 20 * j / 60, Z = pass ? 2 + 18 * j / 60 : 2 + 18 * i / N, p = P(X, Z);
            j ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]);
          }
          x.strokeStyle = s.col(pass ? 0.3 : 0.12 + 0.5 * (1 - i / N), 0.2); x.stroke();
        }
        for (var k = 0; k < M.length; k++) {
          var q = P(M[k][0], M[k][1]), r = M[k][2] * 14 / M[k][1] * 8; q[1] -= r * 1.2;
          var g = x.createRadialGradient(q[0] - r * 0.3, q[1] - r * 0.3, 1, q[0], q[1], r * 2.2); g.addColorStop(0, s.col(1, 0.85)); g.addColorStop(0.45, s.col(0.9)); g.addColorStop(1, s.col(0));
          x.fillStyle = g; x.beginPath(); x.arc(q[0], q[1], r * 2.2, 0, 6.283); x.fill();
        }
      }
    };
  });
}
