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

const clamp = (n) => Math.min(1, Math.max(0, n));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

// Draws every star trail in one call on the graphics card. Returns null when that is not available.
function trails(canvas, stars) {
  const gl = canvas.getContext("webgl2", { antialias: false, depth: false });
  if (!gl) return null;
  const STEPS = 96;
  const shader = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, "#version 300 es\nprecision highp float;" + source); gl.compileShader(s); return s; };
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, `
    layout(location=0) in vec4 star;   // distance, angle, width, opacity
    layout(location=1) in vec3 tint;
    uniform vec2 size, pole; uniform float open, far, zoom;
    out vec2 at; flat out vec2 ring; flat out vec4 ink;
    void main() {
      float r = (14. + star.x * far) * zoom, t = float(gl_VertexID / 2) / ${STEPS}.;
      float side = float(gl_VertexID % 2) * 2. - 1., a = star.y - open * t;
      at = vec2(cos(a), sin(a)) * (r + side * (star.z * .5 + 2.));
      ring = vec2(r, star.z * .5); ink = vec4(tint, star.w);
      vec2 p = (pole + at) / size * 2. - 1.;
      gl_Position = vec4(p.x, -p.y, 0, 1);
    }`));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `
    in vec2 at; flat in vec2 ring; flat in vec4 ink; uniform float dpr; out vec4 colour;
    void main() {
      float edge = abs(length(at) - ring.x);
      float cover = clamp((ring.y - edge) * dpr + .5, 0., 1.) * min(1., ring.y * 2. * dpr);
      colour = vec4(ink.rgb, 1) * ink.a * cover;
    }`));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const data = new Float32Array(stars.flatMap((s) => [s.r, s.a, s.w, s.o, ...[1, 3, 5].map((i) => parseInt(s.c.slice(i, i + 2), 16) / 255)]));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  [[4, 0], [3, 16]].forEach(([n, from], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, from); gl.vertexAttribDivisor(i, 1); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const at = Object.fromEntries(["size", "pole", "open", "far", "zoom", "dpr"].map((n) => [n, gl.getUniformLocation(program, n)]));
  return (v) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(at.size, v.w, v.h); gl.uniform2f(at.pole, v.cx, v.cy);
    for (const n of ["open", "far", "zoom", "dpr"]) gl.uniform1f(at[n], v[n]);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (STEPS + 1) * 2, v.count);
  };
}

