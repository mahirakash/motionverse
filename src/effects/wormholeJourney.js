function wormholeJourney(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, ST = [], DK = [], PL = [], T = 0, L = 22, vx = 0, vy = 0;
    function build() {
      ST = []; DK = []; PL = [];
      var n = Math.round(420 * s.density);
      for (var i = 0; i < n; i++) ST.push({ x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random(), b: Math.random() });
      var m = Math.round(700 * s.density);
      for (var j = 0; j < m; j++) DK.push({ a: Math.random() * 6.283, r: 1.15 + Math.pow(Math.random(), 2) * 1.6, sp: 0.6 + Math.random() * 0.8 });
      for (var k = 0; k < 5; k++) PL.push({ r: 0.16 + k * 0.12, a: Math.random() * 6.283, s: 0.5 / (1 + k * 0.6), z: [3, 4.2, 5.5, 3.6, 4.8][k], h: [-40, 70, 150, 20, -110][k] });
    }
    function ease(v) { return v * v * (3 - 2 * v); }
    function stars(cx, cy, speed, dt, lens, R) {
      var D = Math.max(s.w, s.h);
      for (var i = 0; i < ST.length; i++) {
        var p = ST[i]; p.z -= dt * speed; if (p.z <= 0.02) { p.z = 1; p.x = (Math.random() - 0.5) * 2; p.y = (Math.random() - 0.5) * 2; }
        var X = cx + p.x / p.z * D * 0.25, Y = cy + p.y / p.z * D * 0.25;
        if (lens) { var dx = X - cx, dy = Y - cy, d = Math.hypot(dx, dy) || 1; if (d < R * 3) { var push = R * R / d * 0.9; X += dx / d * push; Y += dy / d * push; } }
        var al = Math.min(1, (1 - p.z) * 1.6) * (0.4 + 0.6 * p.b);
        if (speed > 0.6) {
          var X0 = cx + p.x / (p.z + dt * speed * 2.5) * D * 0.25, Y0 = cy + p.y / (p.z + dt * speed * 2.5) * D * 0.25;
          x.strokeStyle = s.col(al, 0.7); x.lineWidth = 1.2; x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X, Y); x.stroke();
        } else { var z = 0.6 + (1 - p.z) * 1.6; x.fillStyle = s.col(al, 0.8); x.fillRect(X, Y, z, z); }
      }
    }
    return {
      resize: build,
      frame: function (t, dt) {
        T += dt; if (T > L) T -= L;
        if (s.clicks && s.clicks.length) { s.clicks.length = 0; T = T < 7 ? 7 : T < 11.5 ? 11.5 : 0; }
        var tx = s.mx > -1e3 ? (s.mx - s.w / 2) * 0.08 : 0, ty = s.my > -1e3 ? (s.my - s.h / 2) * 0.08 : 0;
        vx += (tx - vx) * Math.min(1, dt * 2); vy += (ty - vy) * Math.min(1, dt * 2);
        var cx = s.w / 2 + vx, cy = s.h / 2 + vy, M = Math.min(s.w, s.h);
        s.clear();
        x.globalCompositeOperation = s.blend; x.lineCap = 'round';
        if (T < 7) {
          var f = ease(T / 7), R = M * (0.05 + Math.pow(f, 2.2) * 0.9);
          stars(cx, cy, 0.05 + f * 0.3, dt, true, R);
          var hg = x.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 3.2);
          hg.addColorStop(0, s.col(0.55, 0.7)); hg.addColorStop(0.25, s.col(0.18, 0.4)); hg.addColorStop(1, s.col(0));
          x.fillStyle = hg; x.fillRect(0, 0, s.w, s.h);
          for (var i = 0; i < DK.length; i++) {
            var d = DK[i]; d.a += dt * d.sp * (1.6 / d.r) * (1 + f * 2);
            var rr = R * d.r, ex = Math.cos(d.a) * rr, ey = Math.sin(d.a) * rr * 0.28, front = Math.sin(d.a) > 0;
            x.strokeStyle = s.col((front ? 0.75 : 0.35) / d.r, 0.85); x.lineWidth = Math.max(1, R * 0.012);
            var a2 = d.a - 0.08 * d.sp, ex2 = Math.cos(a2) * rr, ey2 = Math.sin(a2) * rr * 0.28;
            x.beginPath(); x.moveTo(cx + ex2, cy + ey2); x.lineTo(cx + ex, cy + ey); x.stroke();
          }
          x.globalCompositeOperation = 'source-over';
          x.fillStyle = s.light ? '#0b0a0d' : '#000'; x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.fill();
          x.strokeStyle = s.col(0.9, 0.95); x.lineWidth = Math.max(1, R * 0.03); x.beginPath(); x.arc(cx, cy, R * 1.04, 0, 6.283); x.stroke();
          if (f > 0.85) { x.fillStyle = 'rgba(0,0,0,' + (f - 0.85) / 0.15 + ')'; x.fillRect(0, 0, s.w, s.h); }
        } else if (T < 11.5) {
          var u = (T - 7) / 4.5;
          x.fillStyle = s.light ? '#0b0a0d' : '#000'; x.fillRect(0, 0, s.w, s.h);
          x.globalCompositeOperation = 'lighter';
          for (var k = 0; k < 26; k++) {
            var z = ((k / 26) - T * 0.9) % 1; if (z < 0) z += 1; z = 0.04 + z * 0.96;
            var rad = M * 0.09 / z, tw = T * 1.3 + k * 0.4;
            x.strokeStyle = s.hsl(k * 9 + u * 200, Math.min(1, (1 - z) * 1.4) * 0.38, 10); x.lineWidth = Math.max(0.8, 0.9 / z);
            x.beginPath(); x.ellipse(cx + Math.sin(tw) * 30 * (1 - z), cy + Math.cos(tw * 0.8) * 20 * (1 - z), rad, rad * 0.92, tw * 0.2, 0, 6.283); x.stroke();
          }
          stars(cx, cy, 2.4, dt, false, 0);
          var core = x.createRadialGradient(cx, cy, 0, cx, cy, M * 0.25);
          core.addColorStop(0, s.hsl(180, 0.3 + u * 0.7, 30)); core.addColorStop(1, s.hsl(180, 0));
          x.fillStyle = core; x.fillRect(0, 0, s.w, s.h);
          if (u > 0.82) { x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(255,255,255,' + (u - 0.82) / 0.18 + ')'; x.fillRect(0, 0, s.w, s.h); }
        } else {
          var v = (T - 11.5) / (L - 11.5), fl = Math.max(0, 1 - v * 6), zoom = 1.25 - ease(Math.min(1, v * 2)) * 0.25;
          stars(cx, cy, 0.03, dt, false, 0);
          var sr = M * 0.07 * zoom, sg = x.createRadialGradient(cx, cy, 0, cx, cy, sr * 4);
          sg.addColorStop(0, s.hsl(180, 1, 40)); sg.addColorStop(0.15, s.hsl(180, 0.7, 25)); sg.addColorStop(0.5, s.hsl(180, 0.06, 10)); sg.addColorStop(1, s.hsl(180, 0));
          x.fillStyle = sg; x.fillRect(0, 0, s.w, s.h);
          for (var p = 0; p < PL.length; p++) {
            var q = PL[p], orx = M * q.r * 1.6 * zoom, ory = orx * 0.32; q.a += dt * q.s;
            x.strokeStyle = s.col(0.12, 0.5); x.lineWidth = 1; x.beginPath(); x.ellipse(cx, cy, orx, ory, 0, 0, 6.283); x.stroke();
            var X = cx + Math.cos(q.a) * orx, Y = cy + Math.sin(q.a) * ory, pr = Math.max(2, M * 0.006 * q.z * zoom);
            x.globalCompositeOperation = 'source-over';
            if (Math.sin(q.a) < 0 && Math.hypot(X - cx, Y - cy) < sr) continue;
            var pg = x.createRadialGradient(X - pr * 0.4, Y - pr * 0.4, 0, X, Y, pr);
            pg.addColorStop(0, s.hsl(q.h + 180, 1, 30)); pg.addColorStop(1, s.hsl(q.h + 180, 0.9, -15));
            x.fillStyle = pg; x.beginPath(); x.arc(X, Y, pr, 0, 6.283); x.fill();
            x.globalCompositeOperation = s.blend;
          }
          x.globalCompositeOperation = 'source-over';
          if (fl > 0) { x.fillStyle = 'rgba(255,255,255,' + fl + ')'; x.fillRect(0, 0, s.w, s.h); }
          if (v > 0.9) { x.fillStyle = 'rgba(0,0,0,' + (v - 0.9) * 10 * (s.light ? 0.3 : 1) + ')'; x.fillRect(0, 0, s.w, s.h); }
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}
