function eclipse(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, rays = [], mxo = 0;
    for (var i = 0; i < 90; i++) rays.push({ a: i / 90 * 6.283 + Math.random() * 0.05, l: 0.4 + Math.pow(Math.random(), 2) * 1.6, p: Math.random() * 6.283 });
    return {
      frame: function (t, dt) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) * 0.17;
        mxo += ((s.mx > -1e3 ? (s.mx - cx) / s.w * R * 1.4 : Math.sin(t * 0.3) * R * 0.08) - mxo) * 0.06;
        var off = Math.min(1, Math.abs(mxo) / R);
        var glow = x.createRadialGradient(cx, cy, R, cx, cy, R * 4);
        glow.addColorStop(0, s.col(0.5 + off * 0.4, 0.6)); glow.addColorStop(1, s.col(0));
        x.fillStyle = glow; x.fillRect(0, 0, s.w, s.h);
        x.globalCompositeOperation = s.blend; x.lineCap = 'round';
        for (i = 0; i < rays.length; i++) {
          var r = rays[i], len = R * r.l * (0.8 + 0.2 * Math.sin(t * 0.8 + r.p)), a = r.a + Math.sin(t * 0.2 + r.p) * 0.03;
          var g = x.createLinearGradient(cx, cy, cx + Math.cos(a) * (R + len), cy + Math.sin(a) * (R + len));
          g.addColorStop(0.4, s.col(0.5, 0.7)); g.addColorStop(1, s.col(0));
          x.strokeStyle = g; x.lineWidth = 1 + (r.l < 0.6 ? 3 : 1); x.beginPath(); x.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
          x.quadraticCurveTo(cx + Math.cos(a + 0.05) * (R + len * 0.6), cy + Math.sin(a + 0.05) * (R + len * 0.6), cx + Math.cos(a) * (R + len), cy + Math.sin(a) * (R + len)); x.stroke();
        }
        var sun = x.createRadialGradient(cx, cy, 0, cx, cy, R * 1.04); sun.addColorStop(0, s.col(1, 0.95)); sun.addColorStop(1, s.col(0.9, 0.7));
        x.fillStyle = sun; x.beginPath(); x.arc(cx, cy, R * 1.03, 0, 6.283); x.fill();
        x.globalCompositeOperation = 'source-over';
        x.fillStyle = s.light ? '#14161a' : '#000'; x.beginPath(); x.arc(cx + mxo, cy - mxo * 0.15, R, 0, 6.283); x.fill();
        if (off < 0.25) { var ba = mxo >= 0 ? Math.PI * 1.15 : -0.15, bx = cx + Math.cos(ba) * R, by = cy + Math.sin(ba) * R, bg = x.createRadialGradient(bx, by, 0, bx, by, R * 0.5);
          bg.addColorStop(0, s.col(1, 1)); bg.addColorStop(1, s.col(0)); x.globalCompositeOperation = s.blend; x.fillStyle = bg; x.fillRect(bx - R, by - R, R * 2, R * 2); x.globalCompositeOperation = 'source-over'; }
      }
    };
  });
}
