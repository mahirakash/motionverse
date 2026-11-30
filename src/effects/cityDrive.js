function cityDrive(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, off = 0, B = [];
    for (var l = 0; l < 2; l++) { var arr = []; for (var i = 0; i < 40; i++) arr.push({ w: 40 + Math.random() * 60, h: 60 + Math.random() * (l ? 120 : 200), win: Math.random() }); B.push(arr); }
    function wheel(cx, cy, r, a) {
      x.fillStyle = s.col(1, 0.2); x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.fill();
      x.fillStyle = s.bg === 'transparent' ? '#000' : s.bg; x.beginPath(); x.arc(cx, cy, r * 0.55, 0, 6.283); x.fill();
      x.strokeStyle = s.col(0.9, 0.3); x.lineWidth = Math.max(1, r * 0.1); x.beginPath();
      for (var k = 0; k < 5; k++) { var an = a + k * 1.2566; x.moveTo(cx, cy); x.lineTo(cx + Math.cos(an) * r * 0.5, cy + Math.sin(an) * r * 0.5); } x.stroke();
    }
    return {
      frame: function (t, dt) {
        var S = Math.min(s.w / 900, s.h / 500), sp = (s.mx > -1e3 ? 0.5 + s.mx / s.w * 2 : 1) * 300 * S;
        off += sp * dt; s.clear();
        var gy = s.h * 0.72;
        for (var l = 0; l < 2; l++) {
          var f = l ? 0.5 : 0.2, bx = -((off * f) % 3000), arr = B[l]; x.fillStyle = s.col(l ? 0.18 : 0.08);
          for (var i = 0; bx < s.w; i = (i + 1) % arr.length) {
            var b = arr[i], bw = b.w * S, bh = b.h * S * (l ? 1 : 1.3);
            x.fillRect(bx, gy - bh, bw - 4 * S, bh);
            if (l) { x.fillStyle = s.col(0.35, 0.5); for (var wy = gy - bh + 8 * S; wy < gy - 10 * S; wy += 14 * S) for (var wx = bx + 6 * S; wx < bx + bw - 12 * S; wx += 12 * S) if (((wx + wy) * 7 + i) % 5 > 2) x.fillRect(wx, wy, 5 * S, 6 * S); x.fillStyle = s.col(0.18); }
            bx += bw;
          }
        }
        x.fillStyle = s.col(0.1); x.fillRect(0, gy, s.w, s.h - gy);
        x.fillStyle = s.col(0.5); for (var dx = -(off % (80 * S)); dx < s.w; dx += 80 * S) x.fillRect(dx, gy + 30 * S, 40 * S, 3 * S);
        var cx = s.w * 0.45, bob = Math.sin(t * 18) * 1.2 * S, cy = gy + 12 * S + bob, r = 18 * S;
        var beam = x.createLinearGradient(cx + 110 * S, 0, cx + 360 * S, 0); beam.addColorStop(0, s.col(0.35, 0.7)); beam.addColorStop(1, s.col(0));
        x.fillStyle = beam; x.beginPath(); x.moveTo(cx + 108 * S, cy - 30 * S); x.lineTo(cx + 380 * S, cy - 60 * S); x.lineTo(cx + 380 * S, cy + 10 * S); x.closePath(); x.fill();
        x.fillStyle = s.col(0.95, 0.15); x.beginPath();
        x.moveTo(cx - 110 * S, cy - 8 * S); x.lineTo(cx - 110 * S, cy - 34 * S); x.quadraticCurveTo(cx - 100 * S, cy - 42 * S, cx - 60 * S, cy - 44 * S);
        x.lineTo(cx - 35 * S, cy - 70 * S); x.lineTo(cx + 40 * S, cy - 70 * S); x.lineTo(cx + 70 * S, cy - 44 * S); x.quadraticCurveTo(cx + 108 * S, cy - 40 * S, cx + 112 * S, cy - 24 * S); x.lineTo(cx + 112 * S, cy - 8 * S); x.closePath(); x.fill();
        x.fillStyle = s.bg === 'transparent' ? 'rgba(0,0,0,.5)' : s.bg; x.globalAlpha = 0.75;
        x.beginPath(); x.moveTo(cx - 28 * S, cy - 64 * S); x.lineTo(cx, cy - 64 * S); x.lineTo(cx, cy - 46 * S); x.lineTo(cx - 44 * S, cy - 46 * S); x.closePath(); x.fill();
        x.beginPath(); x.moveTo(cx + 8 * S, cy - 64 * S); x.lineTo(cx + 36 * S, cy - 64 * S); x.lineTo(cx + 58 * S, cy - 46 * S); x.lineTo(cx + 8 * S, cy - 46 * S); x.closePath(); x.fill(); x.globalAlpha = 1;
        x.fillStyle = s.col(1, 0.9); x.fillRect(cx + 104 * S, cy - 32 * S, 8 * S, 6 * S);
        wheel(cx - 62 * S, cy - 6 * S, r, off / r); wheel(cx + 66 * S, cy - 6 * S, r, off / r);
      }
    };
  });
}
