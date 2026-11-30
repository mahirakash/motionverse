function pulsar(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, waves = [], lastP = 0;
    return {
      frame: function (t, dt) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, M = Math.max(s.w, s.h), R = Math.min(s.w, s.h) * 0.04, spin = t * 2.2, tilt = 0.45;
        x.strokeStyle = s.col(0.14, 0.3); x.lineWidth = 1;
        for (var k = 1; k <= 5; k++) { x.beginPath(); x.ellipse(cx - k * R * 1.6, cy, k * R * 1.6, k * R * 2.6, 0, 0, 6.283); x.stroke(); x.beginPath(); x.ellipse(cx + k * R * 1.6, cy, k * R * 1.6, k * R * 2.6, 0, 0, 6.283); x.stroke(); }
        if (Math.floor(t * 2.2 / Math.PI) !== lastP) { lastP = Math.floor(t * 2.2 / Math.PI); waves.push(0); }
        for (var i = waves.length - 1; i >= 0; i--) { waves[i] += dt * M * 0.35; if (waves[i] > M) { waves.splice(i, 1); continue; } x.strokeStyle = s.col(0.4 * (1 - waves[i] / M), 0.4); x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, waves[i], 0, 6.283); x.stroke(); }
        x.globalCompositeOperation = s.blend;
        for (var side = 0; side < 2; side++) {
          var a = -Math.PI / 2 + side * Math.PI + Math.sin(spin) * tilt, vis = 0.45 + 0.55 * Math.abs(Math.cos(spin));
          var ex = cx + Math.cos(a) * M, ey = cy + Math.sin(a) * M, g = x.createLinearGradient(cx, cy, ex, ey);
          g.addColorStop(0, s.col(0.9 * vis, 0.7)); g.addColorStop(0.5, s.col(0.15 * vis)); g.addColorStop(1, s.col(0));
          x.fillStyle = g; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a - 0.07) * M, cy + Math.sin(a - 0.07) * M); x.lineTo(cx + Math.cos(a + 0.07) * M, cy + Math.sin(a + 0.07) * M); x.closePath(); x.fill();
        }
        var c = x.createRadialGradient(cx, cy, 0, cx, cy, R * 4); c.addColorStop(0, s.col(1, 0.95)); c.addColorStop(0.25, s.col(0.8, 0.5)); c.addColorStop(1, s.col(0));
        x.fillStyle = c; x.beginPath(); x.arc(cx, cy, R * 4, 0, 6.283); x.fill();
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}
