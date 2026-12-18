#!/usr/bin/env node
// appshot: capture real UI and compose presentation images (store screenshots,
// README visuals, social and ad creatives) with headless Chrome or Edge.
// Node 22+ (built-in WebSocket), no dependencies.
//
//   node appshot.mjs presets
//   node appshot.mjs capture <url> --out <file.png> [--device iphone|android|tablet|desktop] [--dark] [--full] [--wait ms]
//   node appshot.mjs render <spec.json> [--only <slide-id>] [--locale <code>] [--preset <name>]
//   node appshot.mjs check <file-or-folder>... [--preset <name|WxH>]
//   node appshot.mjs contact <folder> [--out <file.png>]

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import zlib from "node:zlib";
import { pathToFileURL, fileURLToPath } from "node:url";

// Output sizes. `store` marks targets that reject alpha. `checked` is the date the
// figure was confirmed against the platform's own documentation.
const PRESETS = {
  "app-store-iphone-6.9": { w: 1320, h: 2868, alt: [[1290, 2796], [1260, 2736]], store: "apple", checked: "2026-11-05", note: "iPhone, large Dynamic Island display (1290x2796 and 1260x2736 also accepted)" },
  "app-store-iphone-6.3": { w: 1206, h: 2622, alt: [[1179, 2556]], store: "apple", checked: "2026-11-05", note: "iPhone, optional medium Dynamic Island display (1179x2556 also accepted)" },
  "app-store-ipad-13": { w: 2064, h: 2752, alt: [[2048, 2732]], store: "apple", checked: "2026-11-05", note: "iPad 13-inch; required for iPadOS apps (2048x2732 also accepted)" },
  "play-phone": { w: 1080, h: 1920, store: "google", note: "Google Play phone screenshot, 9:16" },
  "play-tablet": { w: 1600, h: 2560, store: "google", note: "Google Play 10-inch tablet, portrait" },
  "play-feature": { w: 1024, h: 500, store: "google", note: "Google Play feature graphic" },
  "readme-hero": { w: 1600, h: 900, note: "GitHub README top image, shown at about 830 px wide" },
  "readme-feature": { w: 1600, h: 1000, note: "GitHub README feature image, 16:10" },
  "readme-banner": { w: 1600, h: 560, note: "GitHub README slim banner" },
  "og-image": { w: 1200, h: 630, note: "Link preview (Open Graph); also GitHub social preview" },
  "x-post": { w: 1600, h: 900, note: "X/Twitter in-feed image, 16:9" },
  "linkedin-post": { w: 1200, h: 1200, note: "LinkedIn feed, square" },
  "instagram-square": { w: 1080, h: 1080, note: "Instagram feed, 1:1" },
  "instagram-portrait": { w: 1080, h: 1350, note: "Instagram feed, 4:5" },
  "story": { w: 1080, h: 1920, note: "Stories, Reels, TikTok, Shorts covers, 9:16; keep text out of the top 250 and bottom 340 px" },
  "ad-square": { w: 1080, h: 1080, note: "Meta and most social ad placements, 1:1" },
  "ad-portrait": { w: 1080, h: 1350, note: "Meta feed ad, 4:5" },
  "ad-landscape": { w: 1200, h: 628, note: "Google Display and LinkedIn single-image ad, 1.91:1" },
  "in-app-phone": { w: 1170, h: 2532, note: "In-app onboarding or what's-new card at 3x of 390x844" },
};

const DEVICES = {
  iphone: { w: 393, h: 852, dpr: 3, mobile: true, ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1" },
  android: { w: 360, h: 800, dpr: 3, mobile: true, ua: "Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36" },
  tablet: { w: 1032, h: 1376, dpr: 2, mobile: true, ua: "Mozilla/5.0 (iPad; CPU OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1" },
  desktop: { w: 1440, h: 900, dpr: 2, mobile: false },
};

// ---------- small helpers ----------

function die(msg) { console.error(`appshot: ${msg}`); process.exit(1); }

function args(argv) {
  const pos = [], opt = Object.create(null);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) opt[key] = true;
      else { opt[key] = next; i++; }
    } else pos.push(a);
  }
  return { pos, opt };
}

function pathComponent(value, label) {
  if (typeof value !== "string" || !/^[A-Za-z0-9._-]+$/.test(value) || value === "." || value.includes("..")) {
    die(`invalid ${label}: ${JSON.stringify(value)}`);
  }
  return value;
}

function relativeOutputPath(root, target) {
  const rel = path.relative(root, target);
  if (!rel || rel === ".." || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)) {
    throw new Error(`output path must stay inside ${root}: ${target}`);
  }
  return rel;
}

function outputPath(parent, ...parts) {
  const rel = relativeOutputPath(parent, path.resolve(parent, ...parts));
  if (path.relative(parent, fs.realpathSync(parent))) {
    throw new Error(`output parent changed: ${parent}`);
  }
  // Check from the resolved parent, including the output root and every descendant.
  let resolved = parent;
  for (const part of rel.split(path.sep)) {
    const entry = path.join(resolved, part);
    const stats = fs.lstatSync(entry, { throwIfNoEntry: false });
    if (stats?.isSymbolicLink()) {
      throw new Error(`symbolic link in output path: ${entry}`);
    }
    resolved = stats ? fs.realpathSync(entry) : entry;
    if (path.relative(entry, resolved)) {
      throw new Error(`output path resolves outside its intended location: ${entry} -> ${resolved}`);
    }
  }
  return resolved;
}

