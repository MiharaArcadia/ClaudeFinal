/* Arcade-Kulisse: Skyline mit Fernsehturm in echter Low-Res-Pixelgrafik (1 Pixel = 3–4 CSS-Pixel). */
(function () {
  'use strict';
  const canvas = document.getElementById('scene');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v => (v + .5) / 16);
  const SKY = [[7,4,15],[11,6,26],[24,10,46],[46,15,78],[94,22,104],[176,34,126]];
  const CYAN = '#05ffe0', PINK = '#ff2e97', GOLD = '#ffd23f';
  let W, H, S, water, back, stars, windows, tower, rings = [], frame = 0, last = 0, tint = CYAN, tintUntil = 0;

  function rng(seed) { return () => ((seed = Math.imul(seed ^ seed >>> 15, 1 | seed) + 0x6D2B79F5 | 0) >>> 0) / 4294967296; }

  function build() {
    S = innerWidth < 700 ? 3 : 4;
    W = Math.ceil(innerWidth / S); H = Math.ceil(innerHeight / S);
    canvas.width = W; canvas.height = H;
    water = H - Math.round(Math.max(24, H * .15));
    const r = rng(20261);
    back = document.createElement('canvas'); back.width = W; back.height = H;
    const b = back.getContext('2d'), img = b.createImageData(W, H);
    for (let y = 0; y < H; y++) {
      const t = Math.min(1, y / water) ** 2.6 * (SKY.length - 1), i = Math.min(SKY.length - 2, t | 0), f = t - i;
      for (let x = 0; x < W; x++) {
        const c = SKY[i + (f > BAYER[(y & 3) * 4 + (x & 3)] ? 1 : 0)], p = (y * W + x) * 4;
        img.data[p] = c[0]; img.data[p + 1] = c[1]; img.data[p + 2] = c[2]; img.data[p + 3] = 255;
      }
    }
    b.putImageData(img, 0, 0);
    stars = Array.from({length: W * H / 520 | 0}, () => ({x: r() * W | 0, y: r() * water * .8 | 0, p: r() * 90 | 0, c: r() < .15 ? CYAN : r() < .2 ? PINK : '#cfc4ff'}));

    // Hintere Häuserzeile
    for (let x = -4; x < W;) { const w = 7 + r() * 15 | 0, h = 9 + r() * 24 | 0; b.fillStyle = '#2a0d4a'; b.fillRect(x, water - h, w, h); x += w + (r() < .3 ? 2 : 0); }
    // Fernsehturm
    const tx = Math.round(W * (W < 200 ? .82 : .535)), th = Math.min(88, water * .52) | 0, top = water - th;
    tower = {x: tx, y: top};
    b.fillStyle = '#0d0620';
    b.fillRect(tx - 1, top + 16, 3, th - 16); b.fillRect(tx - 2, water - 26, 5, 26); b.fillRect(tx - 4, water - 9, 9, 9);
    b.fillRect(tx, top, 1, 16);
    b.fillRect(tx - 7, top + 19, 15, 4); b.fillRect(tx - 5, top + 17, 11, 8); b.fillRect(tx - 3, top + 15, 7, 12);
    b.fillStyle = '#8a1d6e'; b.fillRect(tx + 1, top + 27, 1, th - 36);
    windows = [];
    for (let x = tx - 6; x <= tx + 6; x += 2) windows.push({x, y: top + 20, c: GOLD, p: 0, on: true});
    // Vordere Häuserzeile
    for (let x = -3; x < W;) {
      const w = 9 + r() * 17 | 0, h = 7 + (r() ** 1.6) * 30 | 0, y = water - h;
      if (x + w > tx - 5 && x < tx + 6) { x += w; continue; }
      b.fillStyle = '#0d0620'; b.fillRect(x, y, w, h);
      b.fillStyle = '#4a1470'; b.fillRect(x, y, w, 1);
      if (r() < .3) { b.fillStyle = '#0d0620'; b.fillRect(x + (w >> 1), y - 5, 1, 5); }
      const col = r() < .45 ? GOLD : r() < .5 ? CYAN : PINK;
      for (let wy = y + 3; wy < water - 2; wy += 3) for (let wx = x + 2; wx < x + w - 1; wx += 3) if (r() < .34) windows.push({x: wx, y: wy, c: col, p: r() * 900 | 0});
      x += w + (r() < .25 ? 1 : 0);
    }
    rings = [6, 30, 54];
    draw();
  }

  function circle(cx, cy, r, color) {
    ctx.fillStyle = color;
    const gap = 1 + (r / 22 | 0), n = Math.ceil(r * 5);
    for (let i = 0; i < n; i += gap) { const a = Math.PI + Math.PI * i / n, x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r * .9); ctx.fillRect(x, y, 1, 1); }
  }

  function draw() {
    ctx.drawImage(back, 0, 0);
    for (const s of stars) { if ((frame + s.p) % 90 < 9) continue; ctx.fillStyle = s.c; ctx.fillRect(s.x, s.y, 1, 1); }
    const sat = (frame * .35) % (W * 2.2) | 0, sy = 22 + Math.round(Math.sin(sat / 40) * 4);
    ctx.fillStyle = '#8f7bd6'; ctx.fillRect(sat - 3, sy, 3, 2); ctx.fillRect(sat + 2, sy, 3, 2);
    ctx.fillStyle = '#fff'; ctx.fillRect(sat, sy - 1, 2, 3);
    if (frame % 24 < 4) { ctx.fillStyle = PINK; ctx.fillRect(sat, sy + 3, 1, 1); }
    const col = frame < tintUntil ? tint : null;
    rings.forEach((r, i) => circle(tower.x, tower.y, r, col || (i % 2 ? PINK : CYAN)));
    for (const w of windows) if (w.on || (frame + w.p) % 900 > 130) { ctx.fillStyle = w.c; ctx.fillRect(w.x, w.y, 1, w.on ? 1 : 2); }
    ctx.fillStyle = frame % 30 < 15 ? '#ff5a5a' : '#5a1530'; ctx.fillRect(tower.x, tower.y - 1, 1, 2);
    // Spiegelung im Fluss: jede Zeile wird gespiegelt und leicht versetzt
    const depth = H - water;
    for (let y = 0; y < depth; y++) {
      const dx = Math.round(Math.sin(y * .9 + frame * .11) * (1 + y * .09));
      ctx.drawImage(canvas, 0, Math.max(0, water - 1 - Math.round(y * 1.7)), W, 1, dx, water + y, W, 1);
    }
    ctx.fillStyle = 'rgba(9,4,24,.5)'; ctx.fillRect(0, water, W, depth);
    ctx.fillStyle = '#ff2e97'; ctx.fillRect(0, water, W, 1);
    ctx.fillStyle = 'rgba(5,255,224,.35)';
    for (let i = 0; i < 16; i++) { const x = (i * 71 + frame * .25 * (1 + i % 3)) % W | 0; ctx.fillRect(x, water + 3 + (i * 7) % Math.max(1, depth - 4), 3 + i % 5, 1); }
  }

  function tick(now) {
    requestAnimationFrame(tick);
    if (calm.matches || now - last < 40) return;
    last = now; frame++;
    rings = rings.map(r => r > 76 ? 2 : r + .5);
    draw();
  }
  let timer; addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { if (Math.ceil(innerWidth / S) !== W || Math.abs(innerHeight / S - H) > 25) build(); }, 120); });
  window.FNScene = {signal(color) { tint = color; tintUntil = frame + 45; }};
  build(); requestAnimationFrame(tick);
})();
