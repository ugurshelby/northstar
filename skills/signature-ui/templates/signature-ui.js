/* signature-ui: small helpers without dependencies. Port the ones you use to the
   project's own components. Every function returns what it needs for clean-up. */
(function (root) {
  "use strict";

  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Sliding toggle. Markup: .sig-seg > button[data-value][aria-pressed].
     onChange(value, direction): direction is 1 (to the right) or -1. */
  function segmented(el, onChange) {
    const buttons = [...el.querySelectorAll("button")];
    const pill = document.createElement("span");
    pill.className = "sig-seg__pill";
    pill.setAttribute("aria-hidden", "true");
    el.prepend(pill);

    const current = () => buttons.findIndex((b) => b.getAttribute("aria-pressed") === "true");
    const place = () => {
      const b = buttons[current()];
      if (!b) return;
      pill.style.setProperty("--x", b.offsetLeft + "px");
      pill.style.setProperty("--w", b.offsetWidth + "px");
    };
    const click = (event) => {
      const next = buttons.indexOf(event.target.closest("button"));
      const before = current();
      if (next < 0 || next === before) return;
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === next)));
      place();
      onChange?.(buttons[next].dataset.value, next > before ? 1 : -1);
    };

    place();
    requestAnimationFrame(() => requestAnimationFrame(() => el.setAttribute("data-ready", "")));
    const observer = new ResizeObserver(place); // fonts, language and width change the segments
    [el, ...buttons].forEach((node) => observer.observe(node));
    el.addEventListener("click", click);
    return () => {
      observer.disconnect();
      el.removeEventListener("click", click);
      pill.remove();
    };
  }

  /* Column chart. data: [{ label, value }], ticks: labels under the axis,
     format(value): text for the tooltip and screen readers. */
  function chart(el, { data, ticks = [], label, format = String }) {
    const max = Math.max(...data.map((d) => d.value), 0);
    const peak = max > 0 ? data.findIndex((d) => d.value === max) : -1;
    const bars = document.createElement("div");
    bars.className = "sig-chart__bars";
    bars.setAttribute("role", "group");
    bars.setAttribute("aria-label", label);

    const cols = data.map((d, i) => {
      const ratio = max ? d.value / max : 0;
      const col = document.createElement("div");
      col.className = "sig-chart__col";
      col.setAttribute("role", "img");
      col.setAttribute("aria-label", `${d.label}: ${format(d.value)}`);
      col.tabIndex = i === Math.max(peak, 0) ? 0 : -1;
      if (i === peak) col.setAttribute("data-peak", "");
      // Small values stay visible; the tooltip always carries the real number.
      col.style.setProperty("--h", (d.value > 0 ? Math.max(6, ratio * 100) : 4) + "%");
      col.style.setProperty("--o", d.value > 0 ? (i === peak ? 1 : 0.34 + ratio * 0.58) : 0.18);
      col.append(Object.assign(document.createElement("div"), { className: "sig-chart__bar" }));
      bars.append(col);
      return col;
    });

    const tip = document.createElement("div");
    tip.className = "sig-chart__tip";
    tip.setAttribute("aria-hidden", "true"); // the column's own label says the same
    let active = -1;

    const show = (i) => {
      if (i === active) return;
      cols[active]?.removeAttribute("data-active");
      tip.remove();
      active = i;
      if (i < 0) return;
      const title = document.createElement("b");
      title.textContent = data[i].label;
      tip.replaceChildren(title, format(data[i].value));
      tip.dataset.edge = i < 3 ? "start" : i > cols.length - 4 ? "end" : "";
      cols[i].setAttribute("data-active", "");
      cols[i].append(tip);
    };
    const indexOf = (event) => cols.indexOf(event.target.closest(".sig-chart__col"));

    bars.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") show(indexOf(e)); });
    bars.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") show(-1); });
    bars.addEventListener("focusin", (e) => show(indexOf(e)));
    bars.addEventListener("focusout", () => show(-1));
    bars.addEventListener("keydown", (e) => {
      const from = indexOf(e);
      const to = { ArrowRight: from + 1, ArrowLeft: from - 1, Home: 0, End: cols.length - 1 }[e.key];
      if (e.key === "Escape") show(-1);
      if (to === undefined || !cols[to]) return;
      e.preventDefault();
      cols[from].tabIndex = -1;
      cols[to].tabIndex = 0;
      cols[to].focus();
    });

    const axis = document.createElement("div");
    axis.className = "sig-chart__axis";
    axis.setAttribute("aria-hidden", "true");
    axis.append(...ticks.map((t) => Object.assign(document.createElement("span"), { textContent: t })));
    el.classList.add("sig-chart");
    el.replaceChildren(bars, axis);
    return { peak: data[peak] };
  }

  /* Count from the shown number to the next one. Pass the full text formatter. */
  function count(el, to, format = String) {
    const from = Number(el.dataset.now ?? to);
    cancelAnimationFrame(el._sigFrame);
    if (reduced() || from === to) {
      el.dataset.now = to;
      el.textContent = format(to);
      return;
    }
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, Math.max(0, (now - start) / 320));
      const value = Math.round(from + (to - from) * (1 - (1 - p) ** 3));
      el.dataset.now = value;
      el.textContent = format(value);
      if (p < 1) el._sigFrame = requestAnimationFrame(step);
    };
    el._sigFrame = requestAnimationFrame(step);
  }

  /* Replace the list inside a .sig-stage; it enters from the side the toggle moved to. */
  function swap(stage, list, direction = 1) {
    list.style.setProperty("--dir", direction);
    [...list.children].forEach((row, i) => row.style.setProperty("--i", i));
    list.setAttribute("data-enter", "");
    stage.replaceChildren(list);
  }

  /* Endless strip. Markup: .sig-strip > .sig-strip__view > ul.sig-strip__track > li.
     data-speed: pixels per second. data-pause-button="Pause|Play" adds a button. */
  function strip(el) {
    const view = el.querySelector(".sig-strip__view");
    const track = el.querySelector(".sig-strip__track");
    const items = [...track.children];
    if (items.length < 4) { el.hidden = true; return () => {}; }

    const copy = () => items.map((item) => {
      const c = item.cloneNode(true);
      c.setAttribute("data-copy", "");
      c.setAttribute("aria-hidden", "true");
      c.inert = true;
      return c;
    });
    let width = 0;
    const fill = () => {
      if (view.clientWidth === width) return;
      width = view.clientWidth;
      track.querySelectorAll("[data-copy]").forEach((c) => c.remove());
      const one = items.reduce((sum, item) => sum + item.getBoundingClientRect().width, 0);
      if (!one || !width) return;
      const half = Math.ceil(width / one); // one half must cover the view
      for (let i = 1; i < half * 2; i++) track.append(...copy());
      el.style.setProperty("--sig-strip-time", (one * half) / Number(el.dataset.speed || 28) + "s");
      el.setAttribute("data-ready", "");
    };
    fill();
    const resize = new ResizeObserver(fill);
    resize.observe(view);
    const sight = new IntersectionObserver(([entry]) => el.toggleAttribute("data-away", !entry.isIntersecting));
    sight.observe(el);

    if (el.dataset.pauseButton) {
      const [pause, play] = el.dataset.pauseButton.split("|");
      const button = Object.assign(document.createElement("button"), { type: "button", className: "sig-btn sig-btn--quiet sig-strip__pause", textContent: pause });
      button.addEventListener("click", () => {
        button.textContent = el.toggleAttribute("data-paused") ? play : pause;
      });
      el.append(button);
    }
    return () => { resize.disconnect(); sight.disconnect(); };
  }

  /* The same id always gets the same entry of a set, on every page and every visit. */
  function pick(id, set) {
    let hash = 2166136261;
    for (const ch of String(id)) hash = Math.imul(hash ^ ch.codePointAt(0), 16777619);
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
    return set[((hash ^ (hash >>> 13)) >>> 0) % set.length];
  }

  root.SignatureUI = { segmented, chart, count, swap, strip, pick };
})(window);
