function paperPlanes(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, P = [];
    function mk(p) { p = p || {}; p.x = -40; p.y = s.h * (0.15 + Math.random() * 0.7); p.a = (Math.random() - 0.5) * 0.4; p.v = 90 + Math.random() * 90; p.z = 0.6 + Math.random() * 0.7; p.ph = Math.random() * 6.283; p.loop = 0; p.trail = []; return p; }
    return {
      resize: function () { P = []; for (var i = 0; i < Math.round(5 * s.density) + 1; i++) { var p = mk(); p.x = Math.random() * s.w; P.push(p); } },
      frame: function (t, dt) {
        s.clear();
        for (var i = 0; i < P.length; i++) {
          var p = P[i];
          if (!p.loop && Math.random() < dt * 0.15) p.loop = 6.283;
          var turn = Math.sin(t * 0.8 + p.ph) * 0.4;
          if (p.loop > 0) { var st = dt * 3.2; p.a -= st; p.loop -= st; if (p.loop < 0) p.loop = 0; }
          else { p.a += (turn * 0.3 - Math.atan2(Math.sin(p.a), Math.cos(p.a)) * 0.6) * dt; }
          if (s.mx > -1e3) { var dx = s.mx - p.x, dy = s.my - p.y; if (dx * dx + dy * dy < 40000) p.a += Math.sign(Math.sin(Math.atan2(dy, dx) - p.a)) * dt * 1.5; }
          p.x += Math.cos(p.a) * p.v * dt; p.y += Math.sin(p.a) * p.v * dt;
          p.trail.push(p.x, p.y); if (p.trail.length > 120) p.trail.splice(0, 2);
          if (p.x > s.w + 60 || p.y < -80 || p.y > s.h + 80) mk(p);
          x.strokeStyle = s.col(0.3); x.setLineDash([4, 7]); x.lineWidth = 1.2; x.beginPath();
          for (var k = 0; k < p.trail.length; k += 2) k ? x.lineTo(p.trail[k], p.trail[k + 1]) : x.moveTo(p.trail[k], p.trail[k + 1]); x.stroke(); x.setLineDash([]);
          var z = 18 * p.z * Math.min(s.w, s.h) / 500;
          x.save(); x.translate(p.x, p.y); x.rotate(p.a);
          x.fillStyle = s.col(1, 0.75); x.beginPath(); x.moveTo(z, 0); x.lineTo(-z, -z * 0.7); x.lineTo(-z * 0.55, 0); x.closePath(); x.fill();
          x.fillStyle = s.col(0.75, 0.35); x.beginPath(); x.moveTo(z, 0); x.lineTo(-z, z * 0.45); x.lineTo(-z * 0.55, 0); x.closePath(); x.fill();
          x.restore();
        }
      }
    };
  });
}
