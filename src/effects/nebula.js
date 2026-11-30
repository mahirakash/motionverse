function nebula(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, B = [], st = [];
    return {
      resize: function () {
        B = []; st = []; var n = Math.round(18 * s.density) + 6;
        for (var i = 0; i < n; i++) B.push({ x: 0.5 + (Math.random() - 0.5) * 0.8, y: 0.5 + (Math.random() - 0.5) * 0.6, r: 0.12 + Math.random() * 0.25, h: (Math.random() - 0.5) * 120, p: Math.random() * 6.283 });
        for (i = 0; i < 220; i++) st.push([Math.random() * s.w, Math.random() * s.h, Math.random()]);
      },
      frame: function (t) {
        s.clear();
        var M = Math.max(s.w, s.h), px = s.mx > -1e3 ? (s.mx / s.w - 0.5) : 0, py = s.my > -1e3 ? (s.my / s.h - 0.5) : 0;
        x.globalCompositeOperation = s.blend;
        for (var i = 0; i < B.length; i++) {
          var b = B[i], bx = (b.x + Math.sin(t * 0.05 + b.p) * 0.04 - px * 0.04 * b.r * 4) * s.w, by = (b.y + Math.cos(t * 0.04 + b.p) * 0.04 - py * 0.04 * b.r * 4) * s.h, r = b.r * M;
          var g = x.createRadialGradient(bx, by, 0, bx, by, r); g.addColorStop(0, s.hsl(b.h, s.light ? 0.22 : 0.16, 5)); g.addColorStop(1, s.hsl(b.h, 0));
          x.fillStyle = g; x.fillRect(bx - r, by - r, r * 2, r * 2);
        }
        x.globalCompositeOperation = 'source-over';
        for (i = 0; i < st.length; i++) { var q = st[i]; x.fillStyle = s.light ? s.col(0.5 * q[2], 1) : 'rgba(255,255,255,' + (0.3 + 0.7 * q[2] * (0.6 + 0.4 * Math.sin(t * 2 + i))) + ')'; var z = q[2] > 0.95 ? 2.2 : 1.1; x.fillRect(q[0] - px * 10 * q[2], q[1] - py * 10 * q[2], z, z); }
      }
    };
  });
}
