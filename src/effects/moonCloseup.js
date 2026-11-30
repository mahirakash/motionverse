function moonCloseup(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, C = [], Mr = [], st = [], la = -0.6, i;
    for (i = 0; i < Math.round(1100 * s.density); i++) { var u = Math.random(); C.push({ lon: Math.random() * 6.283, lat: Math.asin(Math.random() * 2 - 1), r: 0.006 + Math.pow(u, 5) * 0.11 }); }
    C.sort(function (a, b) { return b.r - a.r; });
    for (i = 0; i < 14; i++) Mr.push({ lon: Math.random() * 6.283, lat: Math.asin(Math.random() * 2 - 1), r: 0.1 + Math.random() * 0.16 });
    return {
      resize: function () { st = []; for (var i = 0; i < 160; i++) st.push([Math.random() * s.w, Math.random() * s.h * 0.6, Math.random()]); },
      frame: function (t) {
        s.clear();
        if (!s.light) { x.fillStyle = 'rgba(255,255,255,.7)'; for (var i = 0; i < st.length; i++) x.fillRect(st[i][0], st[i][1], st[i][2] * 1.6, st[i][2] * 1.6); }
        var R = Math.max(s.w, s.h) * 0.8, cx = s.w / 2, cy = s.h * 0.3 + R, rot = t * 0.025, ck = Math.cos(0.75), sk = Math.sin(0.75);
        var tl = s.mx > -1e3 ? Math.atan2(s.my - cy, s.mx - cx) : -Math.PI / 2 - 0.6; la += (tl - la) * 0.05;
        var lx = Math.cos(la), ly = Math.sin(la);
        var glow = x.createRadialGradient(cx, cy, R, cx, cy, R * 1.08); glow.addColorStop(0, s.col(0.35, 0.5)); glow.addColorStop(1, s.col(0)); x.fillStyle = glow; x.fillRect(0, 0, s.w, s.h);
        x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.clip();
        x.fillStyle = s.col(1, 0.15); x.fillRect(0, 0, s.w, s.h);
        function proj(f) {
          var lo = f.lon + rot, X = Math.sin(lo) * Math.cos(f.lat), Y = Math.sin(f.lat), Z = Math.cos(lo) * Math.cos(f.lat);
          var Y2 = Y * ck + Z * sk, z = -Y * sk + Z * ck; if (z < 0.02) return null;
          var px = cx + X * R, py = cy - Y2 * R;
          if (py < -f.r * R * 2 || py > s.h + f.r * R * 2 || px < -f.r * R * 2 || px > s.w + f.r * R * 2) return null;
          return [px, py, f.r * R * Math.max(0.15, Math.sqrt(1 - X * X)), f.r * R * Math.max(0.12, z), z];
        }
        for (i = 0; i < Mr.length; i++) { var m = proj(Mr[i]); if (!m) continue; var g = x.createRadialGradient(m[0], m[1], 0, m[0], m[1], Math.max(m[2], m[3]) * 1.4); g.addColorStop(0, 'rgba(0,0,0,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(m[0], m[1], m[2] * 1.4, m[3] * 1.4, 0, 0, 6.283); x.fill(); }
        for (i = 0; i < C.length; i++) {
          var c = proj(C[i]); if (!c) continue; var rx = c[2], ry = c[3], w = Math.max(0.6, Math.min(rx, ry) * 0.18);
          x.fillStyle = 'rgba(0,0,0,.16)'; x.beginPath(); x.ellipse(c[0], c[1], rx, ry, 0, 0, 6.283); x.fill();
          x.fillStyle = 'rgba(0,0,0,.32)'; x.beginPath(); x.ellipse(c[0] + lx * rx * 0.25, c[1] + ly * ry * 0.25, rx * 0.82, ry * 0.82, 0, 0, 6.283); x.fill();
          x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = w; x.beginPath(); x.ellipse(c[0], c[1], rx, ry, 0, la + 2.2, la + 4.1); x.stroke();
          x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = w; x.beginPath(); x.ellipse(c[0] - lx * w, c[1] - ly * w, rx + w, ry + w, 0, la - 0.9, la + 0.9); x.stroke();
          if (C[i].r > 0.05) { x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(c[0], c[1], Math.max(1, rx * 0.12), 0, 6.283); x.fill(); }
        }
        var sh = x.createLinearGradient(cx + lx * R * 0.6, cy + ly * R * 0.6, cx - lx * R, cy - ly * R);
        sh.addColorStop(0, 'rgba(255,255,255,.08)'); sh.addColorStop(0.55, 'rgba(0,0,0,0)'); sh.addColorStop(0.9, 'rgba(0,0,0,.55)');
        x.fillStyle = sh; x.fillRect(0, 0, s.w, s.h);
        var lim = x.createRadialGradient(cx, cy, R * 0.92, cx, cy, R); lim.addColorStop(0, 'rgba(0,0,0,0)'); lim.addColorStop(1, 'rgba(0,0,0,.45)');
        x.fillStyle = lim; x.fillRect(0, 0, s.w, s.h);
        x.restore();
      }
    };
  });
}
