function icePlanet(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, cl = [];
    for (var i = 0; i < 26; i++) cl.push({ lat: (Math.random() - 0.5) * 1.6, lon: Math.random() * 6.283, w: 0.2 + Math.random() * 0.6, sp: 0.1 + Math.random() * 0.25 });
    return {
      frame: function (t) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) * 0.33, rot = t * 0.1;
        var at = x.createRadialGradient(cx, cy, R * 0.95, cx, cy, R * 1.3); at.addColorStop(0, s.col(0.6, 0.5)); at.addColorStop(1, s.col(0)); x.fillStyle = at; x.fillRect(0, 0, s.w, s.h);
        x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.clip();
        var base = x.createLinearGradient(0, cy - R, 0, cy + R); base.addColorStop(0, s.hsl(10, 1, 12)); base.addColorStop(0.5, s.hsl(0, 1, -4)); base.addColorStop(1, s.hsl(-10, 1, 6));
        x.fillStyle = base; x.fillRect(cx - R, cy - R, R * 2, R * 2);
        for (var y = -R; y < R; y += 6) { x.fillStyle = s.col(0.05 + 0.05 * Math.sin(y * 0.15), 0.6); x.fillRect(cx - R, cy + y, R * 2, 3); }
        x.lineCap = 'round';
        for (i = 0; i < cl.length; i++) {
          var c = cl[i], lo = c.lon + rot * (1 + c.sp), py = cy - Math.sin(c.lat) * R, cw = Math.cos(c.lat) * R;
          for (var k = 0; k < 12; k++) {
            var l1 = lo + k * c.w / 12, z = Math.cos(l1); if (z < 0) continue;
            x.strokeStyle = 'rgba(255,255,255,' + (0.5 * z) + ')'; x.lineWidth = 3 * z + 1; x.beginPath();
            x.moveTo(cx + Math.sin(l1) * cw, py); x.lineTo(cx + Math.sin(l1 + c.w / 12) * cw, py); x.stroke();
          }
        }
        var sl = ((rot * 1.2) % 6.283) - Math.PI; if (Math.cos(sl) > 0) { x.fillStyle = s.hsl(0, 0.85, -30); x.beginPath(); x.ellipse(cx + Math.sin(sl) * R * 0.85, cy + R * 0.3, R * 0.14 * Math.cos(sl) + 1, R * 0.07, 0, 0, 6.283); x.fill(); }
        var sh = x.createRadialGradient(cx - R * 0.5, cy - R * 0.4, R * 0.2, cx, cy, R * 1.05);
        sh.addColorStop(0, 'rgba(255,255,255,.2)'); sh.addColorStop(0.6, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.75)');
        x.fillStyle = sh; x.fillRect(cx - R, cy - R, R * 2, R * 2); x.restore();
        x.strokeStyle = s.col(0.35, 0.5); x.lineWidth = 1;
        x.beginPath(); x.ellipse(cx, cy, R * 1.6, R * 0.12, -0.1, Math.PI, 6.283); x.stroke();
      }
    };
  });
}
