function cometPass(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, D = [], st = [];
    return {
      resize: function () { st = []; for (var i = 0; i < 160; i++) st.push([Math.random() * s.w, Math.random() * s.h, Math.random()]); },
      frame: function (t, dt) {
        s.clear();
        for (var i = 0; i < st.length; i++) { x.fillStyle = s.col(0.2 + 0.5 * st[i][2], 0.8); x.fillRect(st[i][0], st[i][1], 1.2, 1.2); }
        var u = (t * 0.07 + 0.45) % 1.25 - 0.1, hx = s.w * (1.1 - u * 1.2), hy = s.h * (0.2 + u * 0.55 + Math.sin(u * 3) * 0.08);
        var sx = s.mx > -1e3 ? s.mx : -s.w * 0.3, sy = s.my > -1e3 ? s.my : s.h * 1.2, aw = Math.atan2(hy - sy, hx - sx);
        for (i = 0; i < Math.round(10 * s.density); i++) { var sp = 40 + Math.random() * 60, j = (Math.random() - 0.5) * 0.4; D.push({ x: hx, y: hy, vx: Math.cos(aw + j) * sp, vy: Math.sin(aw + j) * sp, l: 1, c: Math.random() < 0.5 }); }
        x.globalCompositeOperation = s.blend;
        var L = Math.min(s.w, s.h) * 0.9, g = x.createLinearGradient(hx, hy, hx + Math.cos(aw) * L, hy + Math.sin(aw) * L);
        g.addColorStop(0, s.hsl(-30, 0.6, 20)); g.addColorStop(1, s.hsl(-30, 0));
        x.strokeStyle = g; x.lineWidth = 3; x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx + Math.cos(aw) * L, hy + Math.sin(aw) * L); x.stroke();
        for (i = D.length - 1; i >= 0; i--) {
          var p = D[i]; p.l -= dt * 0.45; if (p.l <= 0) { D.splice(i, 1); continue; }
          if (p.c) { p.vx += 15 * dt; p.vy += 30 * dt; }
          p.x += p.vx * dt; p.y += p.vy * dt;
          x.fillStyle = p.c ? s.hsl(25, p.l * 0.5, 10) : s.col(p.l * 0.6, 0.5); var z = 1 + p.l * 2; x.fillRect(p.x, p.y, z, z);
        }
        var c = x.createRadialGradient(hx, hy, 0, hx, hy, 26); c.addColorStop(0, s.col(1, 1)); c.addColorStop(0.3, s.col(0.7, 0.5)); c.addColorStop(1, s.col(0));
        x.fillStyle = c; x.beginPath(); x.arc(hx, hy, 26, 0, 6.283); x.fill();
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}
