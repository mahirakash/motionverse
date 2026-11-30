function endlessRunner(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, obs = [], y = 0, vy = 0, dist = 0, next = 1, jumpQ = false;
    function limb(x0, y0, a1, l1, a2, l2) { var x1 = x0 + Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.lineTo(x1 + Math.sin(a1 - a2) * l2, y1 + Math.cos(a1 - a2) * l2); x.stroke(); }
    return {
      frame: function (t, dt) {
        var S = Math.min(s.w, s.h) * 0.0035, gy = s.h * 0.72, sp = 330 * S, px = s.w * 0.22;
        while (s.clicks.length) { s.clicks.shift(); jumpQ = true; }
        dist += sp * dt; next -= dt;
        if (next <= 0) { var tall = Math.random() < 0.4; obs.push({ x: s.w + 20, w: (18 + Math.random() * 14) * S, h: (tall ? 46 : 26) * S }); next = 0.9 + Math.random() * 1.1; }
        var ahead = obs.some(function (b) { return b.x - px > 10 * S && b.x - px < 70 * S + b.h; });
        if ((ahead || jumpQ) && y === 0) { vy = -560 * S; jumpQ = false; }
        vy += 1500 * S * dt; y = Math.min(0, y + vy * dt); if (y === 0) vy = 0;
        s.clear();
        x.fillStyle = s.col(0.08);
        for (var i = 0; i < 6; i++) { var cxp = ((i * 260 * S - dist * 0.15) % (s.w + 300 * S) + s.w + 300 * S) % (s.w + 300 * S) - 150 * S; x.beginPath(); x.ellipse(cxp, s.h * 0.25 + (i % 3) * 22 * S, 50 * S, 14 * S, 0, 0, 6.283); x.fill(); }
        x.strokeStyle = s.col(0.55); x.lineWidth = 2; x.beginPath(); x.moveTo(0, gy); x.lineTo(s.w, gy); x.stroke();
        x.fillStyle = s.col(0.25);
        for (var gx = -(dist % (40 * S)); gx < s.w; gx += 40 * S) x.fillRect(gx, gy + 10 * S, 14 * S, 2);
        for (i = obs.length - 1; i >= 0; i--) {
          var b = obs[i]; b.x -= sp * dt; if (b.x < -60) { obs.splice(i, 1); continue; }
          x.fillStyle = s.col(0.85); x.beginPath(); x.roundRect ? x.roundRect(b.x, gy - b.h, b.w, b.h, 4 * S) : x.rect(b.x, gy - b.h, b.w, b.h); x.fill();
        }
        var L = 16 * S, p = t * 14, hy = gy - L * 2 + y - Math.abs(Math.sin(p)) * 3 * S * (y === 0 ? 1 : 0);
        x.lineCap = 'round'; x.strokeStyle = s.col(1, 0.25); x.lineWidth = 5 * S;
        for (var sd = 0; sd < 2; sd++) {
          var ph = p + sd * Math.PI, air = y < 0;
          limb(px, hy, air ? (sd ? 0.9 : -0.3) : 0.7 * Math.sin(ph), L, air ? (sd ? 1.6 : 0.4) : -(0.2 + 1.2 * Math.max(0, Math.sin(ph + 1.4))), L);
          limb(px + 4 * S, hy - L, air ? (sd ? -2.2 : 2) : -0.9 * Math.sin(ph), L * 0.7, -1.4, L * 0.6);
        }
        x.lineWidth = 6 * S; x.beginPath(); x.moveTo(px, hy); x.lineTo(px + 4 * S, hy - L * 1.1); x.stroke();
        x.fillStyle = s.col(1, 0.25); x.beginPath(); x.arc(px + 7 * S, hy - L * 1.1 - 8 * S, 6 * S, 0, 6.283); x.fill();
        x.fillStyle = s.col(0.7); x.font = '600 ' + Math.round(13 * S + 4) + 'px system-ui,sans-serif'; x.textAlign = 'right';
        x.fillText(Math.floor(dist / (20 * S)) + ' m', s.w - 16, 28);
      }
    };
  });
}
