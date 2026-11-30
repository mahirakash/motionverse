function lanterns(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, L = [];
    function mk(l) { l = l || {}; l.z = 0.3 + Math.random() * 0.7; l.x = Math.random() * s.w; l.y = s.h + 40 + Math.random() * s.h * 0.5; l.p = Math.random() * 6.283; return l; }
    return {
      resize: function () { L = []; for (var i = 0; i < Math.round(28 * s.density); i++) { var l = mk(); l.y = Math.random() * s.h; L.push(l); } L.sort(function (a, b) { return a.z - b.z; }); },
      frame: function (t, dt) {
        s.clear();
        for (var i = 0; i < L.length; i++) {
          var l = L[i]; l.y -= (15 + 35 * l.z) * dt; var lx = l.x + Math.sin(t * 0.6 + l.p) * 14 * l.z;
          if (s.mx > -1e3) { var dx = lx - s.mx; if (Math.abs(dx) < 100 && Math.abs(l.y - s.my) < 100) l.x += (dx > 0 ? 1 : -1) * 40 * dt; }
          if (l.y < -50) mk(l);
          var w = 14 * l.z + 4, h = w * 1.3, fl = 0.85 + 0.15 * Math.sin(t * 8 + l.p * 5);
          var g = x.createRadialGradient(lx, l.y, 0, lx, l.y, w * 3.2); g.addColorStop(0, s.col(0.35 * fl * l.z)); g.addColorStop(1, s.col(0));
          x.fillStyle = g; x.fillRect(lx - w * 3.2, l.y - w * 3.2, w * 6.4, w * 6.4);
          var b = x.createLinearGradient(lx, l.y - h / 2, lx, l.y + h / 2); b.addColorStop(0, s.col(0.75 * fl, 0.2)); b.addColorStop(1, s.col(0.95 * fl, 0.75));
          x.fillStyle = b; x.beginPath(); x.moveTo(lx - w * 0.4, l.y - h / 2); x.lineTo(lx + w * 0.4, l.y - h / 2); x.lineTo(lx + w / 2, l.y + h / 2); x.lineTo(lx - w / 2, l.y + h / 2); x.closePath(); x.fill();
        }
      }
    };
  });
}
