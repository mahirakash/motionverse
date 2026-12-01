function dustStorm(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, PF = [], GR = [], hz = 0;
    function puff(init) { return { x: init ? Math.random() * 1.6 : 1.1 + Math.random() * 0.4, y: Math.random(), r: 0.08 + Math.random() * 0.18, v: 0.02 + Math.random() * 0.03, p: Math.random() * 6.283 }; }
    function build() {
      PF = []; GR = []; hz = s.h * 0.68;
      var n = Math.round(70 * s.density); for (var i = 0; i < n; i++) PF.push(puff(true));
      var m = Math.round(200 * s.density); for (var j = 0; j < m; j++) GR.push([Math.random(), Math.random(), 0.3 + Math.random() * 0.7]);
    }
    return {
      resize: build,
      frame: function (t, dt) {
        var W = s.w, H = s.h, wind = s.mx > -1e3 ? 0.6 + 1.6 * (1 - s.mx / W) : 1;
        s.clear();
        var sky = x.createLinearGradient(0, 0, 0, hz);
        sky.addColorStop(0, s.col(0.02)); sky.addColorStop(1, s.col(0.16, 0.35));
        x.fillStyle = sky; x.fillRect(0, 0, W, hz);
        var gd = x.createLinearGradient(0, hz, 0, H);
        gd.addColorStop(0, s.col(0.14, 0.2)); gd.addColorStop(1, s.col(0.04));
        x.fillStyle = gd; x.fillRect(0, hz, W, H - hz);
        x.lineWidth = 1;
        for (var r = 0; r < 18; r++) {
          var f = r / 18, yy = hz + Math.pow(f, 1.8) * (H - hz) + 2;
          x.strokeStyle = s.col(0.05 + 0.12 * f, 0.3); x.beginPath();
          for (var c = 0; c <= 40; c++) { var xx = c / 40 * W, sw = Math.sin(xx * 0.02 + t * 2.2 * wind + r) * (1 + f * 3); if (c) x.lineTo(xx, yy + sw); else x.moveTo(xx, yy + sw); }
          x.stroke();
        }
        x.globalCompositeOperation = s.blend;
        var M = Math.min(W, H);
        for (var i = 0; i < PF.length; i++) {
          var p = PF[i]; p.x -= dt * p.v * wind; if (p.x < -0.4) PF[i] = puff(false);
          var front = Math.min(1, Math.max(0, (1.25 - p.x))), X = p.x * W, Y = hz - (0.05 + p.y * 0.5) * H * (0.4 + front * 0.7), rr = M * p.r * (0.8 + front * 0.9) * (1 + 0.06 * Math.sin(t + p.p));
          var g = x.createRadialGradient(X, Y, 0, X, Y, rr);
          g.addColorStop(0, s.col(0.22 * front, 0.45)); g.addColorStop(1, s.col(0));
          x.fillStyle = g; x.beginPath(); x.arc(X, Y, rr, 0, 6.283); x.fill();
        }
        x.lineCap = 'round';
        for (var j = 0; j < GR.length; j++) {
          var q = GR[j]; q[0] -= dt * 0.18 * q[2] * wind; if (q[0] < 0) { q[0] = 1; q[1] = Math.random(); }
          var gx = q[0] * W, gy = hz - q[1] * H * 0.55 + Math.sin(t * 3 + j) * 3, L = 6 + 14 * q[2] * wind;
          x.strokeStyle = s.col(0.08 + 0.25 * q[2], 0.6); x.lineWidth = 0.6 + q[2]; x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + L, gy - L * 0.05); x.stroke();
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}
