# Brutalist UI

Raw structure on show: system or monospaced type, hard borders, high contrast, no polish. It signals human, independent work rather than committee or template output. For the contemporary, token-driven form of the style, see `neo-brutalism.md`; this doc covers the lineage and the line between brutalism and anti-design.

## 1. Origins

- **Architecture:** 1950s British post-war building. Hans Asplund coined *nybrutalism*; Alison and Peter Smithson made it a movement, drawing on Le Corbusier's *béton brut* (raw concrete) and valuing materials "as found": the woodness of wood, the sandiness of sand.
- **On the web** the style split into two currents:

| Aspect | Internet Brut | Internet Fou (anti-design) |
|---|---|---|
| Focus | Function, simplicity, technical honesty | Expression through breaking rules |
| Type | Simple, web-safe, often monospaced | Chaotic mixes, often illegible |
| Controls | Standard, high-contrast buttons | Stylized, unintuitive or hidden |
| Cursor | System cursor | Custom, animated or masked |
| Motion | Minimal, abrupt, no easing | Chaotic, gets in the way of the task |
| Decoration | None; readability first | Excessive, incongruous |
| Grid | Visible, 2px outlines | Broken, absent or scattered |

This doc is about **Internet Brut**. Internet Fou is an art practice, not a product UI style.

## 2. Principles

- **Materials as found.** Raw HTML, plain system fonts, high-contrast monochrome scales. No gradients, no drop shadows imitating depth.
- **Exposed grid.** Visible structure (hard 2px borders) is itself the organization. Deliberate asymmetry or overflow may add tension, but the reading order stays clear.
- **Type as the hero.** Extreme scale contrast and monospaced faces carry the hierarchy without decorative images.
- **Productive friction, in moderation.** A slightly unfamiliar layout makes people read more deliberately. It is a spice, never an obstacle to the task.

## 3. When to use it

**Fits** where standing out is the goal and the audience is comfortable with technology:
- creative portfolios and studios;
- experimental marketing and youth-oriented brands;
- developer tools (mono type on black reads as functional clarity);
- data-heavy pages, where stats boxed in high-contrast cards are easier to read.

**Avoid** where trust depends on familiarity:
- banking and fintech: perceived safety needs conventional polish; friction causes anxiety;
- healthcare: absolute clarity is an ethical duty;
- public services: they serve everyone, not design-literate users.

**Decision questions:**
1. Does the brand need to signal non-conformity?
2. Does the product handle high-stakes data (money, health) where familiarity matters more than novelty?
3. Is the audience comfortable with technology?
4. Does any friction serve the content, or only the look?

## 4. What research suggests

- Usability studies of brutalist websites report a **generational split**: younger users tend to read raw interfaces as expressive and cope well with them; older users struggle more when conventions are broken.
- **Brut** layouts with a visible grid can reach acceptable usability scores; **Fou** layouts with hidden navigation score poorly on informational sites.
- **Speed is a real advantage.** Little script and little decoration mean fast loads, and fast sites feel more usable (the aesthetic-usability effect). Light pages also serve people on slow connections, cheap devices and costly mobile data.

## 5. Accessibility

Brutalism becomes an ego trip when the designer's vision beats universal access.
- **Visual:** text and links at 4.5:1 contrast at least (WCAG 2.2 AA); no pixel fonts under 16px for important content.
- **Motor:** large tap targets and visible focus states, whatever the raw skin.
- **Cognitive:** no hidden navigation, no masked cursor, no motion that blocks the task.

## 6. Anti-patterns

- **Ugly for ugliness' sake,** without any link to the brand.
- **Grey on grey:** low-contrast text dressed up as "raw" is an accessibility failure.
- **Fake windows:** trapping modern tasks inside non-functional retro OS chrome.
- **Sparkle overload:** Y2K motifs that bury the structure.
- **Anti-design posing as brutalism:** brutalism strips the veneer but keeps the functional hierarchy.

## 7. Do and don't

| Do | Don't |
|---|---|
| High-contrast, action-oriented CTAs ("Start free trial") | Hide focus states or navigation for the look |
| Expose structure (borders, grid) to clarify organization | Use grey on grey or any text under 4.5:1 |
| Prefer system and monospaced fonts | Apply it to banking, medical or public-service products |
| Keep body text at 16px or more | Use heavy animation that gets in the way |
| Use lightweight CSS for retro OS touches | Let the costume block the task |

Treat brutalist UI as a costume over a healthy body: the semantic HTML and the functional skeleton underneath must be flawless. When the look stops people reaching their goal, the system has failed.
