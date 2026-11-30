function sunburst(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var cx = s.w / 2, cy = s.h * 0.62, R = Math.hypot(s.w, s.h), n = Math.round(18 * s.density) + 6, rot = t * 0.12 + (s.mx > -1e3 ? (s.mx / s.w - 0.5) * 0.6 : 0);
        for (var i = 0; i < n; i++) {
          var a = rot + i * 6.283 / n, wdt = 6.283 / n * (0.3 + 0.15 * Math.sin(t * 1.3 + i));
          var g = x.createRadialGradient(cx, cy, 0, cx, cy, R * 0.6); g.addColorStop(0, s.col(0.35, 0.4)); g.addColorStop(1, s.col(0));
          x.fillStyle = g; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R, a, a + wdt); x.closePath(); x.fill();
        }
        var c = x.createRadialGradient(cx, cy, 0, cx, cy, Math.min(s.w, s.h) * 0.22);
        c.addColorStop(0, s.col(1, 0.85)); c.addColorStop(0.5, s.col(0.6, 0.3)); c.addColorStop(1, s.col(0));
        x.fillStyle = c; x.beginPath(); x.arc(cx, cy, Math.min(s.w, s.h) * 0.22, 0, 6.283); x.fill();
      }
    };
  });
}
