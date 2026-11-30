function circuitBoard(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, T = [], P = [], g = 20;
    function build() {
      T = []; P = []; var n = Math.round(s.w * s.h / 9000 * s.density);
      var D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
      for (var i = 0; i < n; i++) {
        var px = Math.round(Math.random() * s.w / g) * g, py = Math.round(Math.random() * s.h / g) * g, dir = Math.floor(Math.random() * 8), pts = [[px, py]];
        for (var k = 0; k < 3 + Math.floor(Math.random() * 6); k++) {
          if (Math.random() < 0.35) dir = (dir + (Math.random() < 0.5 ? 1 : 7)) % 8;
          px += D[dir][0] * g; py += D[dir][1] * g; pts.push([px, py]);
        }
        T.push(pts);
      }
    }
    return {
      resize: build,
      frame: function (t, dt) {
        s.clear();
        x.strokeStyle = s.col(0.22); x.lineWidth = 1.5; x.lineJoin = 'round'; x.beginPath();
        for (var i = 0; i < T.length; i++) { var p = T[i]; x.moveTo(p[0][0], p[0][1]); for (var k = 1; k < p.length; k++) x.lineTo(p[k][0], p[k][1]); }
        x.stroke();
        x.fillStyle = s.bg === 'transparent' ? 'rgba(0,0,0,0)' : s.bg; x.strokeStyle = s.col(0.5);
        for (i = 0; i < T.length; i++) { var e = T[i][T[i].length - 1], b = T[i][0]; x.beginPath(); x.arc(e[0], e[1], 3, 0, 6.283); x.fill(); x.stroke(); x.fillStyle = s.col(0.5); x.fillRect(b[0] - 2, b[1] - 2, 4, 4); x.fillStyle = s.bg === 'transparent' ? 'rgba(0,0,0,0)' : s.bg; }
        if (Math.random() < dt * 14 * s.density) P.push({ i: Math.floor(Math.random() * T.length), u: 0 });
        for (i = 0; i < T.length && s.mx > -1e3; i++) { var h = T[i][0]; if (Math.abs(h[0] - s.mx) < 30 && Math.abs(h[1] - s.my) < 30 && Math.random() < 0.08) P.push({ i: i, u: 0 }); }
        x.globalCompositeOperation = s.blend;
        for (i = P.length - 1; i >= 0; i--) {
          var q = P[i], pts = T[q.i]; if (!pts) { P.splice(i, 1); continue; } q.u += dt * 4;
          if (q.u >= pts.length - 1) { P.splice(i, 1); continue; }
          var k2 = Math.floor(q.u), f = q.u - k2, a = pts[k2], c = pts[k2 + 1], qx = a[0] + (c[0] - a[0]) * f, qy = a[1] + (c[1] - a[1]) * f;
          var gr = x.createRadialGradient(qx, qy, 0, qx, qy, 10); gr.addColorStop(0, s.col(1, 0.8)); gr.addColorStop(1, s.col(0));
          x.fillStyle = gr; x.fillRect(qx - 10, qy - 10, 20, 20);
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}
