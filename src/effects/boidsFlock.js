function boidsFlock(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, B = [];
    return {
      resize: function () { B = []; for (var i = 0; i < Math.round(110 * s.density); i++) { var a = Math.random() * 6.283; B.push({ x: Math.random() * s.w, y: Math.random() * s.h, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80 }); } },
      frame: function (t, dt) {
        s.clear(); x.fillStyle = s.col(0.9, 0.3);
        for (var i = 0; i < B.length; i++) {
          var b = B[i], ax = 0, ay = 0, cx = 0, cy = 0, sx = 0, sy = 0, n = 0;
          for (var j = 0; j < B.length; j++) {
            if (i === j) continue; var c = B[j], dx = c.x - b.x, dy = c.y - b.y, d2 = dx * dx + dy * dy;
            if (d2 < 3600) { n++; ax += c.vx; ay += c.vy; cx += c.x; cy += c.y; if (d2 < 400) { sx -= dx; sy -= dy; } }
          }
          if (n) { b.vx += ((ax / n - b.vx) * 0.05 + (cx / n - b.x) * 0.01 + sx * 0.08) * dt * 30; b.vy += ((ay / n - b.vy) * 0.05 + (cy / n - b.y) * 0.01 + sy * 0.08) * dt * 30; }
          var mx = b.x - s.mx, my = b.y - s.my, md = mx * mx + my * my;
          if (md < 14400) { b.vx += mx / Math.sqrt(md + 1) * 400 * dt; b.vy += my / Math.sqrt(md + 1) * 400 * dt; }
          var sp = Math.hypot(b.vx, b.vy) || 1, lim = Math.max(60, Math.min(160, sp)); b.vx = b.vx / sp * lim; b.vy = b.vy / sp * lim;
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.x < -10) b.x = s.w + 10; if (b.x > s.w + 10) b.x = -10; if (b.y < -10) b.y = s.h + 10; if (b.y > s.h + 10) b.y = -10;
          var a = Math.atan2(b.vy, b.vx), ca = Math.cos(a), sa = Math.sin(a);
          x.beginPath(); x.moveTo(b.x + ca * 7, b.y + sa * 7); x.lineTo(b.x - ca * 5 - sa * 3.5, b.y - sa * 5 + ca * 3.5); x.lineTo(b.x - ca * 5 + sa * 3.5, b.y - sa * 5 - ca * 3.5); x.fill();
        }
      }
    };
  });
}
