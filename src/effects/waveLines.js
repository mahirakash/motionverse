function waveLines(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var n = Math.round(26 * s.density) + 4, A = s.h * 0.05;
        x.lineWidth = 1.2;
        for (var i = 0; i < n; i++) {
          var base = s.h * (0.12 + 0.76 * i / (n - 1)), mid = 1 - Math.abs(i / (n - 1) - 0.5) * 2, st = s.my > -1e3 ? Math.exp(-Math.pow(base - s.my, 2) / 9000) * 2.2 : 0;
          x.strokeStyle = s.col(0.15 + mid * 0.65, mid * 0.4); x.beginPath();
          for (var px = -10; px <= s.w + 10; px += 8) {
            var y = base + (Math.sin(px * 0.008 + t * 1.1 + i * 0.28) * A + Math.sin(px * 0.017 - t * 0.7 + i * 0.4) * A * 0.5) * (1 + st) + Math.sin(px * 0.05 + t * 6) * st * 3;
            px < 0 ? x.moveTo(px, y) : x.lineTo(px, y);
          }
          x.stroke();
        }
      }
    };
  });
}
