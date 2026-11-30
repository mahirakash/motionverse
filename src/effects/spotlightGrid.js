function spotlightGrid(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, lx = 0, ly = 0;
    return {
      frame: function (t) {
        var tx = s.mx > -1e3 ? s.mx : s.w * (0.5 + 0.35 * Math.sin(t * 0.6)), ty = s.my > -1e3 ? s.my : s.h * (0.5 + 0.3 * Math.cos(t * 0.8));
        lx += (tx - lx) * 0.12; ly += (ty - ly) * 0.12;
        s.clear();
        var gap = 36 / Math.sqrt(s.density), bk = [[], [], [], [], []], sz = gap - 6;
        for (var py = 3; py < s.h; py += gap) for (var px = 3; px < s.w; px += gap) {
          var dx = px + sz / 2 - lx, dy = py + sz / 2 - ly, I = Math.exp(-(dx * dx + dy * dy) / 26000);
          bk[Math.min(4, Math.floor(I * 5))].push(px, py);
        }
        for (var b = 0; b < 5; b++) {
          var L = bk[b]; x.strokeStyle = s.col(0.07 + b * 0.18, b * 0.1); x.fillStyle = s.col(b * 0.05);
          x.beginPath(); for (var q = 0; q < L.length; q += 2) x.rect(L[q] + 0.5, L[q + 1] + 0.5, sz, sz);
          x.fill(); x.stroke();
        }
        var g = x.createRadialGradient(lx, ly, 0, lx, ly, 220); g.addColorStop(0, s.col(0.18)); g.addColorStop(1, s.col(0));
        x.fillStyle = g; x.fillRect(0, 0, s.w, s.h);
      }
    };
  });
}
