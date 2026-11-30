function morphCloud(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, n = Math.round(1100 * s.density), A = [], Bs = [], C = [], i, ry = 0;
    for (i = 0; i < n; i++) {
      var u = i / n, ga = i * 2.39996, y = 1 - u * 2, r = Math.sqrt(1 - y * y);
      A.push([Math.cos(ga) * r, y, Math.sin(ga) * r]);
      var a1 = u * 6.283 * 18, a2 = u * 6.283;
      Bs.push([(1 + 0.38 * Math.cos(a1)) * Math.cos(a2) * 0.78, 0.38 * Math.sin(a1) * 0.78, (1 + 0.38 * Math.cos(a1)) * Math.sin(a2) * 0.78]);
      var f = Math.floor(Math.random() * 6), p = Math.random() * 2 - 1, q = Math.random() * 2 - 1, sd = f % 2 ? 0.7 : -0.7;
      C.push(f < 2 ? [sd, p * 0.7, q * 0.7] : f < 4 ? [p * 0.7, sd, q * 0.7] : [p * 0.7, q * 0.7, sd]);
    }
    var S = [A, Bs, C];
    return {
      frame: function (t, dt) {
        s.clear();
        var R = Math.min(s.w, s.h) * 0.36, cx = s.w / 2, cy = s.h / 2, ph = t / 4 + 1, k = Math.floor(ph) % 3, f = ph - Math.floor(ph);
        f = f < 0.6 ? 0 : (f - 0.6) / 0.4; f = f * f * (3 - 2 * f);
        var P = S[k], Q = S[(k + 1) % 3];
        ry += dt * (s.mx > -1e3 ? (s.mx / s.w - 0.5) * 3 : 0.45);
        var c1 = Math.cos(ry), s1 = Math.sin(ry), c2 = Math.cos(0.45), s2 = Math.sin(0.45), bk = [[], [], [], [], []];
        for (var i = 0; i < n; i++) {
          var a = P[i], b = Q[i], X = a[0] + (b[0] - a[0]) * f, Y = a[1] + (b[1] - a[1]) * f, Z = a[2] + (b[2] - a[2]) * f;
          var X2 = X * c1 + Z * s1, Z2 = -X * s1 + Z * c1, Y2 = Y * c2 - Z2 * s2; Z2 = Y * s2 + Z2 * c2;
          bk[Math.max(0, Math.min(4, Math.floor((Z2 + 1) / 2 * 5)))].push(cx + X2 * R, cy + Y2 * R);
        }
        for (var j = 0; j < 5; j++) { var L = bk[j], z = 1 + j * 0.5; x.fillStyle = s.col(0.15 + j * 0.2, j * 0.15); for (var q = 0; q < L.length; q += 2) x.fillRect(L[q], L[q + 1], z, z); }
      }
    };
  });
}
