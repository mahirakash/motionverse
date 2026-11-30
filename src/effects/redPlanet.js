function redPlanet(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, C = [], D = [];
    for (var i = 0; i < 70; i++) C.push({ lon: Math.random() * 6.283, lat: Math.asin(Math.random() * 2 - 1) * 0.9, r: 0.02 + Math.pow(Math.random(), 3) * 0.12 });
    for (i = 0; i < 18; i++) D.push({ lon: Math.random() * 6.283, lat: (Math.random() - 0.5) * 1.4, r: 0.15 + Math.random() * 0.25 });
    return {
      frame: function (t) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) * 0.33, rot = t * 0.15 + (s.mx > -1e3 ? (s.mx / s.w - 0.5) * 2 : 0);
        var at = x.createRadialGradient(cx, cy, R * 0.98, cx, cy, R * 1.12); at.addColorStop(0, s.col(0.45, 0.5)); at.addColorStop(1, s.col(0)); x.fillStyle = at; x.fillRect(0, 0, s.w, s.h);
        x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.clip();
        x.fillStyle = s.hsl(0, 1, -6); x.fillRect(cx - R, cy - R, R * 2, R * 2);
        function sp(f, fill) {
          var lo = f.lon + rot, z = Math.cos(lo) * Math.cos(f.lat); if (z < -0.1) return;
          var px = cx + Math.sin(lo) * Math.cos(f.lat) * R, py = cy - Math.sin(f.lat) * R, rr = f.r * R;
          x.beginPath(); x.ellipse(px, py, Math.max(0.5, rr * Math.max(0.05, Math.cos(lo))), rr * Math.max(0.15, Math.cos(f.lat)), 0, 0, 6.283); fill();
        }
        for (i = 0; i < D.length; i++) sp(D[i], function () { x.fillStyle = s.hsl(-8, 0.35, -18); x.fill(); });
        for (i = 0; i < C.length; i++) sp(C[i], function () { x.fillStyle = s.hsl(-5, 0.5, -14); x.fill(); x.strokeStyle = s.hsl(10, 0.6, 14); x.lineWidth = 1; x.stroke(); });
        x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.ellipse(cx, cy - R * 0.97, R * 0.32, R * 0.1, 0, 0, 6.283); x.fill();
        var dust = x.createLinearGradient(cx - R, 0, cx + R, 0); dust.addColorStop(0, s.col(0)); dust.addColorStop(0.5 + 0.3 * Math.sin(t * 0.2), s.col(0.18, 0.4)); dust.addColorStop(1, s.col(0));
        x.fillStyle = dust; x.fillRect(cx - R, cy - R * 0.2, R * 2, R * 0.5);
        var sh = x.createRadialGradient(cx - R * 0.45, cy - R * 0.35, R * 0.15, cx, cy, R * 1.05);
        sh.addColorStop(0, 'rgba(255,255,255,.15)'); sh.addColorStop(0.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.8)');
        x.fillStyle = sh; x.fillRect(cx - R, cy - R, R * 2, R * 2); x.restore();
      }
    };
  });
}