function esc(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// `*word*` in a caption becomes an accent-coloured span; a line break is "\n".
function inline(s) {
  return esc(s).replace(/\*([^*]+)\*/g, '<span class="hl">$1</span>').replace(/\n/g, "<br>");
}

function findBrowser() {
  if (process.env.APPSHOT_CHROME) return process.env.APPSHOT_CHROME;
  const c = [];
  if (process.platform === "win32") {
    for (const base of [process.env["PROGRAMFILES"], process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA]) {
      if (!base) continue;
      c.push(path.join(base, "Google/Chrome/Application/chrome.exe"), path.join(base, "Microsoft/Edge/Application/msedge.exe"), path.join(base, "Chromium/Application/chrome.exe"));
    }
  } else if (process.platform === "darwin") {
    c.push("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Chromium.app/Contents/MacOS/Chromium", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge");
  } else {
    c.push("/opt/pw-browsers/chromium", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/microsoft-edge", "/snap/bin/chromium");
  }
  return c.find((p) => { try { return fs.statSync(p).isFile(); } catch { return false; } }) || null;
}

// Headless browser driven over the DevTools protocol. Device metrics are emulated,
// so phone-width captures are real phone layouts (a plain --window-size cannot go
// below the browser's minimum window width). A throwaway profile keeps the owner's
// sign-ins, extensions and history out of every capture.
class Browser {
  async open() {
    const bin = findBrowser();
    if (!bin) die("no Chrome, Chromium or Edge found; set APPSHOT_CHROME to the browser executable");
    if (typeof WebSocket === "undefined") die("needs Node 22 or newer (built-in WebSocket)");
    this.profile = fs.mkdtempSync(path.join(os.tmpdir(), "appshot-profile-"));
    const flags = [
      "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
      "--disable-extensions", "--disable-sync", "--disable-background-networking", "--mute-audio",
      "--remote-debugging-port=0", `--user-data-dir=${this.profile}`, "about:blank",
    ];
    this.proc = spawn(bin, flags, { stdio: ["ignore", "ignore", "pipe"] });
    process.on("exit", () => { try { this.proc.kill(); } catch {} });
    const wsUrl = await new Promise((resolve, reject) => {
      let buf = "";
      const t = setTimeout(() => reject(new Error("browser did not start within 30 s")), 30000);
      this.proc.stderr.on("data", (d) => {
        buf += d;
        const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
        if (m) { clearTimeout(t); resolve(m[1]); }
      });
      this.proc.on("exit", (c) => reject(new Error(`browser exited (${c}) before it was ready`)));
    });
    this.ws = new WebSocket(wsUrl);
    this.id = 0; this.pending = new Map(); this.listeners = [];
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
      } else if (msg.method) this.listeners.forEach((l) => l(msg));
    };
    await new Promise((r, j) => { this.ws.onopen = r; this.ws.onerror = () => j(new Error("could not connect to the browser")); });
    return this;
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params, sessionId }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }
  waitFor(method, sessionId, ms) {
    return new Promise((resolve) => {
      const t = setTimeout(() => { done(); resolve(false); }, ms);
      const l = (m) => { if (m.method === method && m.sessionId === sessionId) { clearTimeout(t); done(); resolve(true); } };
      const done = () => { this.listeners = this.listeners.filter((x) => x !== l); };
      this.listeners.push(l);
    });
  }
  async shoot({ url, out, resolveOutput, w, h, dpr = 1, mobile = false, ua, dark, transparent, wait = 800, fullPage = false }) {
    const { targetId } = await this.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await this.send("Target.attachToTarget", { targetId, flatten: true });
    const S = (m, p) => this.send(m, p, sessionId);
    try {
      await S("Page.enable");
      await S("Emulation.setDeviceMetricsOverride", { width: Math.round(w), height: Math.round(h), deviceScaleFactor: dpr, mobile });
      if (mobile) await S("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
      if (ua) await S("Emulation.setUserAgentOverride", { userAgent: ua });
      await S("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }, { name: "prefers-reduced-motion", value: "reduce" }] });
      if (transparent) await S("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
      const loaded = this.waitFor("Page.loadEventFired", sessionId, 60000);
      const nav = await S("Page.navigate", { url });
      if (nav.errorText) throw new Error(`could not open ${url}: ${nav.errorText}`);
      await loaded;
      // Fonts and images first, then a short settle for late layout and animations.
      await S("Runtime.evaluate", { expression: "Promise.all([document.fonts ? document.fonts.ready : 0, ...[...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))]).then(() => 1)", awaitPromise: true });
      await new Promise((r) => setTimeout(r, wait));
      const params = { format: /\.jpe?g$/i.test(out) ? "jpeg" : "png", fromSurface: true };
      if (params.format === "jpeg") params.quality = 92;
      if (fullPage) {
        const { cssContentSize } = await S("Page.getLayoutMetrics");
        params.captureBeyondViewport = true;
        params.clip = { x: 0, y: 0, width: Math.round(w), height: Math.ceil(cssContentSize.height), scale: 1 };
      }
      const { data } = await S("Page.captureScreenshot", params);
      const target = resolveOutput ? resolveOutput(out) : path.resolve(out);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(resolveOutput ? resolveOutput(out) : target, Buffer.from(data, "base64"));
      return out;
    } finally {
      await this.send("Target.closeTarget", { targetId }).catch(() => {});
    }
  }
  async close() {
    try { await this.send("Browser.close"); } catch {}
    try { this.ws.close(); } catch {}
    await new Promise((r) => { if (this.proc.exitCode !== null) return r(); this.proc.on("exit", r); setTimeout(r, 5000); });
    for (let i = 0; i < 5; i++) {
      try { fs.rmSync(this.profile, { recursive: true, force: true }); break; } catch { await new Promise((r) => setTimeout(r, 400)); }
    }
  }
}

// ---------- image inspection (PNG and JPEG headers only) ----------

function inspect(file) {
  const b = fs.readFileSync(file);
  const info = { file, bytes: b.length };
  if (b.readUInt32BE(0) === 0x89504e47) {
    info.type = "png";
    info.w = b.readUInt32BE(16); info.h = b.readUInt32BE(20);
    const ct = b[25];
    info.alpha = ct === 4 || ct === 6;
    // A tRNS chunk adds transparency to palette and RGB images.
    for (let p = 8; p + 8 <= b.length;) {
      const len = b.readUInt32BE(p), type = b.toString("ascii", p + 4, p + 8);
      if (type === "tRNS") info.alpha = true;
      if (type === "IDAT" || type === "IEND") break;
      p += 12 + len;
    }
  } else if (b[0] === 0xff && b[1] === 0xd8) {
    info.type = "jpeg"; info.alpha = false;
    for (let p = 2; p < b.length;) {
      if (b[p] !== 0xff) { p++; continue; }
      const m = b[p + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) { info.h = b.readUInt16BE(p + 5); info.w = b.readUInt16BE(p + 7); break; }
      p += 2 + b.readUInt16BE(p + 2);
    }
  } else info.type = "unknown";
  return info;
}

// Colour of the screenshot's top edge, so the status bar added above a web
// capture blends into the page. PNG only; anything else falls back to white.
function topColor(file) {
  try {
    const b = fs.readFileSync(file);
    if (b.readUInt32BE(0) !== 0x89504e47) return null;
    const w = b.readUInt32BE(16), depth = b[24], ct = b[25];
    if (depth !== 8 || ![2, 6].includes(ct) || b[28]) return null;
    const ch = ct === 6 ? 4 : 3, idat = [];
    for (let p = 8; p + 8 <= b.length;) {
      const len = b.readUInt32BE(p), type = b.toString("ascii", p + 4, p + 8);
      if (type === "IDAT") idat.push(b.subarray(p + 8, p + 8 + len));
      if (type === "IEND") break;
      p += 12 + len;
    }
    const raw = zlib.inflateSync(Buffer.concat(idat), { finishFlush: zlib.constants.Z_SYNC_FLUSH });
    const f = raw[0], row = raw.subarray(1, 1 + w * ch), px = Buffer.alloc(w * ch);
    // First row: the row above counts as zero, so each filter reduces to a left-only form.
    for (let i = 0; i < px.length; i++) {
      const left = i >= ch ? px[i - ch] : 0;
      px[i] = (row[i] + (f === 1 || f === 4 ? left : f === 3 ? left >> 1 : 0)) & 255;
    }
    const x = Math.min(w - 1, Math.round(w * 0.5)) * ch;
    return `rgb(${px[x]},${px[x + 1]},${px[x + 2]})`;
  } catch { return null; }
}

function isDark(rgb) {
  const m = /rgb\((\d+),(\d+),(\d+)\)/.exec(rgb || "");
  if (!m) return false;
  return 0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3] < 140;
}

function listImages(target) {
  const st = fs.statSync(target);
  if (st.isFile()) return [target];
  const out = [];
  for (const e of fs.readdirSync(target, { withFileTypes: true })) {
    const p = path.join(target, e.name);
    if (e.isDirectory()) out.push(...listImages(p));
    else if (/\.(png|jpe?g)$/i.test(e.name) && e.name !== "contact.png") out.push(p);
  }
  return out.sort();
}

// ---------- composition ----------

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:100vw;height:100vh;overflow:hidden}
body{font-family:var(--font);color:var(--text);-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
.canvas{position:relative;width:100vw;height:100vh;background:var(--bg);overflow:hidden;display:flex}
.hl{color:var(--accent)}
.eyebrow{font:600 calc(var(--u)*2.6)/1.2 var(--font);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:calc(var(--u)*1.6)}
h1{font-family:var(--head);font-weight:var(--headWeight);font-size:calc(var(--u)*var(--hsize));line-height:1.06;letter-spacing:-.02em;text-wrap:balance}
p.sub{font-size:calc(var(--u)*3.1);line-height:1.35;color:var(--muted);margin-top:calc(var(--u)*2);text-wrap:pretty;max-width:34em}
.badge{display:inline-block;margin-top:calc(var(--u)*3);padding:calc(var(--u)*1.2) calc(var(--u)*2.4);border-radius:999px;background:var(--accent);color:var(--accentText);font-weight:700;font-size:calc(var(--u)*2.6)}
.device{container-type:inline-size;position:relative;width:100%;filter:drop-shadow(0 calc(var(--u)*2.4) calc(var(--u)*4) rgba(0,0,0,.28))}
.frame{position:relative}
.device img.shot{display:block;width:100%;height:auto}
.phone{background:var(--bezel);padding:3.2cqw;border-radius:15cqw}
.phone .screen{border-radius:12cqw;overflow:hidden}
.status{height:12.5cqw;display:flex;align-items:flex-end;justify-content:space-between;padding:0 8.5cqw 2.2cqw 10cqw;font:600 4.1cqw/1 system-ui,-apple-system,sans-serif}
.status .icons{display:flex;align-items:flex-end;gap:.7cqw}
.status b{display:block;width:1.05cqw;background:currentColor;border-radius:.3cqw}
.status b:nth-child(1){height:1.3cqw}.status b:nth-child(2){height:1.9cqw}.status b:nth-child(3){height:2.5cqw}.status b:nth-child(4){height:3.1cqw;margin-right:1.4cqw}
.status em{display:block;width:6.2cqw;height:2.9cqw;border:.4cqw solid currentColor;border-radius:1cqw;position:relative;opacity:.95}
.status em::after{content:"";position:absolute;inset:.35cqw;right:1.2cqw;background:currentColor;border-radius:.4cqw}
.android .status{padding-left:7cqw}
.phone .island{position:absolute;top:5.6cqw;left:50%;transform:translateX(-50%);width:27cqw;height:7.6cqw;border-radius:99px;background:#000}
.phone.android .island{width:6.4cqw;height:6.4cqw}
.tablet{background:var(--bezel);padding:2.4cqw;border-radius:5.5cqw}
.tablet img.shot{border-radius:3.4cqw}
.browser{background:var(--chrome);border-radius:1.6cqw;overflow:hidden}
.browser .bar{height:4.6cqw;display:flex;align-items:center;gap:.9cqw;padding:0 1.8cqw;background:var(--chrome)}
.browser .bar i{width:1.25cqw;height:1.25cqw;border-radius:50%;background:var(--dots);display:block}
.browser .bar .url{margin-left:1.6cqw;flex:1;max-width:46cqw;height:2.7cqw;border-radius:1.4cqw;background:var(--urlbg);color:var(--muted);font-size:1.4cqw;display:flex;align-items:center;padding:0 1.4cqw;white-space:nowrap;overflow:hidden}
.bare img.shot{border-radius:2.2cqw}
.zoomcard{position:absolute;border-radius:calc(var(--u)*2.4);overflow:hidden;box-shadow:0 calc(var(--u)*1.6) calc(var(--u)*4) rgba(0,0,0,.35);outline:calc(var(--u)*.5) solid var(--accent);background-repeat:no-repeat}
.stack{display:flex;flex-direction:column}
`;

// Web captures have no status bar, so the island would sit on the page header.
// A status bar strip in the screen's own top colour goes above them; native
// captures that already include one set "statusBar": false.
function statusBarHTML(color) {
  const fg = isDark(color) ? "#fff" : "#000";
  return `<div class="status" style="background:${color};color:${fg}"><span>9:41</span><span class="icons"><b></b><b></b><b></b><b></b><em></em></span></div>`;
}

function deviceHTML(kind, img, url, opts = {}) {
  const src = esc(img);
  const bar = opts.statusBar === false ? "" : statusBarHTML(opts.top || "rgb(255,255,255)");
  switch (kind) {
    case "iphone": return `<div class="device" dir="ltr"><div class="frame phone"><div class="screen">${bar}<img class="shot" src="${src}"></div><div class="island"></div></div></div>`;
    case "android": return `<div class="device" dir="ltr"><div class="frame phone android"><div class="screen">${bar}<img class="shot" src="${src}"></div><div class="island"></div></div></div>`;
    case "tablet": return `<div class="device" dir="ltr"><div class="frame tablet"><img class="shot" src="${src}"></div></div>`;
    case "browser": return `<div class="device" dir="ltr"><div class="frame browser"><div class="bar"><i></i><i></i><i></i>${url ? `<div class="url">${esc(url)}</div>` : ""}</div><img class="shot" src="${src}"></div></div>`;
    default: return `<div class="device" dir="ltr"><div class="frame bare"><img class="shot" src="${src}"></div></div>`;
  }
}

function textHTML(s, align = "left") {
  return `<div class="stack" style="text-align:${align};align-items:${align === "center" ? "center" : "flex-start"}">
    ${s.eyebrow ? `<div class="eyebrow">${inline(s.eyebrow)}</div>` : ""}
    ${s.headline ? `<h1>${inline(s.headline)}</h1>` : ""}
    ${s.sub ? `<p class="sub">${inline(s.sub)}</p>` : ""}
    ${s.badge ? `<div class="badge">${inline(s.badge)}</div>` : ""}
  </div>`;
}

// Layouts. All sizes derive from --u (1% of the shorter canvas side), so one spec
// reads the same at every output size.
function layoutHTML(s, P, ctx) {
  const landscape = P.w > P.h * 1.15;
  let layout = s.layout || "hero";
  if (landscape && (layout === "hero")) layout = "split";
  const dev = s.device || ctx.device || "iphone";
  const img = s.image;
  const pad = "calc(var(--u)*7)";
  const isPhone = dev === "iphone" || dev === "android";

  if (layout === "text") {
    return `<div class="canvas" style="align-items:center;justify-content:center;padding:${pad}">${textHTML(s, "center")}</div>`;
  }
  if (layout === "hero") {
    // Text first, the device right under it; the canvas crops whatever runs off the edge.
    const width = s.deviceWidth || (isPhone ? 78 : dev === "tablet" ? 86 : 90);
    const bottom = s.textPosition === "bottom";
    const device = `<div style="flex:none;width:${width}vw;margin:0 auto">${deviceHTML(dev, img, s.url, { statusBar: s.statusBar ?? ctx.statusBar, top: ctx.top(img) })}</div>`;
    const text = `<div style="flex:none;padding:${bottom ? "calc(var(--u)*5)" : pad} ${pad} ${bottom ? pad : "calc(var(--u)*5)"}">${textHTML(s, s.align || "center")}</div>`;
    return `<div class="canvas" style="flex-direction:column;justify-content:${bottom ? "flex-end" : "flex-start"}">${bottom ? device + text : text + device}</div>`;
  }
  if (layout === "split") {
    const right = s.deviceSide !== "left";
    const devW = s.deviceWidth || (isPhone ? (landscape ? 22 : 40) : (landscape ? 54 : 56));
    const text = `<div style="flex:1;padding:${pad};display:flex;align-items:center">${textHTML(s, "left")}</div>`;
    const device = `<div style="width:${devW}vw;display:flex;align-items:center;justify-content:center;padding-${right ? "right" : "left"}:calc(var(--u)*6)">${deviceHTML(dev, img, s.url, { statusBar: s.statusBar ?? ctx.statusBar, top: ctx.top(img) })}</div>`;
    return `<div class="canvas" style="align-items:center">${right ? text + device : device + text}</div>`;
  }
  if (layout === "duo") {
    const imgs = s.images || [img, img];
    const w = s.deviceWidth || (landscape ? 22 : 50);
    const pair = `<div style="position:relative;flex:1;display:flex;align-items:${landscape ? "center" : "flex-end"};justify-content:center;gap:0">
      <div style="width:${w}vw;transform:rotate(-6deg) translateX(8%);z-index:1">${deviceHTML(dev, imgs[0], s.url, { statusBar: s.statusBar ?? ctx.statusBar, top: ctx.top(imgs[0]) })}</div>
      <div style="width:${w}vw;transform:rotate(5deg) translate(-8%,6%);z-index:2">${deviceHTML(dev, imgs[1], s.url, { statusBar: s.statusBar ?? ctx.statusBar, top: ctx.top(imgs[1]) })}</div></div>`;
    if (landscape) return `<div class="canvas" style="align-items:center"><div style="flex:1;padding:${pad}">${textHTML(s, "left")}</div>${pair}</div>`;
    return `<div class="canvas" style="flex-direction:column"><div style="padding:${pad} ${pad} calc(var(--u)*5);position:relative;z-index:3">${textHTML(s, "center")}</div><div style="flex:1;display:flex;margin-bottom:-10vh">${pair}</div></div>`;
  }
  if (layout === "zoom") {
    // zoom: [x, y, w, h] as fractions of the screenshot; the card magnifies that region.
    const [zx, zy, zw, zh] = s.zoom || [0, 0.3, 1, 0.2];
    const devW = s.deviceWidth || (landscape ? 24 : 58);
    const cardW = landscape ? 36 : 78; // vw
    const scale = 1 / zw;
    const card = `<div class="zoomcard" style="width:${cardW}vw;aspect-ratio:${(zw * ctx.imgRatio(img)) / zh};right:${landscape ? 8 : 11}vw;${landscape ? "top:50%;transform:translateY(-50%)" : "top:50vh"};background-image:url('${esc(img)}');background-size:${scale * 100}% auto;background-position:${zw >= 1 ? 0 : (zx / (1 - zw)) * 100}% ${zh >= 1 ? 0 : (zy / (1 - zh)) * 100}%"></div>`;
    if (landscape) return `<div class="canvas" style="align-items:center"><div style="flex:1;padding:${pad}">${textHTML(s, "left")}</div><div style="width:${devW}vw;margin-right:30vw;opacity:.55">${deviceHTML(dev, img, s.url, { statusBar: s.statusBar ?? ctx.statusBar, top: ctx.top(img) })}</div>${card}</div>`;
    return `<div class="canvas" style="flex-direction:column"><div style="padding:${pad} ${pad} calc(var(--u)*4)">${textHTML(s, "center")}</div><div style="flex:1;display:flex;justify-content:flex-start;padding-left:6vw"><div style="width:${devW}vw;opacity:.55">${deviceHTML(dev, img, s.url, { statusBar: s.statusBar ?? ctx.statusBar, top: ctx.top(img) })}</div></div>${card}</div>`;
  }
  if (layout === "plain") {
    // Fit the framed image inside the space left after the text, whichever side runs out first.
    const hasText = s.headline || s.eyebrow || s.sub;
    const cw = P.w / ctx.dpr, ch = P.h / ctx.dpr;
    const availH = ch * (hasText ? (landscape ? 0.6 : 0.66) : 0.84);
    const extra = dev === "browser" ? 0.046 : dev === "iphone" || dev === "android" ? 0.12 : 0.05;
    const fitW = availH / (1 / ctx.imgRatio(img) + extra);
    const width = s.deviceWidth || Math.min(landscape ? 82 : 86, (fitW / cw) * 100);
    return `<div class="canvas" style="flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u)*4);padding:${pad}">${hasText ? textHTML(s, "center") : ""}<div style="width:${width}%">${deviceHTML(dev === "iphone" && !s.device ? "bare" : dev, img, s.url, { statusBar: s.statusBar ?? ctx.statusBar, top: ctx.top(img) })}</div></div>`;
  }
  die(`unknown layout "${layout}" in slide "${s.id}"`);
}

function pageHTML(s, P, theme, ctx, lang, dir, specBase) {
  const t = { ...theme, ...(s.theme || {}) };
  const short = Math.min(P.w, P.h);
  const vars = {
    "--bg": t.background || "#0f172a",
    "--text": t.text || "#ffffff",
    "--muted": t.muted || "rgba(255,255,255,.74)",
    "--accent": t.accent || "#38bdf8",
    "--accentText": t.accentText || "#06202e",
    "--font": t.font || "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    "--head": t.headlineFont || t.font || "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    "--headWeight": t.headlineWeight || 800,
    "--hsize": s.headlineSize || t.headlineSize || (P.w > P.h * 1.15 ? 7.2 : 8.6),
    "--bezel": t.bezel || "#0b0b0f",
    "--chrome": t.chrome || "#1e2230",
    "--dots": t.dots || "rgba(255,255,255,.28)",
    "--urlbg": t.urlBackground || "rgba(255,255,255,.08)",
    "--u": `${(short / ctx.dpr) / 100}px`,
  };
  const varCss = Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(";");
  const fontLink = t.fontUrl ? `<link rel="stylesheet" href="${esc(t.fontUrl)}">` : "";
  return `<!doctype html><html lang="${esc(lang || "en")}" dir="${dir || "ltr"}"><head><meta charset="utf-8"><base href="${esc(specBase)}">${fontLink}<style>:root{${varCss}}${BASE_CSS}${t.css || ""}</style></head><body>${layoutHTML(s, P, ctx)}</body></html>`;
}

function fileFromUrl(src) { return fileURLToPath(src); }

function resolveImage(spec, specDir, img, locale) {
  if (!img) return img;
  const rel = img.replace(/\{locale\}/g, locale || "");
  if (/^(https?:|data:)/.test(rel)) return rel;
  const abs = path.resolve(specDir, rel);
  if (!fs.existsSync(abs)) die(`image not found: ${abs}`);
  return pathToFileURL(abs).href;
}

async function render(specPath, opt) {
  const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
  const specDir = path.dirname(path.resolve(specPath));
  const specBase = new URL(".", pathToFileURL(path.resolve(specPath))).href;
  const outputParent = fs.realpathSync(specDir);
  const outRoot = outputPath(outputParent, relativeOutputPath(specDir, path.resolve(specDir, spec.out || "appshots")));
  const resolveOutput = (...parts) => outputPath(outputParent, outRoot,
    relativeOutputPath(outRoot, path.resolve(outRoot, ...parts)));
  const presets = (opt.preset ? [opt.preset] : spec.presets || ["app-store-iphone-6.9"]).map((entry) => {
    if (entry && typeof entry === "object") {
      return { ...entry, name: pathComponent(entry.name ?? `${entry.w}x${entry.h}`, "preset name") };
    }
    const name = pathComponent(entry, "preset name");
    if (!Object.hasOwn(PRESETS, name)) die(`unknown preset "${name}"; run "presets" for the list`);
    const p = PRESETS[name];
    return { name, ...p };
  });
  const localeSpecs = spec.locales || {};
  const locales = (opt.locale ? [opt.locale] : Object.keys(spec.locales || { [spec.lang || "default"]: {} }))
    .map((locale) => pathComponent(locale, "locale"));
  const slides = spec.slides || [];
  for (const slide of slides) {
    if (slide.id !== undefined) pathComponent(slide.id, "slide id");
  }
  if (opt.only !== undefined) pathComponent(opt.only, "slide id");
  if (!slides.some((s) => !opt.only || s.id === opt.only)) die("no slides to render");
  const localized = locales.map((locale) => {
    const loc = Object.hasOwn(localeSpecs, locale) ? localeSpecs[locale] || {} : {};
    const localizedSlides = slides.map((base, index) => {
      const override = loc.slides && Object.hasOwn(loc.slides, base.id) ? loc.slides[base.id] : {};
      const slide = { ...base, ...override };
      const id = pathComponent(slide.id === undefined ? "slide" : slide.id, "slide id");
      return { base, slide, index, file: `${String(index + 1).padStart(2, "0")}-${id}.png` };
    });
    return { locale, loc, localizedSlides };
  });
  const work = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "appshot-html-")));
  const ratios = new Map();
  const written = [];
  const browser = await new Browser().open();
  try {

  for (const { locale, loc, localizedSlides } of localized) {
    const rtl = loc.dir === "rtl" || /^(ar|he|fa|ur)\b/.test(locale);
    for (const P of presets) {
      const dpr = P.w % 2 === 0 && P.h % 2 === 0 && P.w >= 1000 ? 2 : 1;
      const dir = locales.length > 1 || locale !== "default" ? path.join(outRoot, locale, P.name) : path.join(outRoot, P.name);
      const intended = localizedSlides.map(({ file }) => resolveOutput(dir, file));
      const contactFile = resolveOutput(dir, "contact.png");
      for (const { base, slide, index } of localizedSlides) {
        if (opt.only && base.id !== opt.only) continue;
        const out = intended[index];
        const s = { ...slide };
        // A second locale that still carries base text is usually a missed translation.
        if (P === presets[0] && locales.length > 1 && locale !== locales[0]) {
          const same = ["eyebrow", "headline", "sub", "badge"].filter((k) => base[k] && s[k] === base[k] && !(spec.locales[locales[0]]?.slides?.[base.id]?.[k]));
          if (same.length) console.log(`warn ${locale}/${base.id}: ${same.join(", ")} not translated`);
        }
        s.image = resolveImage(spec, specDir, s.image, locale);
        if (s.images) s.images = s.images.map((im) => resolveImage(spec, specDir, im, locale));
        const ctx = {
          dpr, device: spec.device, statusBar: spec.statusBar,
          top: (src) => { try { return topColor(fileFromUrl(src)) || "rgb(255,255,255)"; } catch { return "rgb(255,255,255)"; } },
          imgRatio: (src) => {
            if (!ratios.has(src)) {
              try { const m = inspect(fileFromUrl(src)); ratios.set(src, m.w / m.h); } catch { ratios.set(src, 9 / 19.5); }
            }
            return ratios.get(src);
          },
        };
        const html = pageHTML(s, P, { ...(spec.theme || {}), ...(loc.theme || {}) }, ctx, locale === "default" ? spec.lang : locale, rtl ? "rtl" : "ltr", specBase);
        const htmlFile = outputPath(work, `${locale}-${P.name}-${index}.html`);
        fs.writeFileSync(htmlFile, html);
        await browser.shoot({ url: pathToFileURL(htmlFile).href, out, resolveOutput, w: P.w / dpr, h: P.h / dpr, dpr, transparent: !!(spec.transparent && !P.store), wait: spec.wait ?? 300 });
        const m = inspect(out);
        const ok = m.w === P.w && m.h === P.h;
        console.log(`${ok ? "ok  " : "SIZE"} ${path.relative(process.cwd(), out)}  ${m.w}x${m.h}`);
        if (!ok) console.log(`     expected ${P.w}x${P.h}`);
        written.push(out);
      }
      const existing = intended.filter((file) => fs.existsSync(file));
      await contact(dir, contactFile, { files: existing, shared: browser, resolveOutput });
    }
  }
  } finally { await browser.close(); }
  if (!opt["keep-html"]) fs.rmSync(work, { recursive: true, force: true });
  else console.log(`html kept in ${work}`);
  console.log(`\n${written.length} image(s). Open each contact.png and look before calling the set done.`);
}

// A strip of the set at roughly phone-browsing size, for the thumbnail review.
async function contact(folder, out, { files = listImages(folder).filter((f) => path.basename(f) !== "contact.png"), shared, resolveOutput } = {}) {
  if (!files.length) die(`no images in ${folder}`);
  const metas = files.map(inspect);
  const thumbH = 360, gap = 24, padX = 32;
  const widths = metas.map((m) => Math.round((m.w / m.h) * thumbH));
  const perRow = Math.max(1, Math.min(files.length, Math.floor(2400 / (Math.max(...widths) + gap))));
  const rows = Math.ceil(files.length / perRow);
  const W = Math.min(2400, perRow * (Math.max(...widths) + gap) + padX * 2);
  const H = rows * (thumbH + 56) + 48;
  const items = files.map((f, i) => `<figure><img src="${pathToFileURL(path.resolve(f)).href}" style="height:${thumbH}px;width:${widths[i]}px"><figcaption>${esc(path.basename(f))} · ${metas[i].w}x${metas[i].h}${metas[i].alpha ? " · alpha" : ""}</figcaption></figure>`).join("");
  const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#e9e9ee;font:13px system-ui;padding:24px ${padX}px;display:flex;flex-wrap:wrap;gap:${gap}px;align-content:flex-start}figure{margin:0}img{display:block;border-radius:6px;box-shadow:0 2px 8px rgba(0,0,0,.18);object-fit:cover}figcaption{color:#444;margin-top:6px;max-width:${Math.max(...widths)}px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}</style>${items}`;
  const work = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "appshot-contact-")));
  const tmp = outputPath(work, "contact.html");
  fs.writeFileSync(tmp, html);
  const browser = shared || await new Browser().open();
  try { await browser.shoot({ url: pathToFileURL(tmp).href, out, resolveOutput, w: W, h: H, dpr: 1, wait: 200 }); }
  finally { if (!shared) await browser.close(); }
  fs.rmSync(path.dirname(tmp), { recursive: true, force: true });
  if (!shared) console.log(`contact sheet: ${out}`);
  return out;
}

