# Card-based UI

A card is one unit of thought: one theme, in one container. Cards turn an undifferentiated stream of data into digestible pieces and borrow the physics of real objects: people expect to tap, move, flip or swipe them away.

## 1. Two philosophies

Digital wallets show the two ends of card design:

| Aspect | Authority model | Reach model |
|---|---|---|
| Idea | A vault of trusted, standalone objects | An integration surface for backend data |
| Trust comes from | Predictability: "see one, know all" | Correctness: "it scans at checkout" |
| Layout | Strict, fixed field positions | Flexible, device-adaptive templates |
| Surfacing | Proactive (time and place triggers) | Through notifications and the wider ecosystem |

Most products sit between them: decide which one your cards lean towards before designing them.

## 2. Principles

- **Chunking (Miller's Law).** Related metrics in one container are read as one concept, not as separate data points.
- **Grouping (Gestalt).** Proximity and similarity show relations without extra lines.
- **Few choices (Hick's Law).** One primary action area, or a small set of icon buttons, per card.
- **Big targets (Fitts's Law).** The whole card can be the click or tap target; far faster than a small text link.

## 3. Anatomy

- The container is the only required part; everything inside follows a strict hierarchy.
- Three variants signal separation: **elevated** (shadow, strongest separation), **filled** (subtle), **outlined** (a clear boundary).
- Hierarchy comes from type scale and white space, not decorative borders, so people find their place again quickly after a distraction.
- **Text on images** always gets a scrim or a backing shape so it meets contrast (see `../design-techniques/progressive-blur-card-design.md`).
- **Length limits:** keep primary fields to about 20 characters, secondary about 15, auxiliary about 12, so nothing truncates.
- **Wallet passes** have platform rules on logo sizes, image visibility and safe margins (some platforms crop logos into a circle, some small screens hide images). Read the current platform guidelines before designing one, and keep critical information in text fields.

## 4. Layout patterns

On desktop dashboards, the most important health or status card sits top left, where scanning starts.

Typical dashboard cards:
- **Aggregate status:** totals, with the items that need attention flagged (errors, maintenance).
- **Trend:** a metric over time with a sparkline.
- **Utilization:** part of a whole as a bar or donut.
- **Details:** attribute-value pairs in a two-column list.
- **Events:** a chronological, filterable list of alerts or tasks.

Sizes: **small** (static list or detail), **medium** (dynamic list, a small chart), **large** (complex metrics, several charts). Dynamic cards have a maximum height; on desktop they may scroll inside, on mobile they never do (scroll trapping).

## 5. Motion

- Animate only `transform` and `opacity` (GPU-accelerated, 60fps). Never `width`, `height`, `top`, `left` or `margin`.
- Ease-out curves feel like real-world friction.
- Respect `prefers-reduced-motion`; keep UI transitions under 400ms.

| Element | Duration |
|---|---|
| Small buttons | 150-200ms |
| Colour shifts | 150-200ms |
| Icon rotations | 200-250ms |
| Large cards | 250-300ms |

## 6. Accessibility and markup

- **Simple card** (one interaction): the card itself is an `<a>` (it navigates) or a `<button>` (it acts on the page).
- **Complex card** (a "Delete" button inside a clickable card): HTML forbids nesting interactive elements. Make them **siblings** in the DOM and use positioning to place the secondary action visually inside, so screen readers read the actions in order.
- **Link or button:** `<a>` only when the URL changes; `<button>` for in-page actions (dialogs, add to cart, expand).
- **Collections** are lists (`<ul>` with `<li>`), so screen readers announce the count and the current position.
- Headings inside a card are real headings (`<h3>`), not styled `<div>`s.
- Codes to scan (QR, barcodes) are rendered natively, never baked into an image, so they scan in any light or brightness.

## 7. Anti-patterns

- **Feature bloat:** every extra widget spends attention and adds maintenance.
- **Context recovery failure:** if someone looks away for 30 seconds and must re-read the whole screen to know where they were, the UI failed.
- **Scroll trapping:** cards that scroll inside on mobile catch the page scroll.
- **Borders for hierarchy:** use white space and type instead.
- **Homogeneous data as cards:** data meant to be sorted or compared belongs in a table.

## 8. Do and don't

| Do | Don't |
|---|---|
| Sibling elements for actions inside a card | Nest links inside buttons or other links |
| Animate `transform` and `opacity` | Animate size or position properties |
| Lists for card collections | Stacks of `<div>`s for list data |
| Respect reduced motion | Transitions longer than 400ms |
| White space and type for hierarchy | Lines and borders for hierarchy |
| Native QR and barcodes | Codes inside image assets |

Design for the real bottleneck, human attention: clarity over density, understood in one glance.
