function wireTerrain(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    function hgt(X, Z) { var v = Math.sin(X * 0.45 + Z * 0.21) * Math.cos(Z * 0.33 - X * 0.17) + 0.5 * Math.sin(X * 0.9 - Z * 0.5); return v * Math.min(1, Math.abs(X) / 3.5) * 1.6; }
    return {
      frame: function (t) {
        s.clear();
        var hz = s.h * 0.42, cx = s.w / 2, f = s.w * 0.55, cam = 2.2, go = t * 3, base = Math.floor(go), fr = go - base;
        var sun = x.createLinearGradient(0, hz - s.h * 0.3, 0, hz);
        sun.addColorStop(0, s.col(0.95, 0.6)); sun.addColorStop(1, s.col(0.5));
        x.fillStyle = sun; x.beginPath(); x.arc(cx, hz, s.h * 0.2, Math.PI, 0); x.fill();
        x.fillStyle = s.bg; for (var b = 0; b < 5; b++) x.fillRect(cx - s.h * 0.2, hz - s.h * (0.03 + b * 0.035), s.h * 0.4, 2 + b * 0.8);
        var N = Math.round(30 * Math.min(1.6, s.density)), cols = 28, rowsP = [];
        for (var r = N; r >= 1; r--) {
          var z = r - fr, row = [];
          for (var c = -cols / 2; c <= cols / 2; c++) { var X = c * 0.8, Y = hgt(X, z + base); row.push(cx + X / z * f * 0.35, hz + (cam - Y) / z * f * 0.35); }
          rowsP.push([z, row]);
        }
        x.lineWidth = 1;
        for (var i = 0; i < rowsP.length; i++) {
          var a = Math.max(0, 1 - rowsP[i][0] / N); x.strokeStyle = s.col(a * 0.9, 0.2); x.beginPath();
          var L = rowsP[i][1]; for (var q = 0; q < L.length; q += 2) q ? x.lineTo(L[q], L[q + 1]) : x.moveTo(L[q], L[q + 1]); x.stroke();
          if (i) { var P = rowsP[i - 1][1]; x.beginPath(); for (q = 0; q < L.length; q += 2) { x.moveTo(P[q], P[q + 1]); x.lineTo(L[q], L[q + 1]); } x.stroke(); }
        }
      }
    };
  });
}
