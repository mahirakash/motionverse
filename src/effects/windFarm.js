function windFarm(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, T = [], waves = [], hz = 0, wind = 1;
    function build() {
      T = []; waves = []; hz = s.h * 0.66;
      var n = Math.round(9 * s.density) + 4;
      for (var i = 0; i < n; i++) {
        var d = i / (n - 1), k = 1 / (1 + d * 6.5);
        T.push({ d: d, k: k, x: s.w * (0.8 - 0.86 * (1 - k) / (1 - 1 / 7.5)), ph: Math.random() * 6.283, sp: 0.85 + Math.random() * 0.3 });
      }
      T.reverse();
      var m = Math.round(70 * s.density);
      for (var j = 0; j < m; j++) { var r = Math.random(); waves.push({ x: Math.random(), y: r * r, l: 0.02 + Math.random() * 0.06, p: Math.random() * 6.283 }); }
    }
    function blade(cx, cy, L, a, alpha) {
      var w = L * 0.075, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
      x.fillStyle = s.col(alpha, 0.55); x.beginPath();
      x.moveTo(cx + px * w * 0.5, cy + py * w * 0.5);
      x.quadraticCurveTo(cx + ca * L * 0.25 + px * w * 1.3, cy + sa * L * 0.25 + py * w * 1.3, cx + ca * L, cy + sa * L);
      x.quadraticCurveTo(cx + ca * L * 0.3 - px * w * 0.2, cy + sa * L * 0.3 - py * w * 0.2, cx - px * w * 0.5, cy - py * w * 0.5);
      x.closePath(); x.fill();
    }
    return {
      resize: build,
      frame: function (t, dt) {
        s.clear();
        var g = x.createLinearGradient(0, hz - s.h * 0.5, 0, hz);
        g.addColorStop(0, s.col(0)); g.addColorStop(1, s.col(0.1, 0.3));
        x.fillStyle = g; x.fillRect(0, 0, s.w, hz);
        var wg = x.createLinearGradient(0, hz, 0, s.h);
        wg.addColorStop(0, s.col(0.08, 0.2)); wg.addColorStop(1, s.col(0.02));
        x.fillStyle = wg; x.fillRect(0, hz, s.w, s.h - hz);
        var target = s.mx > -1e3 ? 0.6 + 2.2 * (s.mx / s.w) : 1;
        wind += (target - wind) * Math.min(1, dt * 1.5);
        x.lineCap = 'round';
        for (var j = 0; j < waves.length; j++) {
          var v = waves[j], yy = hz + 4 + v.y * (s.h - hz), sc = 0.3 + v.y, xx = ((v.x + t * 0.004 * sc) % 1) * s.w;
          x.strokeStyle = s.col(0.05 + 0.1 * v.y * (0.5 + 0.5 * Math.sin(t * 1.4 + v.p)), 0.4);
          x.lineWidth = 0.6 + v.y * 1.4; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + v.l * s.w * sc, yy); x.stroke();
        }
        var base = Math.min(s.w * 0.9, s.h * 1.05);
        for (var i = 0; i < T.length; i++) {
          var u = T[i], k = u.k, fog = 0.25 + 0.75 * k, H = base * 0.62 * k, by = hz + (s.h - hz) * 0.55 * k * k + 2, hy = by - H, tw = Math.max(1.2, H * 0.028);
          var rg = x.createLinearGradient(0, by, 0, by + H * 0.35);
          rg.addColorStop(0, s.col(0.14 * fog, 0.4)); rg.addColorStop(1, s.col(0));
          x.fillStyle = rg; x.fillRect(u.x - tw, by, tw * 2, H * 0.35);
          var tg = x.createLinearGradient(u.x - tw, 0, u.x + tw, 0);
          tg.addColorStop(0, s.col(0.75 * fog, 0.65)); tg.addColorStop(1, s.col(0.4 * fog, 0.2));
          x.fillStyle = tg; x.beginPath(); x.moveTo(u.x - tw, by); x.lineTo(u.x - tw * 0.55, hy); x.lineTo(u.x + tw * 0.55, hy); x.lineTo(u.x + tw, by); x.closePath(); x.fill();
          x.fillStyle = s.col(0.6 * fog, 0.5); x.fillRect(u.x - tw * 1.6, by - tw * 0.9, tw * 3.2, tw * 0.9);
          x.fillStyle = s.col(0.8 * fog, 0.6); x.beginPath(); x.ellipse(u.x - tw * 0.2, hy, tw * 1.8, tw * 1.1, 0, 0, 6.283); x.fill();
          u.ph += dt * 1.1 * u.sp * wind;
          var L = H * 0.52;
          for (var b = 0; b < 3; b++) blade(u.x + tw * 1.1, hy, L, u.ph + b * 2.0944, 0.85 * fog);
          x.fillStyle = s.col(fog, 0.8); x.beginPath(); x.arc(u.x + tw * 1.1, hy, tw * 0.9, 0, 6.283); x.fill();
          if (k > 0.5) { x.fillStyle = 'rgba(255,90,70,' + (0.5 + 0.5 * Math.sin(t * 3 + i)) * 0.8 + ')'; x.beginPath(); x.arc(u.x, hy - tw * 1.3, Math.max(1, tw * 0.3), 0, 6.283); x.fill(); }
        }
      }
    };
  });
}