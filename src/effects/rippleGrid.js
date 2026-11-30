function rippleGrid(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, rip = [], next = 0;
    return {
      frame: function (t, dt) {
        while (s.clicks.length) { var c = s.clicks.shift(); rip.push({ x: c.x, y: c.y, t: t }); }
        if (t > next) { rip.push({ x: Math.random() * s.w, y: Math.random() * s.h, t: t }); next = t + 1.8; }
        rip = rip.filter(function (r) { return t - r.t < 4; });
        s.clear();
        var gap = 28 / Math.sqrt(s.density), cols = Math.ceil(s.w / gap) + 1, rows = Math.ceil(s.h / gap) + 1, pts = [], dots = [];
        for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
          var px = i * gap, py = j * gap, ox = 0, oy = 0, e = 0;
          for (var k = 0; k < rip.length; k++) {
            var r = rip[k], a = t - r.t, dx = px - r.x, dy = py - r.y, d = Math.sqrt(dx * dx + dy * dy) || 1, f = a * 240 - d;
            var amp = 14 * Math.exp(-a * 1.1) * Math.exp(-f * f / 1800);
            ox += dx / d * amp; oy += dy / d * amp; e += amp;
          }
          pts.push(px + ox, py + oy); if (e > 2) dots.push(px + ox, py + oy, Math.min(1, e / 12));
        }
        x.strokeStyle = s.col(0.2); x.lineWidth = 1; x.beginPath();
        for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) { var q = (j * cols + i) * 2; i ? x.lineTo(pts[q], pts[q + 1]) : x.moveTo(pts[q], pts[q + 1]); }
        for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) { q = (j * cols + i) * 2; j ? x.lineTo(pts[q], pts[q + 1]) : x.moveTo(pts[q], pts[q + 1]); }
        x.stroke();
        for (q = 0; q < dots.length; q += 3) { x.fillStyle = s.col(dots[q + 2], 0.5); x.fillRect(dots[q] - 1.5, dots[q + 1] - 1.5, 3, 3); }
      }
    };
  });
}
