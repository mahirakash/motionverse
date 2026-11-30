function pendulumWave(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var n = Math.round(18 * s.density) + 6, top = s.h * 0.08, span = s.w * 0.8, left = s.w * 0.1, maxL = s.h * 0.78;
        x.strokeStyle = s.col(0.5); x.lineWidth = 2; x.beginPath(); x.moveTo(left - 10, top); x.lineTo(left + span + 10, top); x.stroke();
        for (var i = 0; i < n; i++) {
          var w = 6.283 * (30 + i) / 60, L = Math.min(maxL, 9.81 / (w * w) * maxL * 1.1), amp = 0.45, a = amp * Math.cos(w * t * 0.5);
          var ax = left + span * i / (n - 1), bx = ax + Math.sin(a) * L, by = top + Math.cos(a) * L;
          x.strokeStyle = s.col(0.25); x.lineWidth = 1; x.beginPath(); x.moveTo(ax, top); x.lineTo(bx, by); x.stroke();
          var g = x.createRadialGradient(bx - 3, by - 3, 1, bx, by, 10); g.addColorStop(0, s.col(1, 0.8)); g.addColorStop(1, s.col(0.85));
          x.fillStyle = g; x.beginPath(); x.arc(bx, by, 8, 0, 6.283); x.fill();
        }
      }
    };
  });
}
