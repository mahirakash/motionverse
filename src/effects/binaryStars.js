function binaryStars(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, S = [];
    return {
      frame: function (t, dt) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, D = Math.min(s.w, s.h) * 0.3, a = t * 0.6, sq = 0.45;
        var ax = cx + Math.cos(a) * D * 0.35, ay = cy + Math.sin(a) * D * 0.35 * sq, bx = cx - Math.cos(a) * D * 0.9, by = cy - Math.sin(a) * D * 0.9 * sq;
        var big = Math.min(s.w, s.h) * 0.1, small = big * 0.28;
        for (var i = 0; i < Math.round(8 * s.density); i++) { var u = (Math.random() - 0.5) * 0.6; S.push({ x: ax + Math.cos(Math.atan2(by - ay, bx - ax) + u) * big, y: ay + Math.sin(Math.atan2(by - ay, bx - ax) + u) * big, vx: 0, vy: 0, l: 1 }); }
        x.strokeStyle = s.col(0.12, 0.3); x.beginPath(); x.ellipse(cx, cy, D * 0.9, D * 0.9 * sq, 0, 0, 6.283); x.stroke();
        var disc = x.createRadialGradient(bx, by, small, bx, by, small * 5); disc.addColorStop(0, s.hsl(-40, 0.7, 10)); disc.addColorStop(1, s.hsl(-40, 0)); x.fillStyle = disc; x.beginPath(); x.ellipse(bx, by, small * 5, small * 5 * sq, 0, 0, 6.283); x.fill();
        x.globalCompositeOperation = s.blend;
        for (i = S.length - 1; i >= 0; i--) {
          var p = S[i], dx = bx - p.x, dy = by - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
          p.vx += (dx / d * 900 / Math.max(30, d) * 3 - dy / d * 120) * dt; p.vy += (dy / d * 900 / Math.max(30, d) * 3 + dx / d * 120) * dt; p.vx *= 0.985; p.vy *= 0.985;
          p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt * 0.5;
          if (d < small || p.l <= 0) { S.splice(i, 1); continue; }
          x.fillStyle = s.hsl(-20 * (1 - p.l), p.l * 0.8, 15); x.fillRect(p.x, p.y, 2, 2);
        }
        var g = x.createRadialGradient(ax, ay, 0, ax, ay, big * 1.6); g.addColorStop(0, s.col(1, 0.8)); g.addColorStop(0.6, s.col(0.9)); g.addColorStop(1, s.col(0));
        x.fillStyle = g; x.beginPath(); x.arc(ax, ay, big * 1.6, 0, 6.283); x.fill();
        var h = x.createRadialGradient(bx, by, 0, bx, by, small * 2.5); h.addColorStop(0, s.hsl(-40, 1, 40)); h.addColorStop(0.4, s.hsl(-40, 0.9, 20)); h.addColorStop(1, s.hsl(-40, 0));
        x.fillStyle = h; x.beginPath(); x.arc(bx, by, small * 2.5, 0, 6.283); x.fill();
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}