function check(targets, opt) {
  let requested;
  if (opt.preset !== undefined) {
    const name = pathComponent(opt.preset, "preset name");
    if (Object.hasOwn(PRESETS, name)) requested = PRESETS[name];
    else {
      const size = /^([1-9]\d*)x([1-9]\d*)$/i.exec(name);
      if (!size) die(`unknown preset "${name}"; run "presets" for the list or use WxH`);
      const w = Number(size[1]), h = Number(size[2]);
      if (!Number.isSafeInteger(w) || !Number.isSafeInteger(h)) die(`invalid dimensions "${name}"`);
      requested = { w, h };
    }
  }
  const files = targets.flatMap(listImages);
  if (!files.length) die("no PNG or JPEG files found");
  let problems = 0;
  for (const f of files) {
    const m = inspect(f);
    const notes = [];
    const presetName = opt.preset || Object.keys(PRESETS).find((k) => f.split(/[\\/]/).includes(k));
    const P = requested || PRESETS[presetName];
    const fits = P && [[P.w, P.h], ...(P.alt || [])].some(([w, h]) => m.w === w && m.h === h);
    if (P && !fits) notes.push(`size ${m.w}x${m.h}, ${presetName} needs ${P.w}x${P.h}`);
    if (P?.store === "apple" && m.alpha) notes.push("has an alpha channel; App Store Connect rejects it, re-render with an opaque background");
    if (P?.store === "google" && m.type === "png" && m.alpha) notes.push("has alpha or transparency; Google Play requires an opaque PNG");
    if (P?.store === "apple" && !["png", "jpeg"].includes(m.type)) notes.push("App Store accepts PNG or JPEG only");
    const mb = m.bytes / 1048576;
    if (P?.store === "google" && mb > 8) notes.push(`${mb.toFixed(1)} MB; Google Play allows 8 MB`);
    if (/readme/.test(presetName || f) && mb > 1.5) notes.push(`${mb.toFixed(1)} MB; keep README images under about 1.5 MB`);
    if (notes.length) problems++;
    console.log(`${notes.length ? "FIX " : "ok  "} ${f}  ${m.w}x${m.h} ${m.type}${m.alpha ? " alpha" : ""} ${mb.toFixed(2)} MB${notes.length ? "\n     " + notes.join("\n     ") : ""}`);
  }
  if (problems) { console.log(`\n${problems} file(s) need attention.`); process.exitCode = 2; }
}

