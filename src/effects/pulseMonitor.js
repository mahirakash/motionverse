function pulseMonitor(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, buf = [], acc = 0;
    function beat(u) {
      u = u % 1;
      if (u < 0.1) return Math.sin(u / 0.1 * Math.PI) * 0.08;
      if (u < 0.16) return 0;
      if (u < 0.18) return -0.12 * (u - 0.16) / 0.02;
      if (u < 0.21) return -0.12 + 1.12 * (u - 0.18) / 0.03;
      if (u < 0.24) return 1 - 1.3 * (u - 0.21) / 0.03;
      if (u < 0.27) return -0.3 + 0.3 * (u - 0.24) / 0.03;
      if (u < 0.45) return Math.sin((u - 0.3) / 0.15 * Math.PI) * 0.18 * (u > 0.3 ? 1 : 0);
      return 0;
    }
    return {
      frame: function (t, dt) {
        var rate = s.mx > -1e3 ? 1.1 + (1 - s.my / s.h) * 1.6 : 1.1, step = 2;
        acc += dt * rate;
        var n = Math.ceil(s.w / step); while (buf.length < n) buf.push(0);
        buf.push(beat(acc)); while (buf.length > n) buf.shift();
        s.clear();
        x.strokeStyle = s.col(0.08); x.lineWidth = 1; x.beginPath();
        for (var gx = 0; gx < s.w; gx += 24) { x.moveTo(gx, 0); x.lineTo(gx, s.h); }
        for (var gy = 0; gy < s.h; gy += 24) { x.moveTo(0, gy); x.lineTo(s.w, gy); }
        x.stroke();
        var base = s.h * 0.58, A = s.h * 0.38;
        for (var pass = 0; pass < 2; pass++) {
          x.strokeStyle = pass ? s.col(0.95, 0.4) : s.col(0.15); x.lineWidth = pass ? 2 : 8; x.lineJoin = 'round'; x.beginPath();
          for (var i = 0; i < buf.length; i++) { var px = i * step, py = base - buf[i] * A; i ? x.lineTo(px, py) : x.moveTo(px, py); }
          x.stroke();
        }
        var hy = base - buf[buf.length - 1] * A, g = x.createRadialGradient(s.w - 2, hy, 0, s.w - 2, hy, 30);
        g.addColorStop(0, s.col(0.9, 0.7)); g.addColorStop(1, s.col(0)); x.fillStyle = g; x.fillRect(s.w - 40, hy - 30, 40, 60);
      }
    };
  });
}
