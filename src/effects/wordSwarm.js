function wordSwarm(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, P = [];
    function build() {
      var txt = String((s.o.text || 'MOTION')).slice(0, 14), oc = document.createElement('canvas'), w = Math.ceil(s.w), h = Math.ceil(s.h);
      oc.width = w; oc.height = h; var q = oc.getContext('2d');
      var fs = Math.min(h * 0.42, w * 0.92 / (txt.length * 0.66));
      q.font = '800 ' + fs + 'px system-ui,-apple-system,Segoe UI,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#fff';
      q.fillText(txt, w / 2, h / 2);
      var data = q.getImageData(0, 0, w, h).data, gap = Math.max(3, Math.round(5 / s.density)), old = P; P = [];
      for (var yy = 0; yy < h; yy += gap) for (var xx = 0; xx < w; xx += gap) if (data[(yy * w + xx) * 4 + 3] > 128) {
        var p = old[P.length] || { x: Math.random() * w, y: Math.random() * h, vx: 0, vy: 0 };
        p.tx = xx; p.ty = yy; P.push(p);
      }
    }
    return {
      resize: build,
      frame: function (t, dt) {
        s.clear(); x.fillStyle = s.col(0.95, 0.35);
        var k = Math.min(1, dt * 60);
        for (var i = 0; i < P.length; i++) {
          var p = P[i], dx = p.x - s.mx, dy = p.y - s.my, d2 = dx * dx + dy * dy;
          p.vx += (p.tx + Math.sin(t * 2 + i) * 0.6 - p.x) * 0.05 * k; p.vy += (p.ty - p.y) * 0.05 * k;
          if (d2 < 19600) { var d = Math.sqrt(d2) || 1, f = (140 - d) / 140 * 7 * k; p.vx += (-dy / d * f) - dx / d * f * 0.35; p.vy += (dx / d * f) - dy / d * f * 0.35; }
          p.vx *= 0.84; p.vy *= 0.84; p.x += p.vx * k; p.y += p.vy * k;
          x.fillRect(p.x, p.y, 2, 2);
        }
      }
    };
  });
}
