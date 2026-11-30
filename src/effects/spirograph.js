function spirograph(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, R, r, d, th = 0, cyc = -1, last = null;
    function pick() { R = 1; r = [0.31, 0.42, 0.27, 0.37, 0.55][Math.floor(Math.random() * 5)] * (Math.random() > 0.5 ? 1 : -1); d = 0.3 + Math.random() * 0.5; th = 0; last = null; s.clear(); }
    return {
      resize: function () { pick(); },
      frame: function (t, dt) {
        if (th > 6.283 * 28) pick();
        s.clear(0.015);
        var S = Math.min(s.w, s.h) * 0.42 / (1 + Math.abs(d)), cx = s.w / 2, cy = s.h / 2, steps = Math.max(1, Math.round(60 * dt * 10 * s.density));
        x.strokeStyle = s.col(0.8, 0.3); x.lineWidth = 1.2; x.beginPath();
        for (var i = 0; i < steps; i++) {
          th += 0.02;
          var k = (R - r) / r, px = cx + ((R - r) * Math.cos(th) + d * Math.cos(k * th)) * S, py = cy + ((R - r) * Math.sin(th) - d * Math.sin(k * th)) * S;
          if (last) { x.moveTo(last[0], last[1]); x.lineTo(px, py); } last = [px, py];
        }
        x.stroke();
        if (last) { x.fillStyle = s.col(1, 0.8); x.beginPath(); x.arc(last[0], last[1], 3, 0, 6.283); x.fill(); }
      }
    };
  });
}
