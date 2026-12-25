document.documentElement.classList.add("js");
const still = matchMedia("(prefers-reduced-motion: reduce)");

// A repeatable random source, so the sky is the same on every visit.
function seeded(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COLOURS = ["#cfe0ff", "#e4edff", "#fff6e6", "#ffe2b8", "#ffc79a", "#a9c8ff"];
const AGENTS = [
  { name: "Claude Code", r: 0.36, a: 0.5 },
  { name: "Codex", r: 0.5, a: -0.7 },
  { name: "Cursor", r: 0.42, a: 1.95 },
  { name: "Copilot", r: 0.28, a: 4.25 },
  { name: "Antigravity", r: 0.6, a: 1.2 },
];

function sky(canvas) {
  const hero = canvas.dataset.sky === "hero";
  const ctx = canvas.getContext("2d");
  const random = seeded(hero ? 7 : 11);
  const stars = Array.from({ length: 1150 }, () => {
    const bright = random() ** 5;
    return { r: random() ** 0.62, a: random() * Math.PI * 2, w: 0.5 + bright * 1.6, o: 0.16 + bright * 0.75 + random() * 0.16, c: COLOURS[(random() * COLOURS.length) | 0] };
  });
  let w, h, cx, cy, far, small, visible = true, drawn = -1, intro = still.matches ? 1 : 0;

  function size() {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = box.width; h = box.height; small = w < 800;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = hero ? (small ? w * 0.5 : w * 0.69) : w / 2;
    cy = hero ? (small ? h * 0.29 : h * 0.4) : (small ? 168 : 208);
    far = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
    drawn = -1;
  }

  // Text on the sky gets a soft night halo, drawn twice for enough contrast over the trails.
  function label(text, x, y) {
    ctx.shadowColor = "#0c1828"; ctx.shadowBlur = 10 * (canvas.width / w);
    for (let i = 0; i < 3; i++) ctx.fillText(text, x, y);
    ctx.shadowBlur = 0;
  }

  // How long the shutter has been open, in radians.
  function exposure() {
    const box = canvas.getBoundingClientRect();
    if (hero) return 0.03 + intro * 0.92 + Math.min(1, Math.max(0, -box.top / h)) * 1.7;
    const seen = Math.min(1, Math.max(0, (innerHeight - box.top) / Math.min(h, innerHeight)));
    return 0.6 + (still.matches ? 1 : seen ** 1.5) * (Math.PI * 2 - 0.6);
  }

  function draw() {
    const open = exposure();
    if (Math.abs(open - drawn) < 0.002) return;
    drawn = open;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    const count = hero ? (small ? 620 : stars.length) : (small ? 130 : 330);
    for (let i = 0; i < count; i++) {
      const s = stars[i], r = 14 + s.r * far;
      ctx.globalAlpha = s.o;
      ctx.strokeStyle = s.c;
      ctx.lineWidth = s.w;
      ctx.beginPath();
      // The northern sky turns anticlockwise around the pole.
      ctx.arc(cx, cy, r, s.a - open, s.a);
      ctx.stroke();
    }

    if (hero) {
      const unit = small ? w * 0.66 : Math.min(w * 0.42, h * 0.8, (cy - 40) * 2);
      ctx.font = `500 ${small ? 14 : 16}px Geist, "Segoe UI", sans-serif`;
      ctx.textBaseline = "middle";
      for (const g of AGENTS) {
        const r = g.r * unit, head = g.a - open;
        ctx.globalAlpha = 0.9; ctx.strokeStyle = "#eaf0f8"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy, r, head, head + open); ctx.stroke();
        const x = cx + Math.cos(head) * r, y = cy + Math.sin(head) * r;
        ctx.globalAlpha = 1; ctx.fillStyle = "#eaf0f8";
        ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill();
        const wide = ctx.measureText(g.name).width;
        // Trails run clockwise from each head, so the name goes on the clear side.
        const left = Math.sin(head) < 0 || x + 14 + wide > w - 16;
        ctx.textAlign = left ? "right" : "left";
        label(g.name, x + (left ? -14 : 14), y);
      }
    }

    // The pole star: the one thing that does not move.
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 72);
    glow.addColorStop(0, "rgb(255 217 160 / .32)"); glow.addColorStop(1, "rgb(255 217 160 / 0)");
    ctx.globalAlpha = 1; ctx.fillStyle = glow; ctx.fillRect(cx - 72, cy - 72, 144, 144);
    const p = small ? 18 : 24, n = p * 0.2;
    ctx.fillStyle = "#ffd9a0"; ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const q = i % 2 ? n * 1.2 : p, t = (i * Math.PI) / 4;
      ctx.lineTo(cx + Math.sin(t) * q, cy - Math.cos(t) * q);
    }
    ctx.closePath(); ctx.fill();
    if (hero) {
      ctx.textAlign = "center"; ctx.font = `600 ${small ? 15 : 17}px Geist, "Segoe UI", sans-serif`;
      ctx.fillStyle = "#ffd9a0";
      label("Your project", cx, cy + p + 20);
    }

    if (hero) { // The ridge joins the sky to the page below.
      ctx.fillStyle = "#0b1220"; ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w + 8; x += 8) {
        const u = x / 1280;
        ctx.lineTo(x, h - 34 - 20 * Math.sin(u * 5.1 + 1.2) - 11 * Math.sin(u * 13.7) - 4 * Math.sin(u * 37 + 2) - 2 * Math.sin(u * 91));
      }
      ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
    }
  }

  size();
  let queued = false;
  const ask = () => { if (!queued && visible) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; ask(); }).observe(canvas);
  new ResizeObserver(() => { size(); draw(); }).observe(canvas);
  if (!still.matches) addEventListener("scroll", ask, { passive: true });
  document.fonts?.ready.then(() => { drawn = -1; ask(); });
  if (hero && !still.matches) {
    const start = performance.now();
    (function step(now) {
      intro = 1 - (1 - Math.min(1, Math.max(0, now - start) / 2800)) ** 3;
      draw();
      if (intro < 1) requestAnimationFrame(step);
    })(start);
  }
}
document.querySelectorAll(".sky").forEach(sky);

