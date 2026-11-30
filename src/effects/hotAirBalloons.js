function hotAirBalloons(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, B = [], C = [];
    function mk(b, start) { b = b || {}; b.z = 0.35 + Math.random() * 0.65; b.x = Math.random() * s.w; b.y = start ? Math.random() * s.h : s.h + 120; b.p = Math.random() * 6.283; b.c = Math.random(); return b; }
    return {
      resize: function () { B = []; C = []; for (var i = 0; i < Math.round(7 * s.density) + 2; i++) B.push(mk(null, true)); B.sort(function (a, b) { return a.z - b.z; }); for (i = 0; i < 6; i++) C.push({ x: Math.random() * s.w, y: Math.random() * s.h * 0.8, w: 60 + Math.random() * 90 }); },
      frame: function (t, dt) {
        s.clear();
        x.fillStyle = s.col(0.08);
        for (var i = 0; i < C.length; i++) { var c = C[i]; c.x += 8 * dt; if (c.x > s.w + c.w) c.x = -c.w; x.beginPath(); x.ellipse(c.x, c.y, c.w, c.w * 0.25, 0, 0, 6.283); x.ellipse(c.x + c.w * 0.4, c.y - c.w * 0.12, c.w * 0.5, c.w * 0.22, 0, 0, 6.283); x.fill(); }
        for (i = 0; i < B.length; i++) {
          var b = B[i], R = 46 * b.z * Math.min(s.w, s.h) / 500; b.y -= (14 + 18 * b.z) * dt; if (b.y < -R * 3) mk(b, false);
          var bx = b.x + Math.sin(t * 0.5 + b.p) * 20 * b.z, by = b.y;
          if (s.mx > -1e3 && Math.abs(s.mx - bx) < R * 2 && Math.abs(s.my - by) < R * 2) b.x += (bx > s.mx ? 1 : -1) * 30 * dt;
          x.globalAlpha = 0.45 + b.z * 0.55;
          x.save(); x.beginPath(); x.arc(bx, by - R * 0.15, R, Math.PI * 0.85, Math.PI * 0.15); x.bezierCurveTo(bx + R * 0.85, by + R * 0.55, bx + R * 0.35, by + R * 0.85, bx + R * 0.22, by + R * 1.08);
          x.lineTo(bx - R * 0.22, by + R * 1.08); x.bezierCurveTo(bx - R * 0.35, by + R * 0.85, bx - R * 0.85, by + R * 0.55, bx + Math.cos(Math.PI * 0.85) * R, by - R * 0.15 + Math.sin(Math.PI * 0.85) * R); x.closePath(); x.clip();
          for (var g = 0; g < 4; g++) { x.fillStyle = g % 2 ? s.col(1, 0.55) : s.hsl((b.c - 0.5) * 40, 1, 4); x.beginPath(); x.ellipse(bx, by, R * (1 - g * 0.27), R * 1.6, 0, 0, 6.283); x.fill(); }
          var sh = x.createLinearGradient(bx - R, 0, bx + R, 0); sh.addColorStop(0, 'rgba(255,255,255,.18)'); sh.addColorStop(0.6, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.3)'); x.fillStyle = sh; x.fillRect(bx - R, by - R * 1.2, R * 2, R * 2.4);
          x.restore();
          x.strokeStyle = s.col(0.6); x.lineWidth = 1; x.beginPath(); x.moveTo(bx - R * 0.22, by + R * 1.08); x.lineTo(bx - R * 0.16, by + R * 1.5); x.moveTo(bx + R * 0.22, by + R * 1.08); x.lineTo(bx + R * 0.16, by + R * 1.5); x.stroke();
          x.fillStyle = s.col(0.9, 0.2); x.fillRect(bx - R * 0.17, by + R * 1.5, R * 0.34, R * 0.24);
          x.globalAlpha = 1;
        }
      }
    };
  });
}
