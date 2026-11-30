function cosmicWeb(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, N = [], F = [], P = [];
    function build() {
      N = []; F = []; P = []; var n = Math.round(14 * s.density) + 6, W = s.w * 1.3, H = s.h * 1.3;
      for (var i = 0; i < n; i++) N.push([Math.random() * W - s.w * 0.15, Math.random() * H - s.h * 0.15, 0.5 + Math.random()]);
      for (i = 0; i < n; i++) { var dists = N.map(function (q, j) { return [Math.hypot(q[0] - N[i][0], q[1] - N[i][1]), j]; }).sort(function (a, b) { return a[0] - b[0]; }); for (var k = 1; k <= 3; k++) if (dists[k][1] > i) F.push([i, dists[k][1]]); }
      F.forEach(function (f) { for (var k = 0; k < Math.round(70 * s.density); k++) P.push([f[0], f[1], Math.random(), (Math.random() - 0.5) * 2, Math.random()]); });
    }
    return {
      resize: build,
      frame: function (t) {
        s.clear();
        var px = s.mx > -1e3 ? (s.mx / s.w - 0.5) * 30 : Math.sin(t * 0.1) * 20, py = s.my > -1e3 ? (s.my / s.h - 0.5) * 30 : Math.cos(t * 0.13) * 15;
        x.globalCompositeOperation = s.blend;
        var bk = [[], [], []];
        for (var i = 0; i < P.length; i++) {
          var p = P[i], a = N[p[0]], b = N[p[1]], u = p[2], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
          var spread = (p[3] * 14) * Math.sin(u * Math.PI) + Math.sin(t * 0.3 + p[4] * 6) * 2, depth = 0.5 + p[4] * 0.5;
          bk[Math.floor(p[4] * 3)].push(a[0] + dx * u - dy / L * spread + px * depth, a[1] + dy * u + dx / L * spread + py * depth);
        }
        for (var c = 0; c < 3; c++) { var B = bk[c]; x.fillStyle = s.col(0.25 + c * 0.25, c * 0.2); for (var j = 0; j < B.length; j += 2) x.fillRect(B[j], B[j + 1], 1 + c * 0.4, 1 + c * 0.4); }
        for (i = 0; i < N.length; i++) {
          var nx = N[i][0] + px, ny = N[i][1] + py, r = 18 * N[i][2] * (1 + 0.08 * Math.sin(t + i));
          var g = x.createRadialGradient(nx, ny, 0, nx, ny, r * 2.5); g.addColorStop(0, s.col(0.8, 0.7)); g.addColorStop(0.3, s.col(0.25, 0.2)); g.addColorStop(1, s.col(0));
          x.fillStyle = g; x.beginPath(); x.arc(nx, ny, r * 2.5, 0, 6.283); x.fill();
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}
