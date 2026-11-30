function bubbles(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, B = [], pops = [];
    function mk(b) { b = b || {}; b.r = 4 + Math.pow(Math.random(), 2) * 30; b.x = Math.random() * s.w; b.y = s.h + b.r + Math.random() * s.h; b.p = Math.random() * 6.283; return b; }
    return {
      resize: function () { B = []; for (var i = 0; i < Math.round(45 * s.density); i++) { var b = mk(); b.y = Math.random() * s.h; B.push(b); } },
      frame: function (t, dt) {
        while (s.clicks.length) { var c = s.clicks.shift(); for (var i = 0; i < B.length; i++) { var b = B[i]; if (Math.hypot(b.x - c.x, b.y - c.y) < b.r + 6) { pops.push({ x: b.x, y: b.y, r: b.r, a: 0 }); mk(b); } } }
        s.clear(); x.lineWidth = 1.2;
        for (i = 0; i < B.length; i++) {
          b = B[i]; b.y -= (25 + 40 / Math.sqrt(b.r)) * dt; var bx = b.x + Math.sin(t * 1.5 + b.p) * b.r * 0.4;
          if (b.y < -b.r) mk(b);
          x.strokeStyle = s.col(0.55, 0.3); x.fillStyle = s.col(0.06); x.beginPath(); x.arc(bx, b.y, b.r, 0, 6.283); x.fill(); x.stroke();
          x.strokeStyle = s.col(0.8, 0.7); x.beginPath(); x.arc(bx, b.y, b.r * 0.7, 3.6, 4.4); x.stroke();
        }
        for (i = pops.length - 1; i >= 0; i--) {
          var p = pops[i]; p.a += dt * 3; if (p.a > 1) { pops.splice(i, 1); continue; }
          x.strokeStyle = s.col(1 - p.a, 0.5);
          for (var k = 0; k < 8; k++) { var an = k * 0.785, r1 = p.r * (1 + p.a * 0.6), r2 = r1 + 6; x.beginPath(); x.moveTo(p.x + Math.cos(an) * r1, p.y + Math.sin(an) * r1); x.lineTo(p.x + Math.cos(an) * r2, p.y + Math.sin(an) * r2); x.stroke(); }
        }
      }
    };
  });
}
