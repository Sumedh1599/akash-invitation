// Flower cover: blossoms fill the first screen, then a gentle wind carries them off in all directions.
(() => {
  "use strict";
  const TAU = Math.PI * 2, view = document.getElementById("bloom"), g = view.getContext("2d");
  const rand = (a, b) => a + Math.random() * (b - a), SIZE = 150;
  // [petals, outer colour, inner colour, centre colour, notched tip, layers]
  const KINDS = [
    [5, "#ffd9e4", "#ec7a9d", "#c2456e", true, 1],     // sakura, pink
    [5, "#fff4f7", "#f7b3c6", "#d4607f", true, 1],     // sakura, pale
    [5, "#ffc3d3", "#d94f7c", "#a8305a", true, 1],     // sakura, deep
    [7, "#ffe2d2", "#f29a7c", "#d9764f", false, 3],    // peach rose
    [8, "#fffdf6", "#f4e6c4", "#e0a82e", false, 2],    // jasmine white
    [9, "#fbd0e0", "#d8668f", "#f0c04a", false, 3]     // peony
  ];
  function sprite([n, outer, inner, heart, notch, layers]) {
    const c = document.createElement("canvas"); c.width = c.height = SIZE; const x = c.getContext("2d"); x.translate(SIZE / 2, SIZE / 2);
    for (let l = 0; l < layers; l++) {
      const len = (SIZE / 2 - 5) * (1 - l * 0.26), wid = len * (notch ? 0.62 : 0.55);
      for (let i = 0; i < n; i++) {
        x.save(); x.rotate((i + l * 0.5) / n * TAU); x.beginPath(); x.moveTo(0, 0);
        x.bezierCurveTo(wid, -len * 0.25, wid * 0.85, -len * 0.95, len * 0.16, -len);
        if (notch) x.lineTo(0, -len * 0.82); else x.quadraticCurveTo(0, -len * 1.08, -len * 0.16, -len);
        x.lineTo(-len * 0.16, -len); x.bezierCurveTo(-wid * 0.85, -len * 0.95, -wid, -len * 0.25, 0, 0);
        const f = x.createRadialGradient(0, 0, 2, 0, 0, len); f.addColorStop(0, inner); f.addColorStop(0.75, outer); f.addColorStop(1, outer);
        x.shadowColor = "#7a1f3f55"; x.shadowBlur = 7; x.fillStyle = f; x.fill(); x.shadowColor = "transparent";
        x.strokeStyle = inner + "88"; x.lineWidth = 1; x.stroke();
        x.beginPath(); x.moveTo(0, -len * 0.12); x.quadraticCurveTo(len * 0.04, -len * 0.4, 0, -len * 0.65); x.strokeStyle = inner + "66"; x.stroke(); x.restore();
      }
    }
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, d = SIZE * (i % 2 ? 0.13 : 0.09); x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * d, Math.sin(a) * d); x.strokeStyle = heart; x.lineWidth = 1.5; x.stroke(); x.beginPath(); x.arc(Math.cos(a) * d, Math.sin(a) * d, 3, 0, TAU); x.fillStyle = "#e9ab2f"; x.fill(); }
    return c;
  }
  const sprites = KINDS.map(sprite);

  let W = 0, H = 0, flowers = [], started = false, done = false;
  function fill() {                                        // jittered grid in two layers leaves no gap
    flowers = [];
    for (const [step, size] of [[46, 96], [58, 82]]) for (let y = -10; y < H + step; y += step) for (let x = -10; x < W + step; x += step)
      flowers.push({ img: sprites[Math.random() < 0.62 ? Math.random() * 3 | 0 : 3 + (Math.random() * 3 | 0)], x: x + rand(-14, 14), y: y + rand(-14, 14), s: size * rand(0.85, 1.25), a: rand(0, TAU) });
    flowers.sort(() => Math.random() - 0.5);
  }
  function draw(t) {                                       // t: seconds since the wind started
    g.clearRect(0, 0, W, H);
    const base = 1 - Math.min(1, Math.max(0, (t - 0.25) / 0.9));
    if (base > 0) { g.globalAlpha = base; g.fillStyle = "#f6c3d0"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    let visible = 0;
    for (const f of flowers) {
      let x = f.x, y = f.y, a = f.a, s = f.s, flip = 1;
      const k = f.wait === undefined ? 0 : Math.max(0, t - f.wait);
      if (k > 0) {
        const d = f.push * k * k;                           // slow start, then faster
        x += f.dx * d + Math.sin(k * 3 + f.phase) * 22 * Math.min(1, k);
        y += f.dy * d + Math.cos(k * 2.3 + f.phase) * 18 * Math.min(1, k);
        a += f.spin * k * k; s *= 1 + f.lift * k; flip = 0.35 + 0.65 * Math.abs(Math.cos(k * f.tumble));
      }
      if (x < -s || x > W + s || y < -s || y > H + s) continue;
      visible++; g.save(); g.translate(x, y); g.rotate(a); g.scale(1, flip); g.drawImage(f.img, -s / 2, -s / 2, s, s); g.restore();
    }
    return visible;
  }
  function blow() {                                        // outer flowers leave first; each flies away from the centre with a swirl
    const R = Math.hypot(W, H) / 2;
    for (const f of flowers) {
      const vx = f.x - W / 2, vy = f.y - H / 2, d = Math.hypot(vx, vy) || 1, a = Math.atan2(vy, vx) + rand(0.15, 0.75);
      Object.assign(f, { dx: Math.cos(a), dy: Math.sin(a), wait: (1 - Math.min(1, d / R)) * 1.5 + rand(0, 0.5), push: rand(90, 190), spin: rand(-1.4, 1.4), lift: rand(0, 0.14), phase: rand(0, TAU), tumble: rand(1.5, 4) });
    }
  }
  function end() { done = true; view.hidden = true; }
  function open(delay, onStart) {
    if (started) return; started = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { end(); onStart?.(); return; }
    setTimeout(() => {
      let t0; blow(); onStart?.();
      const frame = now => { t0 ??= now; const t = (now - t0) / 1000; if (draw(t) && t < 9) requestAnimationFrame(frame); else end(); };
      requestAnimationFrame(frame);
    }, delay);
  }
  function build() {
    const w = view.clientWidth, h = view.clientHeight; if (started || !w || !h || (w === W && h === H)) return;
    const r = Math.min(devicePixelRatio || 1, 2); W = w; H = h; view.width = W * r; view.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); fill(); draw(0);
  }
  new ResizeObserver(build).observe(view);
  window.Bloom = { open, get cleared() { return done; } };
})();
