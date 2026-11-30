function gasGiant(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, moons = [0.5, 2.2, 4.1];
    return {
      frame: function (t) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) * 0.34, rot = t * 0.12 + (s.mx > -1e3 ? (s.mx / s.w - 0.5) : 0);
        var halo = x.createRadialGradient(cx, cy, R, cx, cy, R * 1.25); halo.addColorStop(0, s.col(0.35, 0.4)); halo.addColorStop(1, s.col(0)); x.fillStyle = halo; x.fillRect(0, 0, s.w, s.h);
        function moon(front) {
          for (var i = 0; i < moons.length; i++) { var a = t * (0.4 - i * 0.1) + moons[i], back = Math.sin(a) < 0; if (back === front) continue; var mr = R * (1.3 + i * 0.25); x.fillStyle = s.hsl(i * 20, 1, 15 - i * 5); x.beginPath(); x.arc(cx + Math.cos(a) * mr, cy + Math.sin(a) * mr * 0.18, R * (0.04 + i * 0.012), 0, 6.283); x.fill(); }
        }
        moon(false);
        x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.clip();
        for (var y = -R; y < R; y += 2) {
          var lat = y / R, v = Math.sin(lat * 14) * 0.6 + Math.sin(lat * 31 + 1) * 0.25, cw = Math.sqrt(Math.max(0, 1 - lat * lat)) * R;
          x.strokeStyle = s.hsl(v * 22, 0.9 + 0.1 * v, v * 14); x.lineWidth = 2.6; x.beginPath();
          for (var px = -cw; px <= cw; px += 8) { var lon = Math.asin(Math.max(-1, Math.min(1, px / R))) + rot; var yy = cy + y + Math.sin(lon * 6 + lat * 20 + t * 0.4) * 1.6 * (1 - Math.abs(lat)); px === -cw ? x.moveTo(cx + px, yy) : x.lineTo(cx + px, yy); }
          x.stroke();
        }
        var sl = ((-rot * 0.7) % 6.283 + 6.283) % 6.283 - Math.PI, slat = 0.36;
        if (Math.abs(sl) < 1.45) { var sx = cx + Math.sin(sl) * R * Math.sqrt(1 - slat * slat), sw = R * 0.22 * Math.cos(sl); x.fillStyle = s.hsl(-25, 0.85, -8); x.beginPath(); x.ellipse(sx, cy + R * slat, Math.max(1, sw), R * 0.09, 0, 0, 6.283); x.fill(); x.strokeStyle = s.hsl(-15, 0.6, 12); x.lineWidth = 2; x.stroke(); }
        var sh = x.createRadialGradient(cx - R * 0.5, cy - R * 0.4, R * 0.2, cx, cy, R * 1.05);
        sh.addColorStop(0, 'rgba(255,255,255,.12)'); sh.addColorStop(0.6, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.7)');
        x.fillStyle = sh; x.fillRect(cx - R, cy - R, R * 2, R * 2); x.restore();
        moon(true);
      }
    };
  });
}
