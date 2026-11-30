function dotField(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var gap = 22 / Math.sqrt(s.density), ax = s.mx, ay = s.my;
        if (ax < -1e3) { ax = s.w * (0.5 + 0.35 * Math.sin(t * 0.7)); ay = s.h * (0.5 + 0.3 * Math.sin(t * 1.1)); }
        var bk = [[], [], [], []];
        for (var py = gap / 2; py < s.h; py += gap) for (var px = gap / 2; px < s.w; px += gap) {
          var dx = px - ax, dy = py - ay, d = Math.sqrt(dx * dx + dy * dy) || 1, f = Math.max(0, 1 - d / 140);
          f = f * f * (3 - 2 * f);
          bk[Math.min(3, Math.floor(f * 4))].push(px + dx / d * f * 16, py + dy / d * f * 16, 1.1 + f * 3.2);
        }
        for (var b = 0; b < 4; b++) {
          var L = bk[b]; x.fillStyle = s.col(0.22 + b * 0.26); x.beginPath();
          for (var q = 0; q < L.length; q += 3) { x.moveTo(L[q] + L[q + 2], L[q + 1]); x.arc(L[q], L[q + 1], L[q + 2], 0, 6.283); }
          x.fill();
        }
      }
    };
  });
}
