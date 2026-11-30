function exoplanetTransit(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, curve = [], acc = 0;
    return {
      frame: function (t, dt) {
        s.clear();
        var cx = s.w * 0.5, cy = s.h * 0.36, R = Math.min(s.w, s.h) * 0.2, per = 7, u = (t % per) / per, pr = R * (s.over ? 0.3 : 0.2);
        var px = cx + (u * 2 - 1) * R * 2.2, py = cy + R * 0.25, front = u > 0.1 && u < 0.9;
        var g = x.createRadialGradient(cx, cy, 0, cx, cy, R * 1.8); g.addColorStop(0, s.col(0.5, 0.6)); g.addColorStop(1, s.col(0)); x.fillStyle = g; x.fillRect(0, 0, s.w, s.h);
        var sg = x.createRadialGradient(cx - R * 0.2, cy - R * 0.2, 0, cx, cy, R); sg.addColorStop(0, s.col(1, 0.95)); sg.addColorStop(0.75, s.col(1, 0.5)); sg.addColorStop(1, s.col(0.9, 0.1));
        x.fillStyle = sg; x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.fill();
        var dx = Math.abs(px - cx), ov = 0;
        if (dx < R + pr) { var d = dx, a = Math.min(1, Math.max(0, (R + pr - d) / (2 * pr))); ov = a * (pr * pr) / (R * R); }
        x.fillStyle = s.light ? '#1b1820' : '#08060a'; x.beginPath(); x.arc(px, py, pr, 0, 6.283); x.fill();
        x.strokeStyle = s.col(0.4, 0.6); x.lineWidth = 1; x.stroke();
        acc += dt; if (acc > 0.03) { acc = 0; curve.push(1 - ov); if (curve.length > 240) curve.shift(); }
        var gx = s.w * 0.08, gw = s.w * 0.84, gy = s.h * 0.72, gh = s.h * 0.2;
        x.strokeStyle = s.col(0.15); x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + gw, gy); x.moveTo(gx, gy + gh); x.lineTo(gx + gw, gy + gh); x.stroke();
        x.fillStyle = s.col(0.55); x.font = '600 12px system-ui,sans-serif'; x.fillText('brightness', gx, gy - 8);
        x.strokeStyle = s.col(0.95, 0.4); x.lineWidth = 2; x.beginPath();
        for (var i = 0; i < curve.length; i++) { var qx = gx + i / 239 * gw, qy = gy + (1 - curve[i]) * gh * 6; i ? x.lineTo(qx, qy) : x.moveTo(qx, qy); }
        x.stroke();
      }
    };
  });
}
