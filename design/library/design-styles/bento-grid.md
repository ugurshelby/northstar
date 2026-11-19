# Bento grid

A modular layout where content sits in compartments of different sizes, like a bento box. Size carries priority, and the space between tiles (the Japanese idea of *ma*, meaningful interval) keeps a dense screen calm. It became a mainstream pattern for product showcases around 2023 and is now common in data-dense SaaS dashboards.

## 1. Principles

- **Chunking.** Strict compartments let people take in ten or more separate pieces of information without the "cluttered spreadsheet" effect.
- **Size is volume control.** A larger tile means more important, wherever it sits. The layout communicates priority before a word is read.
- **Proximity and scanning.** Related metrics sit next to each other. A hero tile anchors the top left (F-pattern); smaller tiles catch peripheral attention.
- **Priority, not volume.** A tile's size comes from its strategic importance, never from how much content it holds.

## 2. Grid rules

- **12-column CSS Grid.** Tiles span rows and columns, which needs two-dimensional control; flexbox cannot do it. Use `grid-template-areas` so the layout stays readable in code.
- **Card width:** `card width = (column width × columns) + (gutter × (columns - 1))`, so every span lines up.
- **Gutters:** 16-24px on desktop, 12-16px on tablet, 12px on mobile. One gutter value per breakpoint.

| Tile | Span | Typical content |
|---|---|---|
| Hero | 4-6 columns | The primary KPI, the core value proposition, a product showcase |
| Feature | 3-4 columns | Trend data, sparklines, supporting features |
| Metric | 2 columns | Secondary KPIs, status indicators, progress rings |
| Accent | 1 column | Alerts, quick actions, icons, metadata |

## 3. Inside a tile

- **Visual 60-70%:** a screenshot, icon or graphic that shows the feature.
- **Headline 20-30%:** one to six words.
- **Detail about 10%:** muted metadata or a secondary figure.
- Never shrink text to make content fit a small tile. Split the information, or give the tile a larger span.

**Dashboards:**
- area charts and comparison bar charts need 5-6 columns to stay legible;
- KPI numbers and status badges work in 1-2 columns;
- a tile shows a summarized signal, and a click opens the detail (progressive disclosure).

## 4. Where it fits

- **SaaS dashboards:** many widgets turned into a scannable overview; shorter time to insight.
- **Product marketing:** "show, don't tell" feature showcases.
- **Shared-border minimalism:** a 1px gap over a contrasting background gives a precise, table-like look.
- **Category tints:** a subtle colour tint per content category (analytics, collaboration) adds one more layer of organization. Keep it within the 30% layer of the 60:30:10 rule.

## 5. Anti-patterns

- **Bento-washing:** the look without the logic.
- **Uniform tiles:** equal sizes turn it into a plain card grid; the hierarchy is gone.
- **Hero overload:** more than two hero tiles per section cancels the hierarchy.
- **Layout shift:** tiles that load data asynchronously need a minimum height or a skeleton of the final size; keep CLS under 0.1.
- **Viewport-only responsiveness:** use container queries so tiles respond to their parent's width in nested layouts.
- **Desktop order on mobile:** on mobile, reorder tiles by importance, not by their desktop position.

## 6. Accessibility and performance (WCAG 2.2 AA)

- **DOM order matches visual order.** Tab order follows the reading path, whatever CSS grid placement does.
- **Large grids** (ten or more interactive tiles) get a skip link or landmarks (`role="region"` with a label).
- **Context for numbers:** "$142,000" means nothing to a screen reader without "monthly recurring revenue"; label the tile.
- **Focus:** a clear ring with `:focus-visible` on every interactive tile.
- **Contrast:** 4.5:1 for all text, including on dark or glassy tiles.
- **Live data:** tiles with real-time values use `aria-live="polite"`.

## 7. Checklist

- [ ] CSS Grid with named areas; spans follow the tile tiers.
- [ ] Tile size follows importance; at most two hero tiles per section.
- [ ] No text shrunk to fit.
- [ ] Minimum heights or skeletons on async tiles; CLS under 0.1.
- [ ] Container queries for nested tiles; mobile order by importance.
- [ ] DOM order equals visual order; `:focus-visible` on interactive tiles; labelled numbers.
