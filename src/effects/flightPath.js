function flightPath(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, D = [], pins = [], route = null, u = 0;
    function land(px, py) { var v = Math.sin(px * 7.1) * Math.cos(py * 5.3) + Math.sin(px * 2.3 + py * 3.1) * 0.8 + Math.cos(px * 13 - py * 2) * 0.3; return v > 0.05; }
    function build() {
      D = []; pins = []; var g = Math.max(9, 14 / Math.sqrt(s.density));
      for (var py = g; py < s.h - g / 2; py += g) for (var px = g; px < s.w - g / 2; px += g) if (land(px / s.w, py / s.h)) D.push(px, py);
      for (var i = 0; i < 7; i++) { var k = Math.floor(Math.random() * D.length / 2) * 2; pins.push([D[k], D[k + 1]]); }
    }
    function newRoute() { var a = Math.floor(Math.random() * pins.length), b = (a + 1 + Math.floor(Math.random() * (pins.length - 1))) % pins.length; route = [pins[a], pins[b]]; u = 0; }
    function at(q) { var a = route[0], b = route[1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.35; return [(1 - q) * (1 - q) * a[0] + 2 * q * (1 - q) * mx + q * q * b[0], (1 - q) * (1 - q) * a[1] + 2 * q * (1 - q) * my + q * q * b[1]]; }
    return {
      resize: function () { build(); newRoute(); },
      frame: function (t, dt) {
        s.clear();
        x.fillStyle = s.col(0.32); for (var i = 0; i < D.length; i += 2) x.fillRect(D[i] - 1.3, D[i + 1] - 1.3, 2.6, 2.6);
        u += dt * 0.22; if (u > 1.25) newRoute();
        var q = Math.min(1, u);
        x.strokeStyle = s.col(0.35); x.setLineDash([3, 6]); x.lineWidth = 1.5; x.beginPath();
        for (var k = 0; k <= 60; k++) { var p = at(k / 60); k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.stroke(); x.setLineDash([]);
        x.strokeStyle = s.col(0.9, 0.3); x.lineWidth = 2.5; x.beginPath();
        for (k = 0; k <= 60 * q; k++) { p = at(k / 60); k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.stroke();
        for (i = 0; i < pins.length; i++) {
          var pn = pins[i], act = pn === route[0] || pn === route[1], pr = 5 + (act ? 3 * (0.5 + 0.5 * Math.sin(t * 5)) : 0);
          if (act) { x.fillStyle = s.col(0.15); x.beginPath(); x.arc(pn[0], pn[1], pr * 3, 0, 6.283); x.fill(); }
          x.fillStyle = act ? s.col(1, 0.4) : s.col(0.6); x.beginPath(); x.arc(pn[0], pn[1], act ? 5 : 3.5, 0, 6.283); x.fill();
        }
        var pp = at(q), pq = at(Math.min(1, q + 0.01)), an = Math.atan2(pq[1] - pp[1], pq[0] - pp[0]), z = Math.min(s.w, s.h) * 0.035 * (1 + Math.sin(q * Math.PI) * 0.5);
        x.save(); x.translate(pp[0], pp[1]); x.rotate(an); x.fillStyle = s.col(1, 0.85);
        x.beginPath(); x.moveTo(z, 0); x.lineTo(z * 0.6, -z * 0.12); x.lineTo(-z * 0.1, -z * 0.12); x.lineTo(-z * 0.45, -z * 0.8); x.lineTo(-z * 0.65, -z * 0.8); x.lineTo(-z * 0.4, -z * 0.12); x.lineTo(-z * 0.8, -z * 0.12); x.lineTo(-z, -z * 0.4); x.lineTo(-z * 1.1, -z * 0.4); x.lineTo(-z * 0.95, 0);
        x.lineTo(-z * 1.1, z * 0.4); x.lineTo(-z, z * 0.4); x.lineTo(-z * 0.8, z * 0.12); x.lineTo(-z * 0.4, z * 0.12); x.lineTo(-z * 0.65, z * 0.8); x.lineTo(-z * 0.45, z * 0.8); x.lineTo(-z * 0.1, z * 0.12); x.lineTo(z * 0.6, z * 0.12); x.closePath(); x.fill(); x.restore();
      }
    };
  });
}