// ---------- entry ----------

const [cmd, ...rest] = process.argv.slice(2);
const { pos, opt } = args(rest);

switch (cmd) {
  case "presets":
    for (const [k, p] of Object.entries(PRESETS)) console.log(`${k.padEnd(22)} ${String(p.w).padStart(4)}x${String(p.h).padEnd(5)} ${p.note}${p.checked ? ` (checked ${p.checked})` : ""}`);
    console.log("\nCapture devices: " + Object.entries(DEVICES).map(([k, d]) => `${k} ${d.w * d.dpr}x${d.h * d.dpr}`).join(", "));
    break;
  case "capture": {
    if (!pos[0] || !opt.out) die("usage: capture <url> --out <file.png> [--device iphone|android|tablet|desktop] [--dark] [--wait ms] [--full] [--width w --height h --dpr n]");
    const d = { ...(DEVICES[opt.device || "iphone"] || die(`unknown device ${opt.device}`)) };
    if (opt.width) d.w = +opt.width;
    if (opt.height) d.h = +opt.height;
    if (opt.dpr) d.dpr = +opt.dpr;
    const url = /^[a-z]+:/i.test(pos[0]) ? pos[0] : pathToFileURL(path.resolve(pos[0])).href;
    const browser = await new Browser().open();
    try { await browser.shoot({ url, out: opt.out, w: d.w, h: d.h, dpr: d.dpr, mobile: d.mobile, ua: d.ua, dark: !!opt.dark, wait: +(opt.wait || 1500), fullPage: !!opt.full }); }
    finally { await browser.close(); }
    const m = inspect(opt.out);
    console.log(`captured ${opt.out} ${m.w}x${m.h}`);
    break;
  }
  case "render":
    if (!pos[0]) die("usage: render <spec.json> [--only <slide-id>] [--locale <code>] [--preset <name>] [--keep-html]");
    await render(pos[0], opt);
    break;
  case "check":
    if (!pos.length) die("usage: check <file-or-folder>... [--preset <name|WxH>]");
    check(pos, opt);
    break;
  case "contact":
    if (!pos[0]) die("usage: contact <folder> [--out <file.png>]");
    await contact(pos[0], opt.out || path.join(pos[0], "contact.png"));
    break;
  case "help":
  case "--help":
  default:
    console.log("appshot: presets | capture | render | check | contact (see the header of this file)");
    if (cmd && cmd !== "help" && cmd !== "--help") process.exitCode = 1;
}
