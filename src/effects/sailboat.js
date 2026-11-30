function sailboat(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, storm = 0;
    function wave(px, t, k) { return Math.sin(px * 0.008 + t * (1 + k * 0.3) + k) * (12 + k * 6) * (1 + storm) + Math.sin(px * 0.021 - t * 1.4 + k * 2) * 5 * (1 + storm); }
    return {
      frame: function (t) {
        s.clear(); storm += ((s.over ? 1 - s.my / s.h : 0.2) * 1.6 - storm) * 0.03;
        var sun = x.createRadialGradient(s.w * 0.72, s.h * 0.3, 0, s.w * 0.72, s.h * 0.3, s.h * 0.2); sun.addColorStop(0, s.col(0.8, 0.7)); sun.addColorStop(0.4, s.col(0.3)); sun.addColorStop(1, s.col(0));
        x.fillStyle = sun; x.fillRect(0, 0, s.w, s.h);
        var base = s.h * 0.6, bx = s.w * 0.42;
        for (var k = 2; k >= 0; k--) {
          if (k === 1) {
            var y0 = base + 10 + wave(bx - 40, t, 1), y1 = base + 10 + wave(bx + 40, t, 1), by = (y0 + y1) / 2, ang = Math.atan2(y1 - y0, 80), S = Math.min(s.w, s.h) / 500;
            x.save(); x.translate(bx, by); x.rotate(ang);
            x.fillStyle = s.col(1, 0.25); x.beginPath(); x.moveTo(-60 * S, -10 * S); x.lineTo(60 * S, -10 * S); x.lineTo(42 * S, 10 * S); x.lineTo(-44 * S, 10 * S); x.closePath(); x.fill();
            x.strokeStyle = s.col(1, 0.25); x.lineWidth = 3 * S; x.beginPath(); x.moveTo(0, -10 * S); x.lineTo(0, -120 * S); x.stroke();
            var bil = Math.sin(t * 1.3) * 6 * S;
            x.fillStyle = s.col(0.95, 0.75); x.beginPath(); x.moveTo(4 * S, -116 * S); x.quadraticCurveTo(50 * S + bil, -60 * S, 52 * S, -18 * S); x.lineTo(4 * S, -18 * S); x.closePath(); x.fill();
            x.fillStyle = s.col(0.8, 0.5); x.beginPath(); x.moveTo(-4 * S, -104 * S); x.quadraticCurveTo(-36 * S + bil * 0.6, -60 * S, -40 * S, -22 * S); x.lineTo(-4 * S, -22 * S); x.closePath(); x.fill();
            x.restore();
          }
          x.fillStyle = s.col(0.1 + (2 - k) * 0.11, k * 0.1); x.beginPath(); x.moveTo(0, s.h);
          for (var px = 0; px <= s.w + 10; px += 10) x.lineTo(px, base + k * 24 + wave(px, t, k)); x.lineTo(s.w, s.h); x.closePath(); x.fill();
        }
      }
    };
  });
}
