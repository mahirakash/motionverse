function lavaLamp(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, k = 5, gw = 1, gh = 1, oc = document.createElement('canvas'), q = oc.getContext('2d'), img = null, balls = [];
    for (var i = 0; i < 7; i++) balls.push({ p: Math.random() * 6.283, sx: 0.2 + Math.random() * 0.3, sy: 0.15 + Math.random() * 0.3, r: 0.09 + Math.random() * 0.07 });
    var rgb = s.rgb;
    return {
      resize: function () { gw = Math.ceil(s.w / k); gh = Math.ceil(s.h / k); oc.width = gw; oc.height = gh; img = q.createImageData(gw, gh); },
      frame: function (t) {
        var B = [], m = Math.min(gw, gh);
        for (var i = 0; i < balls.length; i++) { var b = balls[i]; B.push(gw * (0.5 + 0.38 * Math.sin(t * b.sx * 2 + b.p)), gh * (0.5 + 0.36 * Math.cos(t * b.sy * 2 + b.p * 1.3)), Math.pow(m * b.r * (0.8 + s.density * 0.2), 2)); }
        if (s.mx > -1e3) B.push(s.mx / k, s.my / k, Math.pow(m * 0.12, 2));
        var d = img.data, n = 0;
        for (var y = 0; y < gh; y++) for (var xx = 0; xx < gw; xx++) {
          var f = 0;
          for (var j = 0; j < B.length; j += 3) { var dx = xx - B[j], dy = y - B[j + 1]; f += B[j + 2] / (dx * dx + dy * dy + 1); }
          var a = f > 1 ? 1 : f > 0.75 ? (f - 0.75) * 4 : 0, l = f > 1 ? Math.min(0.6, (f - 1) * 0.25) : 0.4;
          d[n] = rgb[0] + (255 - rgb[0]) * l; d[n + 1] = rgb[1] + (255 - rgb[1]) * l; d[n + 2] = rgb[2] + (255 - rgb[2]) * l; d[n + 3] = a * 255; n += 4;
        }
        q.putImageData(img, 0, 0);
        s.clear(); x.imageSmoothingEnabled = true; x.drawImage(oc, 0, 0, s.w, s.h);
      }
    };
  });
}