// File reader
const tabs = [...document.querySelectorAll('[role="tab"]')];
function show(tab, focus) {
  for (const t of tabs) {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  }
  if (focus) tab.focus();
}
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => show(tab));
  tab.addEventListener("keydown", (e) => {
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    show(tabs[(to + tabs.length) % tabs.length], true);
  });
});
show(tabs[0]);

// Independence dial
const LEVELS = [
  { turn: 0.14, asks: "Starting each feature, every release, and any choice your brief doesn't settle.", reports: "After each finished step." },
  { turn: 0.42, asks: "Product choices your brief doesn't settle, and releases.", reports: "After each finished feature." },
  { turn: 0.8, asks: "Only the things that always wait for you, and work outside the brief.", reports: "At milestones, with the decisions it took." },
];
const rings = Array.from({ length: 9 }, (_, i) => {
  const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  const r = 56 + i * 16, set = { cx: 200, cy: 200, r, "stroke-width": [2, 1.5, 3, 1.5, 2, 1, 2.5, 1.5, 2][i], stroke: COLOURS[i % COLOURS.length], opacity: [0.9, 0.5, 0.85, 0.4, 0.7, 0.5, 0.8, 0.45, 0.6][i], pathLength: 1, "stroke-dasharray": "1 1" };
  for (const k in set) c.setAttribute(k, set[k]);
  c.style.setProperty("--from", `${(i * 137.5) % 360}deg`);
  document.getElementById("arcs").append(c);
  return c;
});
function level(i) {
  rings.forEach((c, n) => (c.style.strokeDashoffset = 1 - LEVELS[i].turn * (0.86 + (n % 3) * 0.07)));
  document.getElementById("asks").textContent = LEVELS[i].asks;
  document.getElementById("reports").textContent = LEVELS[i].reports;
}
document.querySelectorAll('input[name="level"]').forEach((r) => {
  r.addEventListener("change", () => level(+r.value));
  if (r.checked) level(+r.value);
});

// Copy
const copy = document.getElementById("copy");
copy.addEventListener("click", async () => {
  const code = document.getElementById("cmd");
  try { await navigator.clipboard.writeText(code.textContent); copy.textContent = "Copied"; }
  catch { getSelection().selectAllChildren(code); copy.textContent = "Selected"; }
  document.getElementById("copied").textContent = `Command ${copy.textContent.toLowerCase()}`;
  setTimeout(() => (copy.textContent = "Copy"), 2000);
});
