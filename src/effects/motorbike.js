function motorbike(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, off = 0, lines = [], puffs = [];
    for (var i = 0; i < 30; i++) lines.push({ y: Math.random(), x: Math.random(), l: 0.05 + Math.random() * 0.15 });
    return {
      frame: function (t, dt) {
        var S = Math.min(s.w / 900, s.h / 500) * 1.1, sp = (s.mx > -1e3 ? 0.5 + s.mx / s.w * 2 : 1.2), gy = s.h * 0.76, r = 40 * S;
        off += 400 * S * sp * dt; s.clear();
        x.lineCap = 'round';
        for (i = 0; i < lines.length; i++) { var L = lines[i]; L.x -= dt * sp * 1.4; if (L.x + L.l < 0) { L.x = 1; L.y = Math.random(); } x.strokeStyle = s.col(0.25); x.lineWidth = 1.5; x.beginPath(); x.moveTo(L.x * s.w, L.y * gy); x.lineTo((L.x + L.l) * s.w, L.y * gy); x.stroke(); }
        x.fillStyle = s.col(0.1); x.fillRect(0, gy, s.w, s.h - gy);
        x.fillStyle = s.col(0.5); for (var dx = -(off % (90 * S)); dx < s.w; dx += 90 * S) x.fillRect(dx, gy + 20 * S, 45 * S, 3 * S);
        var lean = Math.sin(t * 2) * 0.03, cx = s.w * 0.47, wheelie = s.over && s.my < s.h * 0.35 ? 0.18 : 0;
        x.save(); x.translate(cx - 70 * S, gy - r); x.rotate(-wheelie + lean); x.translate(-(cx - 70 * S), -(gy - r));
        var rw = [cx - 70 * S, gy - r], fw = [cx + 80 * S, gy - r], rot = off / r;
        [rw, fw].forEach(function (w) { x.fillStyle = s.col(1, 0.2); x.beginPath(); x.arc(w[0], w[1], r, 0, 6.283); x.fill(); x.fillStyle = s.bg === 'transparent' ? '#000' : s.bg; x.beginPath(); x.arc(w[0], w[1], r * 0.62, 0, 6.283); x.fill(); x.strokeStyle = s.col(0.6); x.lineWidth = 2 * S; x.beginPath(); for (var k = 0; k < 6; k++) { var an = rot + k * 1.047; x.moveTo(w[0], w[1]); x.lineTo(w[0] + Math.cos(an) * r * 0.6, w[1] + Math.sin(an) * r * 0.6); } x.stroke(); });
        x.fillStyle = s.col(0.95, 0.15); x.beginPath();
        x.moveTo(rw[0], rw[1]); x.lineTo(cx - 40 * S, gy - r - 50 * S); x.lineTo(cx + 30 * S, gy - r - 58 * S); x.lineTo(cx + 60 * S, gy - r - 40 * S); x.lineTo(fw[0], fw[1]); x.lineTo(cx + 10 * S, gy - r - 8 * S); x.closePath(); x.fill();
        x.strokeStyle = s.col(0.95, 0.15); x.lineWidth = 5 * S; x.beginPath(); x.moveTo(fw[0], fw[1]); x.lineTo(cx + 62 * S, gy - r - 72 * S); x.lineTo(cx + 48 * S, gy - r - 80 * S); x.stroke();
        x.fillStyle = s.col(1, 0.9); x.beginPath(); x.arc(cx + 76 * S, gy - r - 52 * S, 6 * S, 0, 6.283); x.fill();
        x.fillStyle = s.col(1, 0.4); var hip = [cx - 20 * S, gy - r - 62 * S];
        x.strokeStyle = s.col(1, 0.4); x.lineWidth = 12 * S; x.lineJoin = 'round';
        x.beginPath(); x.moveTo(hip[0], hip[1]); x.lineTo(cx + 18 * S, gy - r - 40 * S); x.lineTo(cx + 6 * S, gy - r - 12 * S); x.stroke();
        x.beginPath(); x.moveTo(hip[0], hip[1]); x.lineTo(cx + 20 * S, gy - r - 108 * S); x.stroke();
        x.lineWidth = 8 * S; x.beginPath(); x.moveTo(cx + 20 * S, gy - r - 104 * S); x.lineTo(cx + 44 * S, gy - r - 86 * S); x.lineTo(cx + 50 * S, gy - r - 78 * S); x.stroke();
        x.beginPath(); x.arc(cx + 32 * S, gy - r - 124 * S, 17 * S, 0, 6.283); x.fill();
        x.fillStyle = s.col(0.9, 0.85); x.beginPath(); x.ellipse(cx + 42 * S, gy - r - 124 * S, 8 * S, 6 * S, 0, 0, 6.283); x.fill();
        x.restore();
        if (Math.random() < dt * 20) puffs.push({ x: cx - 90 * S, y: gy - r - 10 * S, r: 4 * S, l: 1 });
        for (i = puffs.length - 1; i >= 0; i--) { var p = puffs[i]; p.l -= dt * 1.2; if (p.l <= 0) { puffs.splice(i, 1); continue; } p.x -= 250 * S * sp * dt; p.r += 25 * S * dt; x.fillStyle = s.col(p.l * 0.25, 0.5); x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill(); }
      }
    };
  });
}
