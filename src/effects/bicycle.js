function bicycle(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, off = 0;
    function ik(hx, hy, fx, fy, a, b, dir) {
      var dx = fx - hx, dy = fy - hy, d = Math.min(a + b - 0.01, Math.sqrt(dx * dx + dy * dy)), base = Math.atan2(dy, dx);
      var ang = Math.acos((a * a + d * d - b * b) / (2 * a * d)) * dir; return [hx + Math.cos(base + ang) * a, hy + Math.sin(base + ang) * a];
    }
    function wheel(cx, cy, r, rot) {
      x.strokeStyle = s.col(1, 0.2); x.lineWidth = Math.max(2, r * 0.09); x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.stroke();
      x.strokeStyle = s.col(0.35); x.lineWidth = 1; x.beginPath();
      for (var k = 0; k < 12; k++) { var an = rot + k * 0.5236; x.moveTo(cx, cy); x.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); } x.stroke();
    }
    return {
      frame: function (t, dt) {
        var S = Math.min(s.w / 900, s.h / 500) * 1.1, sp = (s.mx > -1e3 ? 0.4 + s.mx / s.w * 1.8 : 1), gy = s.h * 0.76, r = 52 * S;
        off += 200 * S * sp * dt; s.clear();
        for (var k = 0; k < 2; k++) { x.fillStyle = s.col(0.05 + k * 0.06); x.beginPath(); x.moveTo(0, gy);
          for (var px = 0; px <= s.w + 20; px += 20) x.lineTo(px, gy - (50 + k * 50) * S * (0.5 + 0.5 * Math.sin((px + off * (0.15 + k * 0.25)) * 0.004 + k))); x.lineTo(s.w, gy); x.closePath(); x.fill(); }
        x.strokeStyle = s.col(0.5); x.lineWidth = 2; x.beginPath(); x.moveTo(0, gy); x.lineTo(s.w, gy); x.stroke();
        var cx = s.w * 0.47, rw = [cx - 85 * S, gy - r], fw = [cx + 85 * S, gy - r], rot = off / r, bb = [cx - 10 * S, gy - r + 4 * S];
        wheel(rw[0], rw[1], r, rot); wheel(fw[0], fw[1], r, rot);
        var seat = [cx - 30 * S, gy - r - 62 * S], bar = [cx + 62 * S, gy - r - 70 * S];
        x.strokeStyle = s.col(1, 0.2); x.lineWidth = 4 * S; x.lineJoin = 'round'; x.lineCap = 'round'; x.beginPath();
        x.moveTo(rw[0], rw[1]); x.lineTo(bb[0], bb[1]); x.lineTo(seat[0], seat[1] + 8 * S); x.lineTo(rw[0], rw[1]);
        x.moveTo(bb[0], bb[1]); x.lineTo(bar[0] - 8 * S, bar[1] + 12 * S); x.lineTo(seat[0], seat[1] + 8 * S);
        x.moveTo(fw[0], fw[1]); x.lineTo(bar[0], bar[1]); x.lineTo(bar[0] - 14 * S, bar[1] - 4 * S); x.stroke();
        x.lineWidth = 6 * S; x.beginPath(); x.moveTo(seat[0] - 12 * S, seat[1]); x.lineTo(seat[0] + 10 * S, seat[1]); x.stroke();
        var crank = 22 * S, ca = off / (r * 0.55), hip = [seat[0] + 2 * S, seat[1] - 6 * S], sh = [hip[0] + 55 * S, hip[1] - 52 * S];
        for (var side = 0; side < 2; side++) {
          var a = ca + side * Math.PI, pd = [bb[0] + Math.cos(a) * crank, bb[1] + Math.sin(a) * crank];
          x.strokeStyle = side ? s.col(1, 0.4) : s.col(0.45); x.lineWidth = 8 * S;
          var kn = ik(hip[0], hip[1], pd[0], pd[1], 52 * S, 50 * S, -1);
          x.beginPath(); x.moveTo(hip[0], hip[1]); x.lineTo(kn[0], kn[1]); x.lineTo(pd[0], pd[1]); x.stroke();
          x.strokeStyle = s.col(0.8); x.lineWidth = 3 * S; x.beginPath(); x.moveTo(bb[0], bb[1]); x.lineTo(pd[0], pd[1]); x.stroke();
        }
        x.strokeStyle = s.col(1, 0.4); x.lineWidth = 11 * S; x.beginPath(); x.moveTo(hip[0], hip[1]); x.lineTo(sh[0], sh[1]); x.stroke();
        x.lineWidth = 7 * S; var el2 = ik(sh[0], sh[1], bar[0] - 12 * S, bar[1] - 4 * S, 30 * S, 30 * S, 1);
        x.beginPath(); x.moveTo(sh[0], sh[1]); x.lineTo(el2[0], el2[1]); x.lineTo(bar[0] - 12 * S, bar[1] - 4 * S); x.stroke();
        x.fillStyle = s.col(1, 0.4); x.beginPath(); x.arc(sh[0] + 14 * S, sh[1] - 18 * S, 14 * S, 0, 6.283); x.fill();
        x.fillStyle = s.col(0.9, 0.15); x.beginPath(); x.ellipse(sh[0] + 12 * S, sh[1] - 26 * S, 17 * S, 9 * S, -0.2, Math.PI, 0); x.fill();
      }
    };
  });
}
