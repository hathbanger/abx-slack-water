(function () {
  var td = (window.abx && abx.tokenData) || {};
  var seedHex = String(td.seed || '0x' + '5eaf00d'.repeat(10)).replace(/^0x/, '').padStart(64, '0');
  var s = [0, 8, 16, 24].map(function (o) {
    return parseInt(seedHex.slice(o, o + 8), 16) >>> 0;
  });
  function rnd() {
    s[0] |= 0; s[1] |= 0; s[2] |= 0; s[3] |= 0;
    var t = (((s[0] + s[1]) | 0) + s[3]) | 0;
    s[3] = (s[3] + 1) | 0;
    s[0] = s[1] ^ (s[1] >>> 9);
    s[1] = (s[2] + (s[2] << 3)) | 0;
    s[2] = (s[2] << 21) | (s[2] >>> 11);
    s[2] = (s[2] + t) | 0;
    return (t >>> 0) / 4294967296;
  }
  for (var i = 0; i < 12; i++) rnd();
  function range(a, b) { return a + (b - a) * rnd(); }
  function pick(list) { return list[Math.floor(rnd() * list.length)]; }

  var palettes = [
    { name: 'Dawn', sky: ['#f6c9a8', '#f3e3c4'], sea: ['#e58f7b', '#2b4a6b'], moon: '#fff6e6', sand: '#e9d3b0', ink: '#6b3f3a' },
    { name: 'Noon', sky: ['#9fd3e6', '#e8f4ef'], sea: ['#58b7c4', '#0d4f73'], moon: '#ffffff', sand: '#efe2c2', ink: '#1f5a66' },
    { name: 'Dusk', sky: ['#3b2a5c', '#e88b6f'], sea: ['#b9577a', '#1b1740'], moon: '#ffe3c2', sand: '#c79a82', ink: '#2a1838' },
    { name: 'Storm', sky: ['#4a545c', '#aab3b5'], sea: ['#7d8f93', '#1c262c'], moon: '#dfe5e4', sand: '#a9a595', ink: '#222a2e' },
    { name: 'Night', sky: ['#070b1c', '#1c2b52'], sea: ['#24406e', '#04060f'], moon: '#f2f0dc', sand: '#39405a', ink: '#c9d2f0' }
  ];
  var pal = pick(palettes);
  var phase = rnd();
  var moonNames = ['New', 'Crescent', 'Quarter', 'Gibbous', 'Full'];
  var lit = 0.5 - 0.5 * Math.cos(phase * Math.PI * 2);
  var moonName = moonNames[Math.min(4, Math.floor(lit * 5))];
  var swell = range(0.25, 1);
  var swellName = swell < 0.5 ? 'Calm' : swell < 0.8 ? 'Rolling' : 'Heavy';
  var bandCount = 5 + Math.floor(rnd() * 5);
  var horizon = range(0.34, 0.5);
  var moonX = range(0.18, 0.82);
  var moonY = range(0.1, horizon - 0.08);
  var moonR = range(0.035, 0.07);

  var bands = [];
  for (var b = 0; b < bandCount; b++) {
    var depth = b / (bandCount - 1);
    var waves = [];
    for (var w = 0; w < 3; w++) {
      waves.push({
        f: range(0.6, 2.2) * (w + 1) * (1.6 - depth),
        a: range(0.3, 1) / (w + 1),
        p: range(0, Math.PI * 2),
        v: range(0.15, 0.6) * (rnd() < 0.5 ? -1 : 1) * (0.4 + depth)
      });
    }
    bands.push({ depth: depth, waves: waves, amp: (0.006 + 0.03 * depth) * swell });
  }

  var wrack = [];
  var wrackCount = 40 + Math.floor(rnd() * 90);
  for (var k = 0; k < wrackCount; k++) {
    wrack.push({ x: rnd(), y: range(0.2, 0.95), r: range(0.0015, 0.006), kind: Math.floor(rnd() * 3), tilt: range(0, Math.PI) });
  }
  var stars = [];
  if (pal.name === 'Night' || pal.name === 'Dusk') {
    var starCount = pal.name === 'Night' ? 140 : 40;
    for (var n = 0; n < starCount; n++) stars.push({ x: rnd(), y: rnd() * horizon * 0.95, r: range(0.0006, 0.0018), a: range(0.3, 1) });
  }

  function hex(c) {
    return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  }
  function mix(a, b, t) {
    var x = hex(a), y = hex(b);
    return 'rgb(' + [0, 1, 2].map(function (j) { return Math.round(x[j] + (y[j] - x[j]) * t); }).join(',') + ')';
  }

  document.documentElement.style.cssText = 'margin:0;height:100%;background:' + pal.sky[0];
  document.body.style.cssText = 'margin:0;height:100%;overflow:hidden';
  var canvas = document.createElement('canvas');
  canvas.style.cssText = 'display:block;width:100vw;height:100vh';
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');

  function draw(t) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = Math.max(1, Math.floor(window.innerWidth * dpr));
    var H = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    var U = Math.min(W, H);
    var hy = horizon * H;
    var shore = 0.86 * H;

    var sky = ctx.createLinearGradient(0, 0, 0, hy);
    sky.addColorStop(0, pal.sky[0]);
    sky.addColorStop(1, pal.sky[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, hy + 2);

    for (var i1 = 0; i1 < stars.length; i1++) {
      var st = stars[i1];
      ctx.globalAlpha = st.a * (0.75 + 0.25 * Math.sin(t * 0.8 + i1));
      ctx.fillStyle = pal.moon;
      ctx.beginPath();
      ctx.arc(st.x * W, st.y * H, st.r * U, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    var mx = moonX * W, my = moonY * H, mr = moonR * U;
    var glow = ctx.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 4);
    glow.addColorStop(0, 'rgba(255,255,255,' + (0.22 * lit).toFixed(3) + ')');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = mix(pal.sky[0], pal.moon, 0.14);
    ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
    ctx.fillStyle = pal.moon;
    var waxing = phase < 0.5;
    var k1 = Math.cos(phase * Math.PI * 2);
    ctx.beginPath();
    ctx.arc(mx, my, mr, -Math.PI / 2, Math.PI / 2, !waxing);
    ctx.ellipse(mx, my, Math.abs(k1) * mr, mr, 0, Math.PI / 2, -Math.PI / 2, waxing ? k1 > 0 : k1 < 0);
    ctx.fill();
    ctx.restore();

    for (var b1 = 0; b1 < bands.length; b1++) {
      var band = bands[b1];
      var base = hy + (shore - hy) * Math.pow(band.depth, 1.5);
      ctx.fillStyle = mix(pal.sea[0], pal.sea[1], band.depth);
      ctx.beginPath();
      ctx.moveTo(0, H);
      var step = Math.max(2, Math.floor(W / 240));
      for (var x = 0; x <= W + step; x += step) {
        var u = x / W, y = 0;
        for (var w1 = 0; w1 < 3; w1++) {
          var wv = band.waves[w1];
          y += Math.sin(u * wv.f * Math.PI * 2 + wv.p + t * wv.v) * wv.a;
        }
        ctx.lineTo(x, base + y * band.amp * H);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = pal.moon;
    for (var g = 0; g < 18; g++) {
      var gt = g / 18;
      var gy = hy + (shore - hy) * (0.03 + 0.9 * Math.pow(gt, 1.4));
      var gw = mr * (0.5 + 2.6 * gt) * (0.75 + 0.25 * Math.sin(g * 2.1 + t * 0.9));
      ctx.globalAlpha = 0.34 * lit * (1 - gt);
      ctx.beginPath();
      ctx.ellipse(mx + Math.sin(g * 1.7 + t * 0.6) * mr * 0.3, gy, gw, Math.max(1, U * 0.0016 * (1 + 2 * gt)), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    var tide = Math.sin(t * 0.25) * 0.012 * H;
    ctx.fillStyle = pal.sand;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (var x2 = 0; x2 <= W + 8; x2 += 8) {
      var u2 = x2 / W;
      ctx.lineTo(x2, shore + tide + Math.sin(u2 * 5 + bands[0].waves[0].p) * 0.008 * H + Math.sin(u2 * 13 + t * 0.4) * 0.003 * H);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = pal.ink;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = Math.max(1, U * 0.0012);
    for (var i2 = 0; i2 < wrack.length; i2++) {
      var it = wrack[i2];
      var px = it.x * W, py = shore + 0.02 * H + it.y * (H - shore - 0.02 * H), pr = it.r * U;
      ctx.globalAlpha = 0.35 + 0.5 * it.y;
      ctx.beginPath();
      if (it.kind === 0) {
        ctx.ellipse(px, py, pr * 1.5, pr, it.tilt, 0, Math.PI * 2);
        ctx.fill();
      } else if (it.kind === 1) {
        ctx.arc(px, py, pr * 1.6, it.tilt, it.tilt + Math.PI);
        ctx.stroke();
      } else {
        ctx.moveTo(px - Math.cos(it.tilt) * pr * 3, py - Math.sin(it.tilt) * pr);
        ctx.quadraticCurveTo(px, py - pr * 2, px + Math.cos(it.tilt) * pr * 3, py + Math.sin(it.tilt) * pr);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  draw(0);
  if (window.abx) {
    abx.traits({ Palette: pal.name, Moon: moonName, Swell: swellName, Bands: bandCount, Wrack: wrackCount < 70 ? 'Sparse' : wrackCount < 105 ? 'Scattered' : 'Dense' });
    abx.done();
  }
  var frame = 0;
  function loop() {
    frame++;
    draw(frame / 60);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  window.addEventListener('resize', function () { draw(frame / 60); });
})();
