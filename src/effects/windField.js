function windField(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, P = [];
    function spawn(p) { p = p || {}; p.x = Math.random() * s.w; p.y = Math.random() * s.h; p.l = 2 + Math.random() * 5; return p; }
    return {
      resize: function () { P = []; for (var i = 0; i < Math.round(900 * s.density); i++) P.push(spawn()); s.clear(); },
      frame: function (t, dt) {
        s.clear(0.06);
        x.strokeStyle = s.col(0.45, 0.25); x.lineWidth = 1; x.beginPath();
        for (var i = 0; i < P.length; i++) {
          var p = P[i], a = (Math.sin(p.x * 0.004 + t * 0.2) + Math.cos(p.y * 0.005 - t * 0.15) + Math.sin((p.x + p.y) * 0.002 + t * 0.1)) * 1.7;
          var dx = p.x - s.mx, dy = p.y - s.my, d2 = dx * dx + dy * dy;
          if (d2 < 14400) a = Math.atan2(dy, dx) + 1.2;
          var nx = p.x + Math.cos(a) * 70 * dt, ny = p.y + Math.sin(a) * 70 * dt;
          x.moveTo(p.x, p.y); x.lineTo(nx, ny); p.x = nx; p.y = ny; p.l -= dt;
          if (p.l < 0 || nx < 0 || ny < 0 || nx > s.w || ny > s.h) spawn(p);
        }
        x.stroke();
      }
    };
  });
}
