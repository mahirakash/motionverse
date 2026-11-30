function hexHive(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x;
    return {
      frame: function (t) {
        s.clear();
        var r = 22 / Math.sqrt(s.density), hw = r * Math.sqrt(3), cx = s.mx > -1e3 ? s.mx : s.w / 2, cy = s.my > -1e3 ? s.my : s.h / 2, bk = [[], [], [], [], []];
        for (var row = -1, py = 0; py < s.h + r * 2; row++, py = row * r * 1.5) {
          for (var px = (row % 2 ? hw / 2 : 0) - hw; px < s.w + hw; px += hw) {
            var d = Math.hypot(px - cx, py - cy), v = 0.5 + 0.5 * Math.sin(d * 0.025 - t * 3);
            v = Math.pow(v, 3) * Math.max(0.25, 1 - d / Math.max(s.w, s.h));
            bk[Math.min(4, Math.floor(v * 5))].push(px, py);
          }
        }
        for (var b = 0; b < 5; b++) {
          var L = bk[b]; x.strokeStyle = s.col(0.12 + b * 0.2, b * 0.12); x.fillStyle = s.col(b * 0.06); x.lineWidth = 1; x.beginPath();
          for (var q = 0; q < L.length; q += 2) for (var k = 0; k < 6; k++) { var a = Math.PI / 6 + k * Math.PI / 3, hx = L[q] + Math.cos(a) * (r - 2), hy = L[q + 1] + Math.sin(a) * (r - 2); k ? x.lineTo(hx, hy) : x.moveTo(hx, hy); if (k === 5) x.closePath(); }
          x.fill(); x.stroke();
        }
      }
    };
  });
}
