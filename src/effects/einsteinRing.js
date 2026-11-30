function einsteinRing(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, B = [], lx = 0, ly = 0;
    function build() {
      B = []; var n = Math.round(1400 * s.density);
      for (var i = 0; i < n; i++) B.push([Math.random() * s.w, Math.random() * s.h, Math.random() * 0.9 + 0.1]);
      for (i = 0; i < Math.round(700 * s.density); i++) { var r = Math.pow(Math.random(), 0.7) * Math.min(s.w, s.h) * 0.09, a = Math.random() * 6.283; B.push([s.w * 0.5 + Math.cos(a) * r * 1.6, s.h * 0.5 + Math.sin(a) * r, 2]); }
      lx = s.w / 2 + 40; ly = s.h / 2 - 20;
    }
    return {
      resize: build,
      frame: function (t) {
        s.clear();
        var tx = s.mx > -1e3 ? s.mx : s.w / 2 + Math.cos(t * 0.35) * s.w * 0.12, ty = s.my > -1e3 ? s.my : s.h / 2 + Math.sin(t * 0.5) * s.h * 0.1;
        lx += (tx - lx) * 0.08; ly += (ty - ly) * 0.08;
        var TE = Math.min(s.w, s.h) * 0.16, bk = [[], [], []];
        for (var i = 0; i < B.length; i++) {
          var b = B[i], dx = b[0] - lx, dy = b[1] - ly, be = Math.sqrt(dx * dx + dy * dy) || 0.01, q = Math.sqrt(be * be + 4 * TE * TE);
          var t1 = (be + q) / 2, t2 = (be - q) / 2, ux = dx / be, uy = dy / be;
          var mag = Math.min(3, TE * TE / (be * Math.abs(be - TE) + 40)), k = b[2] === 2 ? 2 : Math.min(2, Math.floor(b[2] * 2 + mag));
          bk[k].push(lx + ux * t1, ly + uy * t1, 1 + mag * 0.4);
          if (be < TE * 3) bk[Math.min(2, k)].push(lx + ux * t2, ly + uy * t2, 0.8 + mag * 0.3);
        }
        x.globalCompositeOperation = s.blend;
        for (var c = 0; c < 3; c++) { var L = bk[c]; x.fillStyle = c === 2 ? s.col(0.9, 0.5) : s.col(0.35 + c * 0.3, 0.6); for (var j = 0; j < L.length; j += 3) x.fillRect(L[j], L[j + 1], L[j + 2], L[j + 2]); }
        var g = x.createRadialGradient(lx, ly, 0, lx, ly, TE * 0.5); g.addColorStop(0, s.col(0.5, 0.8)); g.addColorStop(1, s.col(0));
        x.fillStyle = g; x.beginPath(); x.arc(lx, ly, TE * 0.5, 0, 6.283); x.fill();
        x.globalCompositeOperation = 'source-over';
        x.strokeStyle = s.col(0.12); x.setLineDash([3, 6]); x.beginPath(); x.arc(lx, ly, TE, 0, 6.283); x.stroke(); x.setLineDash([]);
      }
    };
  });
}
