function constellation(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, N = [];
    return {
      resize: function () {
        var n = Math.round(s.w * s.h / 9000 * s.density); N = [];
        for (var i = 0; i < n; i++) N.push({ x: Math.random() * s.w, y: Math.random() * s.h, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30 });
      },
      frame: function (t, dt) {
        s.clear();
        var D = 120, bk = [[], [], []];
        for (var i = 0; i < N.length; i++) {
          var p = N[i]; p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.x < 0 || p.x > s.w) p.vx *= -1; if (p.y < 0 || p.y > s.h) p.vy *= -1;
        }
        for (i = 0; i < N.length; i++) {
          var a = N[i];
          for (var j = i + 1; j < N.length; j++) {
            var b = N[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
            if (d < D * D) bk[Math.min(2, Math.floor((1 - Math.sqrt(d) / D) * 3))].push(a.x, a.y, b.x, b.y);
          }
          var mx = a.x - s.mx, my = a.y - s.my;
          if (mx * mx + my * my < 32400) bk[2].push(a.x, a.y, s.mx, s.my);
        }
        x.lineWidth = 1;
        for (var k = 0; k < 3; k++) {
          var L = bk[k]; x.strokeStyle = s.col(0.1 + k * 0.22, 0.2); x.beginPath();
          for (var q = 0; q < L.length; q += 4) { x.moveTo(L[q], L[q + 1]); x.lineTo(L[q + 2], L[q + 3]); }
          x.stroke();
        }
        x.fillStyle = s.col(0.95, 0.5); x.beginPath();
        for (i = 0; i < N.length; i++) { x.moveTo(N[i].x + 1.8, N[i].y); x.arc(N[i].x, N[i].y, 1.8, 0, 6.283); }
        x.fill();
      }
    };
  });
}