function sky(canvas) {
  const hero = canvas.dataset.sky === "hero";
  const section = canvas.closest("section");
  const text = section.querySelector(".hero-text"), arrive = section.querySelector(".arrive");
  const ctx = canvas.getContext("2d");
  const random = seeded(hero ? 7 : 11);
  const stars = Array.from({ length: 1150 }, () => {
    const bright = random() ** 5;
    return { r: random() ** 0.62, a: random() * Math.PI * 2, w: 0.5 + bright * 1.6, o: 0.16 + bright * 0.75 + random() * 0.16, c: COLOURS[(random() * COLOURS.length) | 0] };
  });
  const back = canvas.cloneNode();
  canvas.before(back);
  let paint = trails(back, stars);
  back.addEventListener("webglcontextlost", () => { paint = null; back.remove(); drawn = ""; ask(); });
  let w, h, dpr, small, count, names, ridge;
  let visible = true, frame = 0, last = 0, started = 0;
  let intro = still.matches ? 1 : 0, at = -1, drawn = "";

  // Names are painted once, with a soft night halo for contrast over the trails, then moved as pictures.
  function sprite(text, font, colour) {
    const c = document.createElement("canvas"), x = c.getContext("2d");
    x.font = font;
    const wide = Math.ceil(x.measureText(text).width), pad = 16, tall = 24;
    c.width = (wide + pad * 2) * dpr; c.height = (tall + pad * 2) * dpr;
    x.scale(dpr, dpr);
    x.font = font; x.textBaseline = "middle"; x.fillStyle = colour;
    x.shadowColor = "#0c1828"; x.shadowBlur = 10 * dpr;
    for (let i = 0; i < 3; i++) x.fillText(text, pad, pad + tall / 2);
    return { c, wide, w: wide + pad * 2, h: tall + pad * 2 };
  }
  const place = (s, x, y) => ctx.drawImage(s.c, x - s.w / 2, y - s.h / 2, s.w, s.h);

  function size() {
    w = canvas.clientWidth; h = canvas.clientHeight; small = w < 800;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = back.width = Math.round(w * dpr); canvas.height = back.height = Math.round(h * dpr);
    count = hero ? (small ? 620 : stars.length) : (small ? 130 : 330);
    if (hero) {
      const family = 'Geist, "Segoe UI", sans-serif';
      names = AGENTS.map((g) => sprite(g.name, `500 ${small ? 14 : 16}px ${family}`, "#eaf0f8"));
      names.pole = sprite("Your project", `600 ${small ? 15 : 17}px ${family}`, "#ffd9a0");
      ridge = new Path2D(); // joins the sky to the page below
      ridge.moveTo(0, h + 1);
      for (let x = 0; x <= w + 8; x += 8) {
        const u = x / 1280;
        ridge.lineTo(x, h - 34 - 20 * Math.sin(u * 5.1 + 1.2) - 11 * Math.sin(u * 13.7) - 4 * Math.sin(u * 37 + 2) - 2 * Math.sin(u * 91));
      }
      ridge.lineTo(w, h + 1); ridge.closePath();
    }
    drawn = "";
  }

  // Where the page is: 0 when the section starts, 1 when its part of the scroll is over.
  function target() {
    if (still.matches) return hero ? 0 : 1;
    const box = section.getBoundingClientRect();
    if (hero) return clamp(-box.top / Math.max(1, box.height - h));
    return clamp((innerHeight - box.top) / Math.min(h, innerHeight)) ** 1.5;
  }

  function draw() {
    const key = at.toFixed(4) + intro.toFixed(4);
    if (key === drawn) return;
    drawn = key;
    // How long the shutter has been open, in radians. The camera closes in on the pole as it does.
    const open = hero ? 0.03 + intro * 0.92 + at * 2.1 : mix(0.6, Math.PI * 2, at);
    const near = hero ? smooth(at) : 0, zoom = 1 + near * 0.22;
    const cx = hero ? w * mix(small ? 0.5 : 0.69, 0.5, near) : w / 2;
    const cy = hero ? h * mix(small ? 0.29 : 0.4, small ? 0.38 : 0.42, near) : (small ? 168 : 208);
    const far = hero ? Math.hypot(w * 0.69, h * 0.71) : Math.hypot(w / 2, h - cy);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    // The northern sky turns anticlockwise around the pole.
    if (paint) paint({ w, h, dpr, cx, cy, open, far, zoom, count });
    // Without the graphics card: one stroke per star. Joining them into larger paths measured far slower.
    else for (let i = 0; i < count; i++) {
      const s = stars[i], r = (14 + s.r * far) * zoom;
      ctx.globalAlpha = s.o; ctx.strokeStyle = s.c; ctx.lineWidth = s.w;
      ctx.beginPath();
      ctx.arc(cx, cy, r, s.a - open, s.a);
      ctx.stroke();
    }

    if (hero) {
      const unit = (small ? w * 0.66 : Math.min(w * 0.42, h * 0.8, (h * 0.4 - 40) * 2)) * mix(1, small ? 1 : 0.92, near);
      ctx.strokeStyle = ctx.fillStyle = "#eaf0f8"; ctx.lineWidth = 2;
      AGENTS.forEach((g, i) => {
        const r = (small ? 0.34 + (g.r - 0.28) * 0.8 : g.r) * unit, a = g.a - open, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        ctx.globalAlpha = 0.9;
        ctx.beginPath(); ctx.arc(cx, cy, r, a, g.a); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill();
        // The name travels ahead of its star, clear of the trail, so it never jumps sides.
        const n = names[i], ux = Math.sin(a), uy = -Math.cos(a), half = n.wide / 2;
        place(n, Math.min(w - half - 12, Math.max(half + 12, x + ux * (half + 14))), y + uy * 20);
      });
    }

    // The pole star: the one thing that does not turn.
    const reach = 72 * (1 + near * 0.9);
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, reach);
    glow.addColorStop(0, `rgb(255 217 160 / ${0.32 + near * 0.16})`); glow.addColorStop(1, "rgb(255 217 160 / 0)");
    ctx.globalAlpha = 1; ctx.fillStyle = glow; ctx.fillRect(cx - reach, cy - reach, reach * 2, reach * 2);
    const p = (small ? 18 : 24) * (1 + near * 0.35), n = p * 0.24;
    ctx.fillStyle = "#ffd9a0"; ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const q = i % 2 ? n : p, t = (i * Math.PI) / 4;
      ctx.lineTo(cx + Math.sin(t) * q, cy - Math.cos(t) * q);
    }
    ctx.closePath(); ctx.fill();
    if (!hero) return;
    place(names.pole, cx, cy + p + 20);
    ctx.fillStyle = "#0b1220"; ctx.fill(ridge);

    const gone = smooth(clamp((at - 0.08) / 0.34)), here = smooth(clamp((at - 0.58) / 0.3));
    text.style.opacity = 1 - gone;
    text.style.transform = `translateY(${-gone * 48}px)`;
    text.style.pointerEvents = gone > 0.6 ? "none" : "";
    arrive.style.opacity = here;
    arrive.style.transform = `translateY(${(1 - here) * 24}px)`;
  }

  // Wheels and touchpads scroll in steps. The sky glides after them and rests when it has caught up.
  function tick(now) {
    frame = 0;
    if (!visible) { last = 0; return; }
    const passed = last ? Math.min(64, now - last) : 16;
    last = now;
    const to = target();
    at = at < 0 || still.matches ? to : at + (to - at) * (1 - Math.exp(-passed / 110));
    if (Math.abs(to - at) < 0.0004) at = to;
    if (hero && intro < 1) {
      started ||= now;
      intro = 1 - (1 - clamp((now - started) / 2800)) ** 3;
    }
    draw();
    if (at !== to || intro < 1) ask(); else last = 0;
  }
  function ask() { frame ||= requestAnimationFrame(tick); }

  size();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; ask(); }).observe(canvas);
  new ResizeObserver(() => { size(); if (at < 0) at = target(); draw(); ask(); }).observe(canvas);
  addEventListener("scroll", ask, { passive: true });
  document.fonts?.ready.then(() => { size(); ask(); });
  // Keyboard users never land on a link that has faded out.
  text?.addEventListener("focusin", () => { if (target() > 0.2) scrollTo({ top: 0 }); });
  ask();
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
document.querySelectorAll(".command").forEach((row) => {
  const code = row.querySelector("code"), copy = row.querySelector("button");
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(code.textContent); copy.textContent = "Copied"; }
    catch { getSelection().selectAllChildren(code); copy.textContent = "Selected"; }
    document.getElementById("copied").textContent = `Command ${copy.textContent.toLowerCase()}`;
    setTimeout(() => (copy.textContent = "Copy"), 2000);
  });
});

// Over a thermostat the wheel scrolls the page. Dragging and keys still turn the dial.
document.querySelectorAll(".pair iframe").forEach((f) => {
  const pass = () => f.contentWindow.addEventListener("wheel", (e) => e.stopImmediatePropagation(), { capture: true, passive: true });
  f.addEventListener("load", pass);
  if (f.contentDocument?.readyState === "complete") pass();
});
