function radarSweep(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, bl = [];
    return {
      resize: function () { bl = []; for (var i = 0; i < Math.round(14 * s.density); i++) bl.push({ a: Math.random() * 6.283, r: 0.2 + Math.random() * 0.75, l: 0 }); },
      frame: function (t, dt) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) * 0.42, sw = (t * 1.3) % 6.283;
        x.strokeStyle = s.col(0.22); x.lineWidth = 1;
        for (var i = 1; i <= 4; i++) { x.beginPath(); x.arc(cx, cy, R * i / 4, 0, 6.283); x.stroke(); }
        x.beginPath(); x.moveTo(cx - R, cy); x.lineTo(cx + R, cy); x.moveTo(cx, cy - R); x.lineTo(cx, cy + R); x.stroke();
        for (i = 0; i < 40; i++) { x.fillStyle = s.col(0.3 * (1 - i / 40)); x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R, sw - (i + 1) * 0.025, sw - i * 0.025); x.closePath(); x.fill(); }
        x.strokeStyle = s.col(0.95, 0.4); x.lineWidth = 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(sw) * R, cy + Math.sin(sw) * R); x.stroke();
        for (i = 0; i < bl.length; i++) {
          var b = bl[i], d = ((sw - b.a) % 6.283 + 6.283) % 6.283;
          if (d < 0.08) b.l = 1; b.l = Math.max(0, b.l - dt * 0.45);
          if (b.l > 0) { var px = cx + Math.cos(b.a) * b.r * R, py = cy + Math.sin(b.a) * b.r * R; x.fillStyle = s.col(b.l, 0.6); x.beginPath(); x.arc(px, py, 3 + (1 - b.l) * 6, 0, 6.283); x.fill(); }
        }
      }
    };
  });
}
