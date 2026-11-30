function fallingLeaves(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, F = [], wind = 0;
    function mk(f, top) { f = f || {}; f.x = Math.random() * s.w; f.y = top ? -30 - Math.random() * s.h * 0.5 : Math.random() * s.h; f.z = 0.5 + Math.random() * 0.8; f.r = Math.random() * 6.283; f.vr = (Math.random() - 0.5) * 2; f.p = Math.random() * 6.283; f.f = 1 + Math.random() * 2; f.c = Math.random(); return f; }
    function leaf(sz) {
      x.beginPath(); x.moveTo(0, -sz); x.bezierCurveTo(sz * 0.7, -sz * 0.6, sz * 0.7, sz * 0.5, 0, sz); x.bezierCurveTo(-sz * 0.7, sz * 0.5, -sz * 0.7, -sz * 0.6, 0, -sz); x.fill();
      x.beginPath(); x.moveTo(0, -sz * 0.9); x.lineTo(0, sz * 1.25); for (var k = -1; k <= 1; k += 2) for (var j = 0; j < 3; j++) { x.moveTo(0, -sz * 0.4 + j * sz * 0.4); x.lineTo(k * sz * 0.35, -sz * 0.6 + j * sz * 0.4); } x.stroke();
    }
    return {
      resize: function () { F = []; for (var i = 0; i < Math.round(45 * s.density); i++) F.push(mk(null, false)); },
      frame: function (t, dt) {
        s.clear(); wind += ((s.mx > -1e3 ? (s.mx / s.w - 0.5) * 160 : Math.sin(t * 0.3) * 30) - wind) * 0.03;
        for (var i = 0; i < F.length; i++) {
          var f = F[i]; f.y += (30 + 25 * f.z) * dt; f.x += (Math.sin(t * f.f * 0.5 + f.p) * 40 + wind) * dt * f.z; f.r += f.vr * dt;
          if (f.y > s.h + 30 || f.x < -60 || f.x > s.w + 60) { mk(f, true); if (wind > 20) f.x = -20; if (wind < -20) f.x = s.w + 20; }
          var sz = 9 + 9 * f.z, flip = Math.cos(t * f.f + f.p);
          x.save(); x.translate(f.x, f.y); x.rotate(f.r); x.scale(Math.max(0.15, Math.abs(flip)), 1);
          x.fillStyle = s.hsl((f.c - 0.5) * 60, 0.55 + f.z * 0.35, flip > 0 ? 0 : -12); x.strokeStyle = s.col(0.45, 0.6); x.lineWidth = 1;
          leaf(sz); x.restore();
        }
      }
    };
  });
}
