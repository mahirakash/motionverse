function lensedBlackHole(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, P = [], ST = [], R = 1, vx = 0, vy = 0;
    function build() {
      P = []; ST = []; R = Math.min(s.w, s.h) * 0.13;
      var n = Math.round(1500 * s.density);
      for (var i = 0; i < n; i++) { var k = Math.pow(Math.random(), 2.2); P.push({ k: k, a: Math.random() * 6.283, w: 0.6 + Math.random() * 0.8 }); }
      var m = Math.round(220 * s.density);
      for (var j = 0; j < m; j++) ST.push([Math.random() * s.w, Math.random() * s.h, Math.random()]);
    }
    return {
      resize: build,
      frame: function (t, dt) {
        var tx = s.mx > -1e3 ? (s.mx - s.w / 2) * 0.05 : 0, ty = s.my > -1e3 ? (s.my - s.h / 2) * 0.05 : 0;
        vx += (tx - vx) * Math.min(1, dt * 2); vy += (ty - vy) * Math.min(1, dt * 2);
        var cx = s.w / 2 + vx, cy = s.h / 2 + vy, tilt = 0.1;
        s.clear();
        for (var j = 0; j < ST.length; j++) {
          var q = ST[j], dx = q[0] - cx, dy = q[1] - cy, d = Math.hypot(dx, dy) || 1, push = d < R * 5 ? R * R * 1.4 / d : 0;
          x.fillStyle = s.col(0.25 + 0.55 * q[2], 0.8); x.fillRect(q[0] + dx / d * push, q[1] + dy / d * push, 1.1, 1.1);
        }
        var halo = x.createRadialGradient(cx, cy, R, cx, cy, R * 6);
        halo.addColorStop(0, s.col(0.35, 0.6)); halo.addColorStop(0.3, s.col(0.1, 0.3)); halo.addColorStop(1, s.col(0));
        x.fillStyle = halo; x.fillRect(0, 0, s.w, s.h);
        x.globalCompositeOperation = s.blend; x.lineCap = 'round';
        function streak(X, Y, X2, Y2, al, w) { x.strokeStyle = s.col(al, 0.55 + al * 0.4); x.lineWidth = w; x.beginPath(); x.moveTo(X2, Y2); x.lineTo(X, Y); x.stroke(); }
        var front = [];
        for (var i = 0; i < P.length; i++) {
          var p = P[i], r = R * (1.6 + p.k * 2.8), sp = 0.9 * Math.pow(1.7 * R / r, 1.5) * p.w;
          p.a += dt * sp;
          var ca = Math.cos(p.a), sa = Math.sin(p.a), a2 = p.a - 0.07 * sp, ca2 = Math.cos(a2), sa2 = Math.sin(a2);
          var beam = 0.55 + 0.45 * -ca, al = (1 - p.k * 0.75) * beam, w = Math.max(0.8, R * 0.012 * (1.4 - p.k));
          var h = R * 1.06 + (r - 1.6 * R) * 0.3;
          if (sa < 0) {
            streak(cx + ca * r, cy - h * Math.abs(sa) - R * 0.05, cx + ca2 * r, cy - h * Math.abs(sa2) - R * 0.05, al * 0.85, w);
            streak(cx + ca * r * 0.92, cy + h * 0.8 * Math.abs(sa) + R * 0.05, cx + ca2 * r * 0.92, cy + h * 0.8 * Math.abs(sa2) + R * 0.05, al * 0.5, w * 0.8);
          } else front.push(cx + ca * r, cy + sa * r * tilt, cx + ca2 * r, cy + sa2 * r * tilt, al, w);
        }
        x.globalCompositeOperation = 'source-over';
        x.fillStyle = s.light ? '#0b0a0d' : '#000'; x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.fill();
        x.globalCompositeOperation = s.blend;
        x.strokeStyle = s.col(0.9, 0.95); x.lineWidth = Math.max(1, R * 0.025); x.beginPath(); x.arc(cx, cy, R * 1.04, 0, 6.283); x.stroke();
        x.strokeStyle = s.col(0.25, 0.8); x.lineWidth = Math.max(1, R * 0.06); x.beginPath(); x.arc(cx, cy, R * 1.1, 0, 6.283); x.stroke();
        for (var f = 0; f < front.length; f += 6) streak(front[f], front[f + 1], front[f + 2], front[f + 3], front[f + 4], front[f + 5]);
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}
