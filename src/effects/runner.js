function runner(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, dust = [], off = 0, jy = 0, jv = 0;
    function limb(x0, y0, a1, l1, a2, l2) { var x1 = x0 + Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.lineTo(x1 + Math.sin(a1 - a2) * l2, y1 + Math.cos(a1 - a2) * l2); x.stroke(); return [x1 + Math.sin(a1 - a2) * l2, y1 + Math.cos(a1 - a2) * l2]; }
    return {
      frame: function (t, dt) {
        s.clear();
        var gy = s.h * 0.74, S = Math.min(s.w, s.h) * 0.0042, sp = 1 + (s.mx > -1e3 ? s.mx / s.w : 0.3) * 1.2, p = t * 9 * sp;
        off += dt * 260 * sp * S;
        for (var k = 0; k < 2; k++) {
          x.fillStyle = s.col(0.06 + k * 0.06); x.beginPath(); x.moveTo(0, gy);
          for (var px = 0; px <= s.w + 20; px += 20) x.lineTo(px, gy - (40 + k * 30) * S * 3 * (0.5 + 0.5 * Math.sin((px + off * (0.2 + k * 0.25)) * 0.004 + k * 2)));
          x.lineTo(s.w, gy); x.closePath(); x.fill();
        }
        x.strokeStyle = s.col(0.5); x.lineWidth = 2; x.beginPath(); x.moveTo(0, gy); x.lineTo(s.w, gy); x.stroke();
        x.strokeStyle = s.col(0.25); x.setLineDash([24 * S, 40 * S]); x.lineDashOffset = off; x.beginPath(); x.moveTo(0, gy + 14 * S); x.lineTo(s.w, gy + 14 * S); x.stroke(); x.setLineDash([]);
        while (s.clicks.length) { s.clicks.shift(); if (jy === 0) jv = -430 * S; }
        jv += 1700 * S * dt; jy = Math.min(0, jy + jv * dt);
        if (jy === 0 && jv > 0) { if (jv > 300 * S) for (var dd = 0; dd < 10; dd++) dust.push({ x: s.w * 0.42, y: gy, vx: (Math.random() - 0.5) * 220, vy: -30 - Math.random() * 60, l: 1 }); jv = 0; }
        var air = jy < 0, cx = s.w * 0.42, L = 34 * S, bob = air ? 0 : Math.abs(Math.sin(p)) * 7 * S, hy = gy - L * 2.05 + bob + jy, lean = 0.22;
        x.lineCap = 'round'; x.lineJoin = 'round';
        for (var side = 0; side < 2; side++) {
          var ph = p + side * Math.PI, far = side === 0;
          x.strokeStyle = far ? s.col(0.45) : s.col(1, 0.2); x.lineWidth = 9 * S;
          var th = air ? (side ? 0.9 : -0.4) : 0.75 * Math.sin(ph), kn = air ? (side ? 1.7 : 0.5) : 0.25 + 1.25 * Math.max(0, Math.sin(ph + 1.4)), ft = limb(cx, hy, th, L, kn, L);
          if (!far && !air && ft[1] > gy - 3 * S && Math.random() < 0.5) dust.push({ x: ft[0], y: gy, vx: -60 - Math.random() * 80, vy: -20 - Math.random() * 40, l: 1 });
          var sh = [cx + Math.sin(lean) * L * 1.15, hy - Math.cos(lean) * L * 1.15], ar = -0.9 * Math.sin(ph);
          x.lineWidth = 7 * S; limb(sh[0], sh[1], ar, L * 0.72, -1.5, L * 0.62);
          if (side === 0) {
            x.strokeStyle = s.col(1, 0.2); x.lineWidth = 11 * S; x.beginPath(); x.moveTo(cx, hy); x.lineTo(sh[0], sh[1]); x.stroke();
            x.fillStyle = s.col(1, 0.2); x.beginPath(); x.arc(sh[0] + Math.sin(lean) * 16 * S, sh[1] - 18 * S, 11 * S, 0, 6.283); x.fill();
          }
        }
        for (var i = dust.length - 1; i >= 0; i--) { var d = dust[i]; d.l -= dt * 1.8; if (d.l <= 0) { dust.splice(i, 1); continue; } d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 80 * dt; x.fillStyle = s.col(d.l * 0.4); x.beginPath(); x.arc(d.x, d.y, (1 - d.l) * 5 * S + 1, 0, 6.283); x.fill(); }
      }
    };
  });
}
