function tileWave(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var g = 34 / Math.sqrt(s.density), sz = g * 0.72, ox = s.mx > -1e3 ? s.mx : s.w * 0.15, oy = s.my > -1e3 ? s.my : s.h * 0.15;
        for (var py = g / 2; py < s.h + g; py += g) for (var px = g / 2; px < s.w + g; px += g) {
          var d = Math.hypot(px - ox, py - oy), ph = d * 0.012 - t * 1.6, c = Math.cos(ph), sx = Math.abs(c) * sz;
          x.fillStyle = c > 0 ? s.col(0.85, 0.15) : s.col(0.18, 0.4);
          x.save(); x.translate(px, py); x.rotate(Math.sin(ph) * 0.3); x.fillRect(-sx / 2, -sz / 2, sx, sz); x.restore();
        }
      }
    };
  });
}
