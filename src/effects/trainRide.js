function trainRide(el, o) {
  return kkStage(el, o, function (s) {
    var x = s.x, off = 0, puffs = [], hop = 0, hv = 0;
    return {
      frame: function (t, dt) {
        var S = Math.min(s.w / 900, s.h / 500), sp = 260 * S * (s.mx > -1e3 ? 0.4 + s.mx / s.w * 1.8 : 1);
        off += sp * dt; s.clear();
        var gy = s.h * 0.7;
        for (var k = 0; k < 2; k++) { x.fillStyle = s.col(0.06 + k * 0.07); x.beginPath(); x.moveTo(0, gy);
          for (var px = 0; px <= s.w + 20; px += 20) x.lineTo(px, gy - (60 + k * 40) * S * (0.6 + 0.4 * Math.sin((px + off * (0.1 + k * 0.2)) * 0.005 + k * 3))); x.lineTo(s.w, gy); x.closePath(); x.fill(); }
        x.strokeStyle = s.col(0.3); x.lineWidth = 1;
        for (var pole = -(off % (220 * S)); pole < s.w; pole += 220 * S) { x.beginPath(); x.moveTo(pole, gy); x.lineTo(pole, gy - 150 * S); x.stroke(); }
        x.beginPath(); for (pole = -(off % (220 * S)) - 220 * S; pole < s.w; pole += 220 * S) { x.moveTo(pole, gy - 145 * S); x.quadraticCurveTo(pole + 110 * S, gy - 128 * S, pole + 220 * S, gy - 145 * S); } x.stroke();
        x.fillStyle = s.col(0.25); for (var sl = -(off % (24 * S)); sl < s.w; sl += 24 * S) x.fillRect(sl, gy + 4 * S, 12 * S, 4 * S);
        x.fillStyle = s.col(0.6); x.fillRect(0, gy, s.w, 2.5 * S);
        while (s.clicks.length) { s.clicks.shift(); if (hop === 0) { hv = -420 * S; for (var pb = 0; pb < 8; pb++) puffs.push({ x: s.w * 0.12 + 3 * 150 * S + 119 * S + (Math.random() - 0.5) * 30 * S, y: gy - 100 * S, r: 10 * S, l: 1 }); } }
        hv += 1400 * S * dt; hop = Math.min(0, hop + hv * dt); if (hop === 0) hv = 0;
        var tx = s.w * 0.12, ty = gy - 4 * S + hop, bounce = Math.sin(t * 22) * 0.8 * S, cars = 3;
        x.fillStyle = s.col(0.9, 0.15);
        for (var c = 0; c < cars; c++) {
          var cx = tx + c * 150 * S;
          x.beginPath(); x.roundRect ? x.roundRect(cx, ty - 72 * S + bounce, 140 * S, 58 * S, 8 * S) : x.rect(cx, ty - 72 * S + bounce, 140 * S, 58 * S); x.fill();
          x.fillStyle = s.col(0.9, 0.85); for (var w = 0; w < 4; w++) x.fillRect(cx + 12 * S + w * 32 * S, ty - 62 * S + bounce, 20 * S, 18 * S);
          x.fillStyle = s.col(0.9, 0.15);
        }
        var lx = tx + cars * 150 * S;
        x.beginPath(); x.moveTo(lx, ty - 14 * S + bounce); x.lineTo(lx, ty - 92 * S + bounce); x.lineTo(lx + 60 * S, ty - 92 * S + bounce); x.lineTo(lx + 60 * S, ty - 62 * S + bounce); x.lineTo(lx + 150 * S, ty - 62 * S + bounce); x.quadraticCurveTo(lx + 180 * S, ty - 50 * S, lx + 176 * S, ty - 14 * S + bounce); x.closePath(); x.fill();
        x.fillRect(lx + 110 * S, ty - 92 * S + bounce, 18 * S, 30 * S);
        x.fillStyle = s.col(0.9, 0.85); x.fillRect(lx + 12 * S, ty - 84 * S + bounce, 36 * S, 22 * S);
        if (Math.random() < dt * 9) puffs.push({ x: lx + 119 * S, y: ty - 96 * S, r: 8 * S, l: 1 });
        for (var i = puffs.length - 1; i >= 0; i--) { var p = puffs[i]; p.l -= dt * 0.5; if (p.l <= 0) { puffs.splice(i, 1); continue; } p.x -= sp * dt * 0.9; p.y -= 30 * S * dt; p.r += 18 * S * dt; x.fillStyle = s.col(p.l * 0.35, 0.6); x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill(); }
        for (var wl = 0; wl < cars * 2 + 3; wl++) {
          var wx2 = wl < cars * 2 ? tx + Math.floor(wl / 2) * 150 * S + (wl % 2 ? 112 : 28) * S : lx + (30 + (wl - cars * 2) * 55) * S, rr = (wl >= cars * 2 ? 15 : 11) * S, wy2 = ty - rr + 3 * S;
          x.fillStyle = s.col(1, 0.3); x.beginPath(); x.arc(wx2, wy2, rr, 0, 6.283); x.fill();
          x.strokeStyle = s.bg === 'transparent' ? '#000' : s.bg; x.lineWidth = 2 * S; var an = off / rr; x.beginPath(); x.moveTo(wx2 - Math.cos(an) * rr * 0.7, wy2 - Math.sin(an) * rr * 0.7); x.lineTo(wx2 + Math.cos(an) * rr * 0.7, wy2 + Math.sin(an) * rr * 0.7); x.stroke();
        }
        x.strokeStyle = s.col(0.8, 0.5); x.lineWidth = 3 * S; var ra = off / (15 * S);
        x.beginPath(); x.moveTo(lx + 30 * S + Math.cos(ra) * 8 * S, ty - 12 * S + Math.sin(ra) * 8 * S); x.lineTo(lx + 140 * S + Math.cos(ra) * 8 * S, ty - 12 * S + Math.sin(ra) * 8 * S); x.stroke();
      }
    };
  });
}
