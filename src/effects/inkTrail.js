function inkTrail(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, T = [], hx = 0, hy = 0;
    return {
      frame: function (t, dt) {
        var tx = s.mx > -1e3 ? s.mx : s.w * (0.5 + 0.36 * Math.sin(t * 0.9)), ty = s.my > -1e3 ? s.my : s.h * (0.5 + 0.32 * Math.sin(t * 1.7));
        hx += (tx - hx) * 0.25; hy += (ty - hy) * 0.25;
        T.unshift({ x: hx, y: hy }); var max = Math.round(50 * s.density) + 10; if (T.length > max) T.length = max;
        s.clear(); x.lineCap = 'round'; x.lineJoin = 'round'; x.globalCompositeOperation = s.blend;
        for (var pass = 0; pass < 2; pass++) for (var i = 1; i < T.length; i++) {
          var l = 1 - i / T.length;
          x.strokeStyle = pass ? s.col(l * 0.9, 0.3 + l * 0.5) : s.col(l * 0.12);
          x.lineWidth = (pass ? 14 : 40) * l + 1;
          x.beginPath(); x.moveTo(T[i - 1].x, T[i - 1].y); x.lineTo(T[i].x, T[i].y); x.stroke();
        }
        x.globalCompositeOperation = 'source-over';
      }
    };
  });
}
