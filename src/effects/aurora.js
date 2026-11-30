function aurora(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, stars = [];
    return {
      resize: function () { stars = []; for (var i = 0; i < 120; i++) stars.push([Math.random() * s.w, Math.random() * s.h * 0.7, Math.random()]); },
      frame: function (t) {
        s.clear();
        for (var i = 0; i < (s.light ? 0 : stars.length); i++) { x.fillStyle = 'rgba(255,255,255,' + (0.2 + 0.5 * stars[i][2] * (0.6 + 0.4 * Math.sin(t * 2 + i))) + ')'; x.fillRect(stars[i][0], stars[i][1], 1.2, 1.2); }
        x.globalCompositeOperation = s.blend;
        var step = Math.max(2, Math.round(4 / s.density));
        for (var l = 0; l < 3; l++) {
          for (var px = 0; px < s.w; px += step) {
            var y0 = s.h * (0.3 + 0.09 * Math.sin(px * 0.004 + t * 0.5 + l * 1.7) + 0.05 * Math.sin(px * 0.013 - t * 0.8 + l));
            var len = s.h * (0.22 + 0.16 * (0.5 + 0.5 * Math.sin(px * 0.006 + t * 0.4 + l * 2.3)));
            var a = 0.08 + 0.1 * (0.5 + 0.5 * Math.sin(px * 0.02 + t * 1.3 + l * 3));
            var g = x.createLinearGradient(0, y0, 0, y0 + len);
            g.addColorStop(0, s.hsl(l * 28, 0)); g.addColorStop(0.15, s.hsl(l * 28, a * 1.4, 10)); g.addColorStop(1, s.hsl(l * 28 - 20, 0));
            x.fillStyle = g; x.fillRect(px, y0, step, len);
          }
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}
