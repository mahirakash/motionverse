function equalizer(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var bw = Math.max(4, 12 / s.density), gap = bw * 0.45, n = Math.floor(s.w / (bw + gap)), off = (s.w - n * (bw + gap) + gap) / 2, cy = s.h * 0.62;
        for (var i = 0; i < n; i++) {
          var u = i / n, v = Math.abs(Math.sin(u * 9 + t * 1.7) * 0.5 + Math.sin(u * 23 - t * 2.9) * 0.3 + Math.sin(u * 3.3 + t * 0.9) * 0.4);
          var px = off + i * (bw + gap);
          if (s.mx > -1e3) v += Math.exp(-Math.pow(px - s.mx, 2) / 6000) * 0.6;
          var hh = s.h * 0.48 * (0.08 + Math.min(1, v) * 0.92);
          x.fillStyle = s.col(0.95, u * 0.5);
          x.beginPath(); x.roundRect ? x.roundRect(px, cy - hh, bw, hh, bw / 2) : x.rect(px, cy - hh, bw, hh); x.fill();
          x.fillStyle = s.col(0.18, u * 0.5);
          x.beginPath(); x.roundRect ? x.roundRect(px, cy + 4, bw, hh * 0.45, bw / 2) : x.rect(px, cy + 4, bw, hh * 0.45); x.fill();
        }
      }
    };
  });
}
