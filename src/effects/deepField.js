function deepField(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, G = [], S = [], px = 0, py = 0;
    function gal() {
      return { x: Math.random(), y: Math.random(), z: 0.15 + Math.random() * 0.85, a: Math.random() * 3.14, e: 0.25 + Math.random() * 0.75,
        h: (Math.random() - 0.5) * 220, sp: Math.random() < 0.45, rs: (Math.random() - 0.5) * 0.4, ph: Math.random() * 6.283 };
    }
    function build() {
      G = []; S = [];
      var n = Math.round(90 * s.density); for (var i = 0; i < n; i++) G.push(gal());
      var m = Math.round(160 * s.density); for (var j = 0; j < m; j++) S.push([Math.random(), Math.random(), Math.random()]);
      G.sort(function (a, b) { return a.z - b.z; });
    }
    return {
      resize: build,
      frame: function (t, dt) {
        var tx = s.mx > -1e3 ? (s.mx / s.w - 0.5) : 0, ty = s.my > -1e3 ? (s.my / s.h - 0.5) : 0;
        px += (tx - px) * Math.min(1, dt * 2); py += (ty - py) * Math.min(1, dt * 2);
        s.clear();
        for (var j = 0; j < S.length; j++) { var q = S[j]; x.fillStyle = s.col(0.2 + 0.5 * q[2] * (0.6 + 0.4 * Math.sin(t * 2 + j)), 0.8); x.fillRect(q[0] * s.w, q[1] * s.h, 1, 1); }
        x.globalCompositeOperation = s.blend;
        var D = Math.min(s.w, s.h);
        for (var i = 0; i < G.length; i++) {
          var g = G[i];
          g.z += dt * 0.012; if (g.z > 1.15) { var ng = gal(); ng.z = 0.12; G[i] = ng; continue; }
          var sc = g.z * g.z, r = D * (0.012 + 0.07 * sc), cx = ((g.x - 0.5) * (0.6 + sc * 1.4) + 0.5 - px * sc * 0.15) * s.w, cy = ((g.y - 0.5) * (0.6 + sc * 1.4) + 0.5 - py * sc * 0.15) * s.h;
          if (cx < -r * 2 || cy < -r * 2 || cx > s.w + r * 2 || cy > s.h + r * 2) continue;
          var al = Math.min(1, g.z * 1.6) * Math.min(1, (1.15 - g.z) * 6);
          x.save(); x.translate(cx, cy); x.rotate(g.a + t * g.rs * 0.1); x.scale(1, g.e);
          var gr = x.createRadialGradient(0, 0, 0, 0, 0, r);
          gr.addColorStop(0, s.hsl(g.h, 0.9 * al, 25)); gr.addColorStop(0.25, s.hsl(g.h, 0.35 * al, 5)); gr.addColorStop(1, s.hsl(g.h, 0));
          x.fillStyle = gr; x.beginPath(); x.arc(0, 0, r, 0, 6.283); x.fill();
          if (g.sp && r > 6) {
            x.strokeStyle = s.hsl(g.h, 0.35 * al, 15); x.lineWidth = Math.max(0.6, r * 0.06);
            for (var a = 0; a < 2; a++) { x.beginPath(); for (var k = 0; k <= 24; k++) { var f = k / 24, th = a * 3.1416 + f * 4 + t * 0.05, rr = r * (0.12 + f * 0.85); if (k) x.lineTo(Math.cos(th) * rr, Math.sin(th) * rr); else x.moveTo(Math.cos(th) * rr, Math.sin(th) * rr); } x.stroke(); }
          }
          x.restore();
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}
