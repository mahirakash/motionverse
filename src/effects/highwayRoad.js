function highwayRoad(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, z = 0, vx = 0, cars = [];
    for (var i = 0; i < 4; i++) cars.push({ z: 0.2 + i * 0.25, lane: i % 2 ? 0.35 : -0.35 });
    return {
      frame: function (t, dt) {
        s.clear();
        z += dt * 1.4;
        var hz = s.h * 0.42, target = s.mx > -1e3 ? (s.mx / s.w - 0.5) * s.w * 0.4 : Math.sin(t * 0.3) * s.w * 0.12; vx += (target - vx) * 0.04;
        var vp = s.w / 2 + vx, sky = x.createLinearGradient(0, 0, 0, hz);
        sky.addColorStop(0, s.col(0)); sky.addColorStop(1, s.col(0.25, 0.3)); x.fillStyle = sky; x.fillRect(0, 0, s.w, hz);
        var sun = x.createRadialGradient(vp, hz, 0, vp, hz, s.h * 0.25); sun.addColorStop(0, s.col(0.9, 0.7)); sun.addColorStop(1, s.col(0)); x.fillStyle = sun; x.beginPath(); x.arc(vp, hz, s.h * 0.25, Math.PI, 0); x.fill();
        function P(u, d) { var k = 1 / d; return [vp + (s.w / 2 - vp) * k + u * s.w * 0.45 * k, hz + (s.h - hz) * k]; }
        x.fillStyle = s.col(0.12);
        x.beginPath(); x.moveTo(vp, hz); var a = P(-1, 1), b = P(1, 1); x.lineTo(b[0], s.h); x.lineTo(a[0], s.h); x.closePath(); x.fill();
        x.strokeStyle = s.col(0.6); x.lineWidth = 2; x.beginPath(); x.moveTo(vp, hz); x.lineTo(a[0], s.h); x.moveTo(vp, hz); x.lineTo(b[0], s.h); x.stroke();
        for (var k = 0; k < 14; k++) {
          var d = 8 - ((z * 2 + k * 0.5) % 7);
          var p1 = P(0, d), p2 = P(0, d + 0.18), w = 4 / d;
          x.strokeStyle = s.col(Math.min(1, 1.2 / d), 0.4); x.lineWidth = Math.max(1, w); x.beginPath(); x.moveTo(p1[0], p1[1]); x.lineTo(p2[0], p2[1]); x.stroke();
          var l1 = P(-1.3, d), r1 = P(1.3, d), ph = s.h * 0.35 / d;
          x.fillStyle = s.col(Math.min(0.8, 1 / d)); x.fillRect(l1[0] - w / 2, l1[1] - ph, Math.max(1, w), ph); x.fillRect(r1[0] - w / 2, r1[1] - ph, Math.max(1, w), ph);
          x.fillStyle = s.col(Math.min(1, 1.5 / d), 0.8); x.beginPath(); x.arc(l1[0], l1[1] - ph, w * 1.4 + 0.5, 0, 6.283); x.arc(r1[0], r1[1] - ph, w * 1.4 + 0.5, 0, 6.283); x.fill();
        }
        for (i = 0; i < cars.length; i++) {
          var c = cars[i]; c.z += dt * 0.12; if (c.z > 1) c.z -= 1;
          var dd = 7.5 - c.z * 6.3, q = P(c.lane, dd), cw = s.w * 0.12 / dd;
          x.fillStyle = s.col(0.8, 0.2); x.fillRect(q[0] - cw / 2, q[1] - cw * 0.55, cw, cw * 0.45);
          var gl = x.createRadialGradient(q[0], q[1] - cw * 0.3, 0, q[0], q[1] - cw * 0.3, cw); gl.addColorStop(0, s.col(0.5, 0.6)); gl.addColorStop(1, s.col(0));
          x.fillStyle = gl; x.fillRect(q[0] - cw, q[1] - cw * 1.3, cw * 2, cw * 2);
        }
      }
    };
  });
}
