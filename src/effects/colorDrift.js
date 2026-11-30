function colorDrift(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, n = 5;
    return {
      frame: function (t) {
        s.clear();
        var M = Math.max(s.w, s.h);
        for (var i = 0; i < n; i++) {
          var px = s.w * (0.5 + 0.38 * Math.sin(t * 0.21 * (1 + i * 0.13) + i * 1.9));
          var py = s.h * (0.5 + 0.38 * Math.cos(t * 0.17 * (1 + i * 0.11) + i * 2.6));
          if (i === 0 && s.mx > -1e3) { px = px * 0.4 + s.mx * 0.6; py = py * 0.4 + s.my * 0.6; }
          var r = M * (0.45 + 0.12 * Math.sin(t * 0.3 + i)) * (0.7 + s.density * 0.3);
          var g = x.createRadialGradient(px, py, 0, px, py, r);
          g.addColorStop(0, s.hsl(i * 16 - 30, 0.85, i % 2 ? 10 : -2, 10)); g.addColorStop(1, s.hsl(i * 16 - 30, 0));
          x.fillStyle = g; x.fillRect(0, 0, s.w, s.h);
        }
      }
    };
  });
}
