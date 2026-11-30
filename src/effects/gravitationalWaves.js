function gravitationalWaves(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, cyc = 0, rings = [], last = 0;
    return {
      frame: function (t, dt) {
        cyc += dt / 10; if (cyc > 1) { cyc = 0; rings = []; }
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, M = Math.max(s.w, s.h), m = Math.min(s.w, s.h), phase = cyc < 0.8 ? cyc / 0.8 : 1;
        var sep = m * 0.2 * Math.pow(1 - phase, 0.6) + 2, om = 1.5 + 20 * Math.pow(phase, 3), ang = t * om;
        if (cyc < 0.8 && t - last > Math.PI / om) { rings.push({ r: sep, a: 0.3 + phase * 0.7 }); last = t; }
        if (cyc >= 0.8 && cyc - dt / 10 < 0.8) for (var q = 0; q < 6; q++) rings.push({ r: q * 12, a: 1 });
        var g = 22 / Math.sqrt(s.density), bk = [[], [], [], []];
        for (var py = g / 2; py < s.h; py += g) for (var px = g / 2; px < s.w; px += g) {
          var dx = px - cx, dy = py - cy, d = Math.sqrt(dx * dx + dy * dy) || 1, off = 0;
          for (var i = 0; i < rings.length; i++) { var w = d - rings[i].r; if (Math.abs(w) < 40) off += Math.sin(w / 40 * Math.PI) * 7 * rings[i].a * Math.min(1, 200 / d) * (0.5 + 0.5 * Math.cos(2 * (Math.atan2(dy, dx) - ang))); }
          bk[Math.min(3, Math.floor(Math.abs(off) / 2))].push(px + dx / d * off, py + dy / d * off);
        }
        for (var b = 0; b < 4; b++) { var L = bk[b]; x.fillStyle = s.col(0.18 + b * 0.25, b * 0.2); for (var j = 0; j < L.length; j += 2) x.fillRect(L[j] - 1, L[j + 1] - 1, 2, 2); }
        for (i = rings.length - 1; i >= 0; i--) { rings[i].r += dt * m * 0.45; if (rings[i].r > M) rings.splice(i, 1); }
        x.globalCompositeOperation = s.blend;
        if (cyc < 0.8) {
          for (var k = 0; k < 2; k++) {
            var bx = cx + Math.cos(ang + k * Math.PI) * sep, by = cy + Math.sin(ang + k * Math.PI) * sep * 0.6, r = m * (0.03 + k * 0.008);
            var gl = x.createRadialGradient(bx, by, r * 0.6, bx, by, r * 2.6); gl.addColorStop(0, s.col(0.7, 0.6)); gl.addColorStop(1, s.col(0)); x.fillStyle = gl; x.beginPath(); x.arc(bx, by, r * 2.6, 0, 6.283); x.fill();
            x.fillStyle = s.light ? '#14121a' : '#000'; x.globalCompositeOperation = 'source-over'; x.beginPath(); x.arc(bx, by, r, 0, 6.283); x.fill(); x.globalCompositeOperation = s.blend;
          }
        } else {
          var e = (cyc - 0.8) / 0.2, rr = m * 0.045, fl = x.createRadialGradient(cx, cy, 0, cx, cy, m * 0.5 * (1 - e) + rr * 2);
          fl.addColorStop(0, s.col(1 - e, 1)); fl.addColorStop(1, s.col(0)); x.fillStyle = fl; x.fillRect(0, 0, s.w, s.h);
          x.globalCompositeOperation = 'source-over'; x.fillStyle = s.light ? '#14121a' : '#000'; x.beginPath(); x.arc(cx, cy, rr, 0, 6.283); x.fill();
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}
