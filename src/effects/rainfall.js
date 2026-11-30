function rainfall(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, D = [], sp = [];
    function drop(p) { p = p || {}; p.x = Math.random() * (s.w + 200) - 100; p.y = -Math.random() * s.h; p.v = 500 + Math.random() * 400; p.g = s.h * (0.6 + Math.random() * 0.4); return p; }
    return {
      resize: function () { D = []; for (var i = 0; i < Math.round(220 * s.density); i++) { var p = drop(); p.y = Math.random() * s.h; D.push(p); } },
      frame: function (t, dt) {
        s.clear();
        x.strokeStyle = s.col(0.45, 0.4); x.lineWidth = 1; x.beginPath();
        for (var i = 0; i < D.length; i++) {
          var p = D[i]; p.y += p.v * dt; p.x += p.v * 0.15 * dt;
          var dx = p.x - s.mx, dy = p.y - s.my;
          if (dy < 0 && dy > -90 && Math.abs(dx) < 70) { sp.push({ x: p.x, y: p.y, a: 0 }); drop(p); continue; }
          x.moveTo(p.x, p.y); x.lineTo(p.x - 3, p.y - 18);
          if (p.y > p.g) { sp.push({ x: p.x, y: p.g, a: 0 }); drop(p); }
        }
        x.stroke();
        for (i = sp.length - 1; i >= 0; i--) {
          var q = sp[i]; q.a += dt * 2.2; if (q.a > 1) { sp.splice(i, 1); continue; }
          x.strokeStyle = s.col((1 - q.a) * 0.6, 0.3); x.beginPath(); x.ellipse(q.x, q.y, 2 + q.a * 16, 1 + q.a * 4, 0, 0, 6.283); x.stroke();
        }
      }
    };
  });
}
