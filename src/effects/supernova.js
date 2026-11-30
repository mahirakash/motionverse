function supernova(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, ph = 0, D = [], st = [];
    function boom() { ph = 0.0001; D = []; for (var i = 0; i < Math.round(700 * s.density); i++) { var a = Math.random() * 6.283, v = 0.25 + Math.pow(Math.random(), 0.5) * 0.75; D.push({ a: a, v: v, c: Math.random(), w: Math.random() * 6.283 }); } }
    return {
      resize: function () { st = []; for (var i = 0; i < 180; i++) st.push([Math.random() * s.w, Math.random() * s.h, Math.random()]); },
      frame: function (t, dt) {
        while (s.clicks.length) { s.clicks.shift(); boom(); }
        ph += dt / 9; if (ph >= 1) boom();
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, M = Math.min(s.w, s.h), p = ph;
        for (var i = 0; i < st.length; i++) { x.fillStyle = s.light ? s.col(0.3 * st[i][2]) : 'rgba(255,255,255,' + (0.2 + 0.5 * st[i][2]) + ')'; x.fillRect(st[i][0], st[i][1], 1.2, 1.2); }
        x.globalCompositeOperation = s.blend;
        if (p < 0.18) {
          var k = p / 0.18, r = M * (0.05 + 0.07 * k + Math.sin(t * 30) * 0.004 * k);
          var g = x.createRadialGradient(cx, cy, 0, cx, cy, r * 2.5); g.addColorStop(0, s.col(1, 0.9)); g.addColorStop(0.35, s.hsl(-20, 0.8, 5)); g.addColorStop(1, s.col(0));
          x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * 2.5, 0, 6.283); x.fill();
        } else {
          var e = (p - 0.18) / 0.82, R = M * 0.62 * Math.pow(e, 0.55);
          if (e < 0.1) { var f = 1 - e / 0.1, fl = x.createRadialGradient(cx, cy, 0, cx, cy, M * 0.9); fl.addColorStop(0, s.col(f, 1)); fl.addColorStop(0.3, s.col(f * 0.6, 0.6)); fl.addColorStop(1, s.col(0)); x.fillStyle = fl; x.fillRect(0, 0, s.w, s.h); }
          x.strokeStyle = s.col(0.6 * (1 - e), 0.7); x.lineWidth = 2 + 6 * (1 - e); x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.stroke();
          for (i = 0; i < D.length; i++) {
            var d = D[i], rr = R * d.v * (1 + 0.05 * Math.sin(d.w + t)), px = cx + Math.cos(d.a) * rr, py = cy + Math.sin(d.a) * rr, tail = 10 + 30 * (1 - e);
            x.strokeStyle = s.hsl((d.c - 0.5) * 80, (1 - e * 0.7) * 0.7, 10 - d.c * 10); x.lineWidth = 1.2;
            x.beginPath(); x.moveTo(px - Math.cos(d.a) * tail * d.v, py - Math.sin(d.a) * tail * d.v); x.lineTo(px, py); x.stroke();
          }
          var neb = x.createRadialGradient(cx, cy, R * 0.2, cx, cy, R); neb.addColorStop(0, s.col(0)); neb.addColorStop(0.7, s.hsl(-30, 0.12 * (1 - e * 0.5))); neb.addColorStop(1, s.col(0));
          x.fillStyle = neb; x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.fill();
          var pr = 3 + Math.sin(t * 20) * 1.5; x.fillStyle = s.col(1, 1); x.beginPath(); x.arc(cx, cy, pr, 0, 6.283); x.fill();
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}
