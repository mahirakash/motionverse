function ringedPlanet(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, P = [], stars = [];
    function build() {
      P = []; stars = [];
      for (var i = 0; i < Math.round(1400 * s.density); i++) { var u = Math.random(), r = 1.35 + u * 1.0; if (r > 1.9 && r < 1.98) continue; P.push({ r: r, a: Math.random() * 6.283, b: Math.random() }); }
      for (i = 0; i < 120; i++) stars.push([Math.random() * s.w, Math.random() * s.h, Math.random()]);
    }
    function ring(front, cx, cy, R, ct, sn) {
      var tl = Math.atan2(sn, ct);
      for (var rr = 1.32; rr < 2.36; rr += 0.03) {
        if (rr > 1.88 && rr < 1.99) continue;
        var band = 0.18 + 0.14 * Math.sin(rr * 40) + (rr < 1.88 ? 0.12 : 0);
        x.strokeStyle = s.hsl(10 + rr * 6, band, 12); x.lineWidth = R * 0.032;
        x.beginPath(); x.ellipse(cx, cy, rr * R, rr * R * 0.22, tl, front ? 0 : Math.PI, front ? Math.PI : 6.283); x.stroke();
      }
      for (var b = 0; b < 3; b++) {
        x.fillStyle = s.hsl(10 + b * 8, 0.25 + b * 0.25, 10 + b * 10); x.beginPath();
        for (var i = 0; i < P.length; i++) {
          var p = P[i]; if (Math.floor(p.b * 3) !== b) continue; var si = Math.sin(p.a); if ((si > 0) !== front) continue;
          var ex = Math.cos(p.a) * p.r * R, ey = si * p.r * R * 0.22; x.rect(cx + ex * ct - ey * sn, cy + ex * sn + ey * ct, 1.4, 1.4);
        }
        x.fill();
      }
    }
    return {
      resize: build,
      frame: function (t, dt) {
        s.clear();
        if (!s.light) { x.fillStyle = 'rgba(255,255,255,.6)'; for (var i = 0; i < stars.length; i++) x.fillRect(stars[i][0], stars[i][1], stars[i][2] * 1.5, stars[i][2] * 1.5); }
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w * 0.17, s.h * 0.28), tilt = -0.32 + (s.my > -1e3 ? (s.my / s.h - 0.5) * 0.3 : 0), ct = Math.cos(tilt), sn = Math.sin(tilt);
        for (i = 0; i < P.length; i++) P[i].a += dt * 0.25 / Math.pow(P[i].r, 1.5);
        ring(false, cx, cy, R, ct, sn);
        x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.clip();
        x.translate(cx, cy); x.rotate(tilt);
        for (var y = -R; y < R; y += 3) { var v = Math.sin(y / R * 9 + 0.5) * 0.5 + Math.sin(y / R * 23) * 0.2; x.fillStyle = s.hsl(10 + v * 18, 1, v * 10 - 4); x.fillRect(-R, y, R * 2, 3.5); }
        x.setTransform(1, 0, 0, 1, 0, 0); x.scale(s.c.width / s.w, s.c.height / s.h);
        var sh = x.createRadialGradient(cx - R * 0.45, cy - R * 0.45, R * 0.1, cx, cy, R * 1.05);
        sh.addColorStop(0, 'rgba(255,255,255,.18)'); sh.addColorStop(0.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.75)');
        x.fillStyle = sh; x.fillRect(cx - R, cy - R, R * 2, R * 2);
        x.restore();
        ring(true, cx, cy, R, ct, sn);
      }
    };
  });
}
