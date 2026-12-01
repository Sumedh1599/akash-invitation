// Cherry blossoms that fall in a loop. One 2D canvas.
(() => {
  "use strict";
  const TAU = Math.PI * 2, cv = document.getElementById("effects"), g = cv.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, rand = (a, b) => a + Math.random() * (b - a);
  let W, H, flowers = [], last = null;
  function size() { const r = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); }

  function sprite(petalCount) {                               // pre-drawn blossom (5) or single petal (1)
    const c = document.createElement("canvas"), s = 64; c.width = c.height = s; const x = c.getContext("2d");
    x.translate(s / 2, petalCount > 1 ? s / 2 : s * 0.9);
    const len = petalCount > 1 ? 29 : 52, wid = len * 0.62;
    for (let i = 0; i < petalCount; i++) {
      x.beginPath(); x.moveTo(0, 0);
      x.bezierCurveTo(wid, -len * 0.25, wid * 0.85, -len * 0.95, len * 0.16, -len);
      x.lineTo(0, -len * 0.82); x.lineTo(-len * 0.16, -len);  // notch at the petal tip
      x.bezierCurveTo(-wid * 0.85, -len * 0.95, -wid, -len * 0.25, 0, 0);
      const f = x.createRadialGradient(0, 0, 2, 0, 0, len); f.addColorStop(0, "#e5648c"); f.addColorStop(0.4, "#f7a9c0"); f.addColorStop(1, "#ffdfe8");
      x.fillStyle = f; x.fill(); x.strokeStyle = "#e9809f99"; x.lineWidth = 0.8; x.stroke(); x.rotate(TAU / petalCount);
    }
    if (petalCount > 1) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 10, Math.sin(a) * 10); x.strokeStyle = "#c2456e"; x.stroke(); x.beginPath(); x.arc(Math.cos(a) * 11, Math.sin(a) * 11, 1.8, 0, TAU); x.fillStyle = "#e3a62f"; x.fill(); }
    return c;
  }
  const blossom = sprite(5), petal = sprite(1);
  function flower(top) { const full = Math.random() < 0.35; return { img: full ? blossom : petal, x: rand(0, W), y: top ? rand(-H * 0.4, -20) : rand(-H, -20), s: full ? rand(16, 28) : rand(9, 17), v: rand(28, 62), p: rand(0, TAU), a: rand(0, TAU), spin: rand(-1, 1), sway: rand(14, 36) }; }

  function frame(now) {
    const dt = last === null ? 0 : Math.min((now - last) / 1000, 0.05); last = now;
    g.clearRect(0, 0, W, H);
    flowers.forEach((f, i) => {
      f.y += f.v * dt; f.p += dt * 1.6; f.a += f.spin * dt; f.x += Math.sin(f.p) * f.sway * dt;
      if (f.y > H + 30) flowers[i] = flower(true);            // endless loop
      g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(f.p * 0.7)));
      g.globalAlpha = 0.92; g.drawImage(f.img, -f.s / 2, -f.s / 2, f.s, f.s); g.restore();
    });
    requestAnimationFrame(frame);
  }
  let running = false;
  function start() { if (running || still) return; running = true; flowers = Array.from({ length: 34 }, () => flower(false)); requestAnimationFrame(frame); }
  addEventListener("resize", size); size();
  window.Effects = { start, get count() { return { flowers: flowers.length }; } };
})();
