(() => {
  "use strict";
  const C = window.INVITE, $ = s => document.querySelector(s);
  const fmt = (iso, o) => new Intl.DateTimeFormat("en-IN", { timeZone: C.timeZone, ...o }).format(new Date(iso));
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };

  document.querySelectorAll("[data-f]").forEach(n => n.textContent = C[n.dataset.f]);
  document.title = `${C.groom} & ${C.bride} - Wedding Invitation`;
  const part = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: C.timeZone, day: "2-digit", month: "short", year: "numeric" }).formatToParts(new Date(C.start)).map(p => [p.type, p.value]));
  $("#mainDate").textContent = `${part.day} | ${part.month.slice(0, 3).toUpperCase()} | ${part.year}`;
  $("#mainTime").textContent = "at " + fmt(C.start, { hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase();
  $("#mainVenue").replaceChildren(...C.venueLines.map(t => el("span", t)));

  for (const e of C.events) {                  // one picture screen for each event: #haldi, #wedding
    const id = "#" + e.name.toLowerCase();
    $(id + "Date").textContent = fmt(e.start, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    $(id + "Time").textContent = "at " + fmt(e.start, { hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase();
    $(id + "Venue").textContent = e.venue;
  }

  $("#mapVenue").textContent = C.mapQuery;
  $("#map").href = $("#mapButton").href = C.mapUrl;
  C.poem.forEach(line => $("#poem").append(el("p", line, "reveal")));
  $("#sign").textContent = `${C.groom} & ${C.bride}`;

  function tick() {
    let s = Math.floor((new Date(C.start) - Date.now()) / 1000);
    const box = $("#count");
    if (s <= 0) { box.replaceChildren(el("p", "The celebration has begun")); return; }
    box.replaceChildren(...[["days", 86400], ["hours", 3600], ["mins", 60], ["secs", 1]].map(([label, size]) => {
      const d = el("div"); d.append(el("b", String(Math.floor(s / size)).padStart(2, "0")), el("small", label)); s %= size; return d;
    }));
  }
  tick(); setInterval(tick, 1000);

  $("#down").addEventListener("click", () => $("#invite > section").scrollIntoView({ behavior: "smooth" }));
  // Scroll opening: each item unfolds when it enters the screen, and folds again once it drops below it
  const io = new IntersectionObserver(list => list.forEach(x => {
    if (x.isIntersecting) x.target.classList.add("show");
    else if (x.boundingClientRect.top > 0) x.target.classList.remove("show");
  }), { threshold: 0.2 });
  document.querySelectorAll("main section, main footer").forEach(box =>
    box.querySelectorAll(".reveal").forEach((n, i) => { n.style.setProperty("--d", (i % 5) * 0.15 + "s"); }));

  function reveal() {
    document.body.classList.remove("closed"); $("#invite").inert = false;
    document.querySelectorAll(".reveal").forEach(n => io.observe(n));
    window.Bloom.open(0, () => {              // the wind starts; the text follows
      setTimeout(() => $("#down").classList.add("show"), 3600);
      document.querySelectorAll(".words > *").forEach((n, i) => setTimeout(() => n.classList.add("show"), 900 + i * 320));
    });
  }

  // Music: 30 s file, plays one time from the start. Phones permit sound only after a tap.
  const song = $("#song");
  const play = () => { if (song.paused && !song.ended) song.play().catch(() => {}); };
  play();
  document.addEventListener("visibilitychange", () => { if (document.hidden) song.pause(); else if (song.currentTime > 0) play(); });

  $("#open").addEventListener("click", () => {
    play();
    window.Effects.start();
    window.openCard(reveal);
  }, { once: true });
})();
