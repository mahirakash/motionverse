function teslaArcs(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, bolts = [], next = 0;
    function bolt(x1, y1, x2, y2, dis) {
      var pts = [[x1, y1], [x2, y2]];
      for (var it = 0; it < 6; it++) {
        var np = [pts[0]];
        for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], m = (Math.random() - 0.5) * dis; np.push([(a[0] + b[0]) / 2 - dy * m / 100, (a[1] + b[1]) / 2 + dx * m / 100], b); }
        pts = np; dis *= 0.55;
      }
      return pts;
    }
    return {
      frame: function (t, dt) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) * 0.09;
        if (t > next) {
          var n = 1 + Math.round(Math.random() * 2 * s.density);
          for (var k = 0; k < n; k++) {
            var tx, ty; if (s.mx > -1e3 && k === 0) { tx = s.mx; ty = s.my; } else { var a = Math.random() * 6.283, d = Math.min(s.w, s.h) * (0.3 + Math.random() * 0.25); tx = cx + Math.cos(a) * d * 1.4; ty = cy + Math.sin(a) * d; }
            bolts.push({ p: bolt(cx, cy, tx, ty, 60), a: 1 });
          }
          next = t + 0.08 + Math.random() * 0.15;
        }
        var g = x.createRadialGradient(cx, cy, 0, cx, cy, R * 3); g.addColorStop(0, s.col(0.9, 0.8)); g.addColorStop(0.3, s.col(0.4)); g.addColorStop(1, s.col(0));
        x.fillStyle = g; x.fillRect(0, 0, s.w, s.h);
        x.globalCompositeOperation = s.blend; x.lineJoin = 'round';
        for (var i = bolts.length - 1; i >= 0; i--) {
          var b = bolts[i]; b.a -= dt * 4; if (b.a <= 0) { bolts.splice(i, 1); continue; }
          for (var pass = 0; pass < 2; pass++) {
            x.strokeStyle = pass ? s.col(b.a, 0.8) : s.col(b.a * 0.25); x.lineWidth = pass ? 1.4 : 6; x.beginPath();
            for (var q = 0; q < b.p.length; q++) q ? x.lineTo(b.p[q][0], b.p[q][1]) : x.moveTo(b.p[q][0], b.p[q][1]);
            x.stroke();
          }
        }
        x.globalCompositeOperation = 'source-over';
        x.fillStyle = s.col(1, 0.9); x.beginPath(); x.arc(cx, cy, R * 0.5, 0, 6.283); x.fill();
      }
    };
  });
}
