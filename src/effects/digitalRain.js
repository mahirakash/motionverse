function digitalRain(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, cols = [], fs = 16, acc = 0, chars = '01アイウエオカキクケコサシスセソ<>/{}=+*';
    return {
      resize: function () { fs = Math.round(18 / Math.sqrt(s.density)); cols = []; for (var i = 0; i < Math.ceil(s.w / fs); i++) cols.push(Math.random() * -s.h / fs); s.clear(); },
      frame: function (t, dt) {
        acc += dt; if (acc < 0.055) return; acc = 0;
        s.clear(0.12);
        x.font = fs + 'px ui-monospace,Menlo,monospace'; x.textBaseline = 'top';
        for (var i = 0; i < cols.length; i++) {
          var y = cols[i] * fs, ch = chars[Math.floor(Math.random() * chars.length)];
          var near = s.mx > -1e3 && Math.abs(i * fs - s.mx) < 60;
          x.fillStyle = s.col(1, near ? 0.9 : 0.6); x.fillText(ch, i * fs, y);
          x.fillStyle = s.col(0.6); x.fillText(chars[Math.floor(Math.random() * chars.length)], i * fs, y - fs);
          cols[i] += near ? 2 : 1;
          if (y > s.h && Math.random() > 0.975) cols[i] = 0;
        }
      }
    };
  });
}
