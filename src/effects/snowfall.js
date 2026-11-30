function snowfall(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, F = [];
    return {
      resize: function () { F = []; for (var i = 0; i < Math.round(260 * s.density); i++) F.push({ x: Math.random() * s.w, y: Math.random() * s.h, z: Math.random(), p: Math.random() * 6.283 }); },
      frame: function (t, dt) {
        s.clear();
        for (var b = 0; b < 3; b++) {
          x.fillStyle = s.col(0.35 + b * 0.3, 0.6); x.beginPath();
          for (var i = 0; i < F.length; i++) {
            var f = F[i]; if (Math.floor(f.z * 3) !== b) continue;
            var sp = 20 + f.z * 50; f.y += sp * dt; f.x += Math.sin(t * 0.8 + f.p) * 18 * dt * (0.5 + f.z);
            var dx = f.x - s.mx, dy = f.y - s.my, d2 = dx * dx + dy * dy;
            if (d2 < 6400) { var d = Math.sqrt(d2) || 1; f.x += dx / d * 90 * dt; f.y += dy / d * 40 * dt; }
            if (f.y > s.h + 5) { f.y = -5; f.x = Math.random() * s.w; } if (f.x > s.w + 5) f.x = -5; if (f.x < -5) f.x = s.w + 5;
            var r = 0.8 + f.z * 2.4; x.moveTo(f.x + r, f.y); x.arc(f.x, f.y, r, 0, 6.283);
          }
          x.fill();
        }
      }
    };
  });
}
