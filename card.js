// Gatefold card: artwork front with a split oval; both halves fold outward. Canvas + Web Animations API.
(() => {
  "use strict";
  const C = window.INVITE, TAU = Math.PI * 2;
  const NAVY = "#1e395c", IVORY = "#f6f2e6", GOLD = "#c9a65a";
  const $ = s => document.querySelector(s);
  const cover = $("#cover"), stage = $("#stage");
  const leaves = [...stage.querySelectorAll(".leaf")];
  const art = new Image(); art.src = "front.jpg";
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function canvas(w, h, r) { const c = document.createElement("canvas"); c.width = Math.round(w * r); c.height = Math.round(h * r); const g = c.getContext("2d"); g.scale(r, r); return [c, g]; }
  function grain(g, w, h) {
    for (let i = 0; i < w * h / 14; i++) { g.fillStyle = rnd() > 0.5 ? "#ffffff12" : "#00000018"; g.fillRect(rnd() * w, rnd() * h, 1, 1); }
  }
  function oval(g, cx, cy, rx, ry) {                          // cusped (scalloped) oval
    g.beginPath();
    for (let i = 0; i <= 360; i++) {
      const a = i / 360 * TAU - Math.PI / 2, k = 1 + 0.055 * (Math.abs(Math.sin(a * 8)) - 0.6);
      g[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k);
    }
    g.closePath();
  }

  function paint(W, H, r) {
    const [source, g] = canvas(W, H, r); seed = 7;
    const cx = W / 2, cy = H / 2;
    // artwork zoomed to fill the portrait card, centred (the sides are cropped)
    const k = Math.max(W / art.width, H / art.height), aw = art.width * k, ah = art.height * k;
    g.fillStyle = NAVY; g.fillRect(0, 0, W, H);
    g.drawImage(art, cx - aw / 2, cy - ah / 2, aw, ah);
    grain(g, W, H);

    // plain centre oval with three rows of text
    const rx = W * 0.22, ry = rx * 1.3;
    g.save(); g.shadowColor = "#000b"; g.shadowBlur = 26; g.shadowOffsetY = 8; oval(g, cx, cy, rx, ry); g.fillStyle = GOLD; g.fill(); g.restore();
    oval(g, cx, cy, rx * 0.94, ry * 0.95); g.fillStyle = IVORY; g.fill();
    g.beginPath(); g.ellipse(cx, cy, rx * 0.8, ry * 0.83, 0, 0, TAU); g.strokeStyle = GOLD; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = NAVY; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `bold ${rx * 0.34}px Georgia, serif`;
    ["TAP", "TO", "OPEN"].forEach((t, i) => g.fillText(t, cx, cy + (i - 1) * rx * 0.46));

    // seam: straight, with a wave through the oval
    const top = cy - ry * 1.1, bot = cy + ry * 1.1, seam = [[cx, -2]];
    for (let i = 0; i <= 120; i++) { const t = i / 120; seam.push([cx + Math.sin(t * TAU * 2.5) * Math.sin(t * Math.PI) * W * 0.03, top + t * (bot - top)]); }
    seam.push([cx, H + 2]);
    // the cut is not drawn across the text
    const gap = (g2) => { g2.beginPath(); g2.rect(0, 0, W, H); g2.rect(0, cy - ry * 0.65, W, ry * 1.3); g2.clip("evenodd"); };
    return { source, seam, gap };
  }

  function build() {
    const W = Math.min(cover.clientWidth, 480), H = cover.clientHeight, r = Math.min(devicePixelRatio || 1, 2) * 1.25;
    const { source, seam, gap } = paint(W, H, r);
    stage.style.width = W + "px"; stage.style.height = H + "px";
    leaves.forEach((leaf, side) => {
      const left = !side, w = Math.ceil(W / 2 + W * 0.05), x0 = left ? 0 : W - w;
      leaf.style.width = w + "px"; leaf.replaceChildren();
      for (const kind of ["face", "shade", "back", "backshade"]) {
        const [c, g] = canvas(w, H, r), rear = kind.startsWith("back");
        c.className = kind;
        if (rear) { g.translate(w, 0); g.scale(-1, 1); }       // mirrored, because the element is turned 180 degrees
        g.translate(-x0, 0); g.beginPath();
        seam.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x + (left ? 0.4 : -0.4), y));
        g.lineTo(left ? 0 : W, H + 2); g.lineTo(left ? 0 : W, -2); g.closePath(); g.clip();
        if (kind === "face") {
          g.drawImage(source, 0, 0, W, H); gap(g);
          g.beginPath(); seam.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.strokeStyle = "#00000055"; g.lineWidth = 1.4; g.stroke();
        } else if (kind === "back") {
          g.fillStyle = IVORY; g.fillRect(x0, 0, w, H); g.strokeStyle = GOLD; g.lineWidth = 1.5;
          g.strokeRect(left ? W * 0.05 : W * 0.57, W * 0.05, W * 0.38, H - W * 0.1); seed = 11; grain(g, W, H);
        } else { g.fillStyle = "#06101f"; g.fillRect(x0, 0, w, H); }
        leaf.append(c);
      }
    });
  }

  const ready = art.decode().then(build);
  ready.catch(e => console.error("front.jpg failed to load", e));

  let opening = false;
  async function open(done) {
    if (opening) return; opening = true;
    await ready; document.body.classList.add("opened");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !stage.animate) { cover.hidden = true; done(); return; }
    // the flaps swing outward and off the screen while the view moves in on the flowers behind them
    const ms = 3000, run = (n, frames, o) => n.animate(frames, { duration: ms, fill: "forwards", ...o });
    const flaps = leaves.map((leaf, side) => {
      const s = side ? 1 : -1, delay = side ? 110 : 0;        // negative angle on the left leaf turns it toward the guest
      run(leaf.querySelector(".shade"), [{ opacity: 0 }, { opacity: 0.5, offset: 0.55 }, { opacity: 0.5 }], { delay });
      run(leaf.querySelector(".backshade"), [{ opacity: 0.5 }, { opacity: 0.1 }], { delay });
      return run(leaf, [{ transform: "rotateY(0deg)" }, { transform: `rotateY(${s * 172}deg)` }], { delay, easing: "cubic-bezier(.4,0,.4,1)" });
    });
    run($("#bloom"), [{ transform: "scale(1)" }, { transform: "scale(1.35)" }], { duration: 3600, easing: "cubic-bezier(.45,0,.35,1)" });
    Promise.all(flaps.map(a => a.finished)).then(() => { cover.hidden = true; done(); });
  }

  let size = innerWidth + "x" + innerHeight, timer;
  addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(() => { const s = innerWidth + "x" + innerHeight; if (!opening && s !== size) { size = s; ready.then(build); } }, 150); });
  window.openCard = open;
})();
