# Scroll and motion stack: Lenis, GSAP, ready-made effect components

> What keeps a landing page from looking like a template is usually not one animation but how the scroll itself feels. This doc covers how to set up the three parts together, and where **not** to. Motion quality rules (duration, easing, origin, reduced motion) stay in the project design skill and the motion skills; this file is only about the stack.

---

## 1. Where to use it, and where not

- **Use:** landing pages, portfolios, product tours, campaign pages, when scrolltelling, pin and scrub or horizontal pans are really part of the content.
- **Do not use:** dashboards, admin panels, form flows, settings, long reading pages. Native scroll and short CSS transitions are enough there. People want to get work done, and smoothed scroll feels like lag.
- An app with both: start Lenis and ScrollTrigger only in the layout of the marketing routes; never carry them into the app.
- Simple "fade in when visible" effects do not need GSAP: CSS, IntersectionObserver or the `whileInView`-style API of the motion library in use is enough. Keep GSAP for pinning and scrubbing.

## 2. Smooth scroll: Lenis

- Package: `lenis`. Add it only when the page has pin, scrub or scrolltelling; otherwise native scroll is better.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, do not start Lenis at all.
- **Sync with ScrollTrigger** (one clock, not two separate `requestAnimationFrame` loops):

```js
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis();
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```

- In React, `ReactLenis` from `lenis/react` can wrap the root. Used together with GSAP, turn off Lenis's own loop (`autoRaf: false`) and hook it to `gsap.ticker` as above. Read the README of the installed version first; the API has changed between versions.
- In-page links go through `lenis.scrollTo(...)`. Areas with their own scroll (modals, code blocks, maps) get `data-lenis-prevent`. Always test scrolling with the keyboard (Space, PageDown, focus moving with Tab).

## 3. GSAP in React

- Use the `useGSAP()` hook from `@gsap/react`; do not hand-write `useEffect` plus `gsap.context`. The hook reverts every animation and ScrollTrigger it created on unmount, and cleans up the Strict Mode double run correctly.

```jsx
import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function Hero() {
  const root = useRef(null);
  useGSAP(() => {
    gsap.from(".hero-title", { y: 40, opacity: 0, duration: 0.8 });
  }, { scope: root });
  return <section ref={root}>…</section>;
}
```

- `scope` keeps selectors inside the component. Animations started in event handlers such as clicks are wrapped in `contextSafe`, or they are never cleaned up.
- Register plugins once, at module level. In Next.js these components are `'use client'` leaf components.
- Pinned sections use `start: "top top"`. When sizes change after fonts and images load, call `ScrollTrigger.refresh()`.
- Do not mix GSAP and another motion library (Motion, formerly Framer Motion) on the same elements; they fight over the same frames.
- Animate only `transform` and `opacity`; under reduced motion remove the movement and keep the opacity feedback (`gsap.matchMedia()` fits this).

## 4. Ready-made effect components (React Bits and similar)

Do not have the agent write complex background, text or cursor effects from scratch: the result is usually heavy and fragile. Take the code from the source site, move it into the project and adapt it. Checklist before moving one in:

1. **Dependencies:** a component that needs heavy packages such as three.js, ogl or gsap is a new-dependency decision (L3). Load it with a dynamic import, when it becomes visible.
2. **License:** read the source's license and confirm the project may use it; add attribution where required.
3. **Tokens:** wire the component's raw colour, font and spacing values to the project tokens. No raw values left.
4. **Reduced motion and touch:** provide a still variant; hover-driven effects sit behind `@media (hover: hover) and (pointer: fine)`.
5. **Performance:** measure INP and frame rate on a mid-range phone. Canvas and WebGL effects pause while off screen.
6. **SSR:** a component that uses browser APIs is marked as a client component and is not rendered on the server.

One or two signature effects per page are enough. A different effect in every section makes the page look like a template again.
