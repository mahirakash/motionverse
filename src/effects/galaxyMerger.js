function galaxyMerger(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, G = [], R = 1, T = 0;
    function make(sign) {
      var P = [], n = Math.round(1100 * s.density);
      for (var i = 0; i < n; i++) {
        var arm = i % 2, k = Math.pow(Math.random(), 0.8), disc = Math.random() < 0.3, j = (Math.random() + Math.random() - 1) * 0.42 * (1.2 - k);
        P.push({ k: k, a: disc ? Math.random() * 6.283 : arm * 3.1416 + k * 4.2 * sign + j, z: Math.random() });
      }
      return { P: P, sign: sign };
    }
    function build() { R = Math.min(s.w, s.h) * 0.25; G = [make(1), make(-1)]; }
    return {
      resize: build,
      frame: function (t, dt) {
        T += dt;
        var cyc = (T % 46) / 46, sep = R * (2.3 - 1.9 * Math.pow(cyc, 1.6)), orb = T * 0.11 + cyc * 4;
        var mx = s.mx > -1e3 ? (s.mx - s.w / 2) * 0.03 : 0, my = s.my > -1e3 ? (s.my - s.h / 2) * 0.03 : 0;
        var C = [[s.w / 2 + Math.cos(orb) * sep + mx, s.h / 2 + Math.sin(orb) * sep * 0.5 + my], [s.w / 2 - Math.cos(orb) * sep + mx, s.h / 2 - Math.sin(orb) * sep * 0.5 + my]];
        s.clear();
        x.globalCompositeOperation = s.blend;
        for (var g = 0; g < 2; g++) {
          var c = C[g], d = C[1 - g], dx = d[0] - c[0], dy = d[1] - c[1], dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;
          var gl = x.createRadialGradient(c[0], c[1], 0, c[0], c[1], R * 0.6);
          gl.addColorStop(0, g ? s.hsl(160, 0.75, 20) : s.col(0.75, 0.85)); gl.addColorStop(1, s.col(0));
          x.fillStyle = gl; x.fillRect(c[0] - R, c[1] - R, R * 2, R * 2);
          var tilt = g ? 0.45 : 0.62, ct = Math.cos(g ? 0.5 : -0.3), sn = Math.sin(g ? 0.5 : -0.3), tid = 0.25 + 1.4 * cyc * cyc;
          x.fillStyle = g ? s.hsl(160, 0.7, 10) : s.col(0.7, 0.6);
          var P = G[g].P;
          for (var i = 0; i < P.length; i++) {
            var p = P[i]; p.a += dt * 0.5 * (1.2 - p.k * 0.7) * G[g].sign;
            var r = p.k * R, ex = Math.cos(p.a) * r, ey = Math.sin(p.a) * r * tilt;
            var px = ex * ct - ey * sn, py = ex * sn + ey * ct;
            var along = px * ux + py * uy, pull = p.k * p.k * p.k * tid * R;
            px += ux * pull * Math.sign(along) * 1.3 - uy * pull * 0.6 * G[g].sign; py += uy * pull * Math.sign(along) * 1.3 + ux * pull * 0.6 * G[g].sign;
            var z = 0.8 + (1 - p.k) * 1.2 * p.z;
            x.globalAlpha = 0.35 + (1 - p.k) * 0.6;
            x.fillRect(c[0] + px, c[1] + py, z, z);
          }
          x.globalAlpha = 1;
        }
        if (cyc > 0.9) { x.fillStyle = s.col((cyc - 0.9) * 4, 0.9); x.beginPath(); x.arc(s.w / 2 + mx, s.h / 2 + my, R * (cyc - 0.9) * 6, 0, 6.283); x.fill(); }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}
