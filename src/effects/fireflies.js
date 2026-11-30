function fireflies(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, F = [], spr = document.createElement('canvas');
    spr.width = spr.height = 64; var q = spr.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, s.col(1, 0.8)); g.addColorStop(0.2, s.col(0.6, 0.2)); g.addColorStop(1, s.col(0)); q.fillStyle = g; q.fillRect(0, 0, 64, 64);
    return {
      resize: function () { F = []; for (var i = 0; i < Math.round(90 * s.density); i++) F.push({ x: Math.random() * s.w, y: Math.random() * s.h, a: Math.random() * 6.283, p: Math.random() * 6.283, z: 0.4 + Math.random() * 0.9 }); },
      frame: function (t, dt) {
        s.clear(); x.globalCompositeOperation = s.blend;
        for (var i = 0; i < F.length; i++) {
          var f = F[i]; f.a += (Math.random() - 0.5) * 2 * dt * 3;
          var vx = Math.cos(f.a) * 22 * f.z, vy = Math.sin(f.a) * 22 * f.z;
          if (s.mx > -1e3) { vx += (s.mx - f.x) * 0.25; vy += (s.my - f.y) * 0.25; }
          f.x += vx * dt; f.y += vy * dt;
          if (f.x < -20) f.x = s.w + 20; if (f.x > s.w + 20) f.x = -20; if (f.y < -20) f.y = s.h + 20; if (f.y > s.h + 20) f.y = -20;
          var b = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.2 + f.p), 3), z = 26 * f.z * (0.6 + b * 0.6);
          x.globalAlpha = b; x.drawImage(spr, f.x - z / 2, f.y - z / 2, z, z);
        }
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      }
    };
  });
}
