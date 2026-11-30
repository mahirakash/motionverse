function dnaHelix(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var step = 16 / s.density, A = s.h * 0.2, pts = [];
        for (var px = -step; px < s.w + step; px += step) {
          var cy = s.h / 2 + Math.sin(px * 0.004 + t * 0.4) * s.h * 0.08, ph = px * 0.022 + t * 1.4;
          if (s.mx > -1e3) ph += Math.exp(-Math.pow(px - s.mx, 2) / 9000) * 1.5;
          var y1 = cy + Math.sin(ph) * A, y2 = cy - Math.sin(ph) * A, z = Math.cos(ph);
          x.strokeStyle = s.col(0.18); x.lineWidth = 1.5; x.beginPath(); x.moveTo(px, y1); x.lineTo(px, y2); x.stroke();
          pts.push([px, y1, z], [px, y2, -z]);
        }
        pts.sort(function (a, b) { return a[2] - b[2]; });
        for (var i = 0; i < pts.length; i++) { var p = pts[i], k = (p[2] + 1) / 2; x.fillStyle = s.col(0.25 + k * 0.75, k * 0.6); x.beginPath(); x.arc(p[0], p[1], 2 + k * 3.5, 0, 6.283); x.fill(); }
      }
    };
  });
}
