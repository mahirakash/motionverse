function solarFlare(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, E = [], loops = [], sp = [], tex = document.createElement('canvas'), i;
    tex.width = tex.height = 256; var q = tex.getContext('2d');
    for (i = 0; i < 2600; i++) { var r = 2 + Math.random() * 5; q.fillStyle = 'rgba(255,255,255,' + (0.03 + Math.random() * 0.06) + ')'; q.beginPath(); q.arc(Math.random() * 256, Math.random() * 256, r, 0, 6.283); q.fill(); }
    var base = Math.random() * 6.283; for (i = 0; i < 3; i++) loops.push({ a: base + i * (1.7 + Math.random() * 0.8), w: 0.07 + Math.random() * 0.12, h: 0.25 + Math.random() * 0.45, p: Math.random() * 6.283, sp: 0.25 + Math.random() * 0.35 });
    for (i = 0; i < 180; i++) sp.push({ a: i / 180 * 6.283, p: Math.random() * 6.283, f: 2 + Math.random() * 4 });
    return {
      frame: function (t, dt) {
        s.clear();
        var cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) * 0.24, aim = s.mx > -1e3 ? Math.atan2(s.my - cy, s.mx - cx) : null;
        var co = x.createRadialGradient(cx, cy, R * 0.95, cx, cy, R * 2.8);
        co.addColorStop(0, s.hsl(5, s.light ? 0.35 : 0.45, 8)); co.addColorStop(0.35, s.hsl(-5, 0.12)); co.addColorStop(1, s.hsl(-10, 0));
        x.fillStyle = co; x.fillRect(0, 0, s.w, s.h);
        x.globalCompositeOperation = s.blend; x.lineCap = 'round';
        // spicules: flickering tongues of fire all around the limb
        for (i = 0; i < sp.length; i++) {
          var p = sp[i], len = R * (0.04 + 0.07 * Math.pow(0.5 + 0.5 * Math.sin(t * p.f + p.p), 2)), a = p.a + Math.sin(t * 0.7 + p.p) * 0.02;
          if (aim !== null) { var da = Math.abs(((a - aim + 9.42) % 6.283) - 3.14); if (da < 0.5) len *= 1 + (0.5 - da) * 3; }
          x.strokeStyle = s.hsl(15, s.light ? 0.6 : 0.35, 15); x.lineWidth = 2.2;
          x.beginPath(); x.moveTo(cx + Math.cos(a) * R * 0.97, cy + Math.sin(a) * R * 0.97); x.quadraticCurveTo(cx + Math.cos(a + 0.02) * (R + len * 0.6), cy + Math.sin(a + 0.02) * (R + len * 0.6), cx + Math.cos(a - 0.01) * (R + len), cy + Math.sin(a - 0.01) * (R + len)); x.stroke();
        }
        // prominences: bundles of thin plasma strands arcing off the surface
        for (i = 0; i < loops.length; i++) {
          var L = loops[i], ac = L.a + t * 0.04, h = R * L.h * (0.8 + 0.2 * Math.sin(t * L.sp + L.p));
          for (var k = 0; k < 9; k++) {
            var off = (k - 4) * 0.008, a1 = ac - L.w + off, a2 = ac + L.w * (0.6 + k * 0.05) + off, hh = h * (0.6 + k * 0.05);
            var x1 = cx + Math.cos(a1) * R * 0.98, y1 = cy + Math.sin(a1) * R * 0.98, x2 = cx + Math.cos(a2) * R * 0.98, y2 = cy + Math.sin(a2) * R * 0.98;
            var mx = cx + Math.cos(ac + Math.sin(t * 0.6 + k) * 0.05) * (R + hh * 2), my = cy + Math.sin(ac + Math.sin(t * 0.6 + k) * 0.05) * (R + hh * 2);
            x.strokeStyle = s.hsl(10 + k * 2, s.light ? 0.4 : 0.22, 10 + k); x.lineWidth = 1.2 + (k % 3) * 0.6;
            x.beginPath(); x.moveTo(x1, y1); x.quadraticCurveTo(mx, my, x2, y2); x.stroke();
          }
          if (Math.random() < dt * 14 * s.density) { var u = Math.random(); E.push({ x: cx + Math.cos(ac) * (R + h * u), y: cy + Math.sin(ac) * (R + h * u), vx: Math.cos(ac) * 50, vy: Math.sin(ac) * 50, l: 1 }); }
        }
        // ejected plasma, streaming out (aimed at the cursor if present)
        var em = (aim !== null ? 4 : 1.5) * dt * 50 * s.density;
        for (i = 0; i < em; i++) {
          var an = aim !== null && Math.random() < 0.7 ? aim + (Math.random() - 0.5) * 0.35 : Math.random() * 6.283, v = 40 + Math.random() * 160;
          E.push({ x: cx + Math.cos(an) * R, y: cy + Math.sin(an) * R, vx: Math.cos(an) * v, vy: Math.sin(an) * v, l: 1 });
        }
        for (i = E.length - 1; i >= 0; i--) {
          var e = E[i]; e.l -= dt * 0.6; if (e.l <= 0) { E.splice(i, 1); continue; }
          var dx = e.x - cx, dy = e.y - cy, d = Math.sqrt(dx * dx + dy * dy) || 1;
          e.vx += -dy / d * 30 * dt; e.vy += dx / d * 30 * dt;
          var nx = e.x + e.vx * dt, ny = e.y + e.vy * dt;
          x.strokeStyle = s.hsl(e.l * 25 - 10, e.l * 0.7, e.l * 18); x.lineWidth = 0.6 + e.l * 1.6;
          x.beginPath(); x.moveTo(e.x - e.vx * 0.05, e.y - e.vy * 0.05); x.lineTo(nx, ny); x.stroke();
          e.x = nx; e.y = ny;
        }
        x.globalCompositeOperation = 'source-over';
        // the disc: limb-darkened, with slowly turning granulation
        var g = x.createRadialGradient(cx - R * 0.15, cy - R * 0.15, 0, cx, cy, R);
        g.addColorStop(0, s.hsl(30, 1, 32, 10)); g.addColorStop(0.5, s.hsl(18, 1, 14)); g.addColorStop(0.85, s.hsl(5, 1, 0)); g.addColorStop(1, s.hsl(-8, 1, -14));
        x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.fill();
        x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.clip();
        x.translate(cx, cy); x.rotate(t * 0.02); x.globalAlpha = 0.7;
        for (var tx = -2; tx < 2; tx++) for (var ty = -2; ty < 2; ty++) x.drawImage(tex, tx * R * 0.9, ty * R * 0.9, R * 0.9, R * 0.9);
        x.restore();
        var rim = x.createRadialGradient(cx, cy, R * 0.7, cx, cy, R);
        rim.addColorStop(0, 'rgba(0,0,0,0)'); rim.addColorStop(1, 'rgba(0,0,0,' + (s.light ? 0.25 : 0.35) + ')');
        x.fillStyle = rim; x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.fill();
      }
    };
  });
}
