function meteorShower(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, M = [], st = [], next = 0;
    return {
      resize: function () { st = []; for (var i = 0; i < 150; i++) st.push([Math.random() * s.w, Math.random() * s.h, Math.random()]); },
      frame: function (t, dt) {
        s.clear();
        x.fillStyle = s.col(0.5, 0.7);
        for (var i = 0; i < st.length; i++) { x.globalAlpha = 0.25 + 0.6 * st[i][2] * (0.5 + 0.5 * Math.sin(t * 1.5 + i)); x.fillRect(st[i][0], st[i][1], 1.3, 1.3); }
        x.globalAlpha = 1;
        if (t > next) { M.push({ x: Math.random() * s.w * 1.2, y: -20, v: 500 + Math.random() * 500, l: 80 + Math.random() * 160 }); next = t + (0.15 + Math.random() * 0.5) / s.density; }
        x.lineCap = 'round';
        for (i = M.length - 1; i >= 0; i--) {
          var m = M[i]; m.x -= m.v * 0.75 * dt; m.y += m.v * 0.66 * dt;
          if (m.y > s.h + 200) { M.splice(i, 1); continue; }
          var tx = m.x + m.l * 0.75, ty = m.y - m.l * 0.66, g = x.createLinearGradient(m.x, m.y, tx, ty);
          g.addColorStop(0, s.col(1, 0.85)); g.addColorStop(1, s.col(0));
          x.strokeStyle = g; x.lineWidth = 2; x.beginPath(); x.moveTo(m.x, m.y); x.lineTo(tx, ty); x.stroke();
        }
      }
    };
  });
}
