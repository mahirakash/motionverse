function vortexTunnel(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var N = Math.round(24 * s.density) + 6, M = Math.max(s.w, s.h), cxx = s.w / 2 + (s.mx > -1e3 ? (s.mx - s.w / 2) * 0.15 : 0), cyy = s.h / 2 + (s.my > -1e3 ? (s.my - s.h / 2) * 0.15 : 0);
        for (var i = 0; i < N; i++) {
          var p = (i / N + t * 0.12) % 1, r = M * 0.012 * Math.pow(60, p), a = p < 0.08 ? p / 0.08 : 1 - Math.pow(p, 4);
          var ox = s.w / 2 + (cxx - s.w / 2) * (1 - p) + Math.sin(t + p * 5) * 30 * p, oy = s.h / 2 + (cyy - s.h / 2) * (1 - p) + Math.cos(t * 0.8 + p * 5) * 30 * p;
          var dots = 40, z = 0.8 + p * 3.2; x.fillStyle = s.col(a * 0.9, 0.5 * (1 - p));
          for (var j = 0; j < dots; j++) { var an = j / dots * 6.283 + p * 3 + t * 0.4; x.fillRect(ox + Math.cos(an) * r - z / 2, oy + Math.sin(an) * r - z / 2, z, z); }
        }
      }
    };
  });
}
