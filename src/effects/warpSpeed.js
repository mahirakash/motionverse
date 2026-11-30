function warpSpeed(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, S = [], fx = 0, fy = 0;
    function star(z) { return { x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: z == null ? Math.random() : z }; }
    function build() { S = []; for (var i = 0; i < Math.round(700 * s.density); i++) S.push(star()); fx = s.w / 2; fy = s.h / 2; }
    return {
      resize: build,
      frame: function (t, dt) {
        fx += ((s.mx > -1e3 ? s.mx : s.w / 2) - fx) * 0.05; fy += ((s.my > -1e3 ? s.my : s.h / 2) - fy) * 0.05;
        s.clear();
        var f = Math.max(s.w, s.h) * 0.5, bands = [[], [], [], []];
        for (var i = 0; i < S.length; i++) {
          var p = S[i], z0 = p.z; p.z -= dt * 0.45;
          if (p.z < 0.03) { S[i] = star(1); continue; }
          var k = 1 - p.z;
          bands[Math.min(3, Math.floor(k * 4))].push(fx + p.x / z0 * f * 0.5, fy + p.y / z0 * f * 0.5, fx + p.x / p.z * f * 0.5, fy + p.y / p.z * f * 0.5);
        }
        x.lineCap = 'round';
        for (var b = 0; b < 4; b++) {
          var L = bands[b]; x.strokeStyle = s.col(0.2 + b * 0.25, 0.3 + b * 0.2); x.lineWidth = 0.6 + b * 0.6; x.beginPath();
          for (var q = 0; q < L.length; q += 4) { x.moveTo(L[q], L[q + 1]); x.lineTo(L[q + 2], L[q + 3]); }
          x.stroke();
        }
      }
    };
  });
}
