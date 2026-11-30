function kaleidoscope(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, sh = [];
    for (var i = 0; i < 9; i++) sh.push({ r: 0.1 + Math.random() * 0.8, a: Math.random() * 0.39, z: 0.04 + Math.random() * 0.1, k: i % 3, sp: 0.2 + Math.random() * 0.6, h: i * 9 });
    return {
      frame: function (t) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.hypot(s.w, s.h) / 2, N = 8, tw = s.mx > -1e3 ? (s.mx / s.w - 0.5) * 2 : 0;
        x.globalCompositeOperation = s.blend;
        for (var w = 0; w < N * 2; w++) {
          x.save(); x.translate(cx, cy); x.rotate(Math.floor(w / 2) * 6.283 / N + t * 0.08); if (w % 2) x.scale(1, -1);
          for (var i = 0; i < sh.length; i++) {
            var p = sh[i], rr = R * ((p.r + t * p.sp * 0.05) % 1), a = p.a + Math.sin(t * p.sp + i) * 0.15 + tw * 0.2, px = Math.cos(a) * rr, py = Math.sin(a) * rr, z = R * p.z * (0.4 + rr / R);
            x.fillStyle = s.hsl(p.h - 40, 0.35, 0); x.strokeStyle = s.hsl(p.h - 40, 0.8, 10);
            x.beginPath();
            if (p.k === 0) x.arc(px, py, z, 0, 6.283);
            else if (p.k === 1) { x.moveTo(px, py - z); x.lineTo(px + z, py + z * 0.8); x.lineTo(px - z, py + z * 0.8); x.closePath(); }
            else x.rect(px - z / 2, py - z / 2, z, z);
            x.fill(); x.stroke();
          }
          x.restore();
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}
