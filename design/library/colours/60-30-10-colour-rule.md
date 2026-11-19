# The 60:30:10 colour rule

> Two layers: (1) the universal rule, taught through classic illustration and animation scene compositions, and (2) a method for applying it to any project's tokens. Start a new project with §5-7, then map your own token set the same way.

---

## 1. What the rule says

| Share | Role | In UI |
|---|---|---|
| **60%** | Dominant ground: atmosphere, a place to rest | `--color-bg`, page canvas, empty space |
| **30%** | Secondary layer: structure, depth, support | Cards (`--color-bg-elevated`), borders, secondary text blocks, nav background |
| **10%** | Accent: the one channel of focus | Primary CTA, active nav, the one critical metric, active state (`--color-accent`) |

**Core lesson:** a lot of hierarchy from few colours. An accent is strong when it is **rare**; put it everywhere and the premium feel is gone.

The shares are **perceived weight**, not exact pixel counts.

---

## 2. Scene compositions: what they teach

Stylized animation and illustration are good teachers here, because each frame is composed with a deliberate, limited palette. Eight typical scenes, each proving the rule with a different palette:

| Scene | 60% | 30% | 10% | Lesson |
|---|---|---|---|---|
| A. Warm desert at sunset | Red-orange ground (desert, rocks) | Yellow sun disc (second focus, depth) | Black silhouette of the hero | The accent need not be bright; the **highest-contrast** element takes the 10% |
| B. Winter | Mid-grey sky and fog | Light grey and white snow, tree trunks | Black figure and thin branches | Even a monochrome palette works with 60:30:10 (a charcoal ground with elevated cards follows the same logic) |
| C. Villain portrait | Light grey background | Black body mass | Red, only in the eyes | **One 10% detail** carries the whole frame. In UI: one accent button, one active tab, not dozens of badges |
| D. Cracked desert | Terracotta sunlit ground | Dark brown shadow band | The hero's white robe | The hero is sometimes the **lightest** tone (10% is contrast, not always the brand colour) |
| E. Industrial smoke | Ochre and mustard smoke | Dark navy sky | Black chimneys and platform | A warm-cool pair stays inside 60+30; the accent stays rare and sharp |
| F. Canyon | Deep burgundy shadow | Lighter burgundy-brown rock | White figure | 60+30 in one hue family gives depth; 10% in another hue or lightness gives focus |
| G. Dark silhouette | Black dominant figure | Beige and ochre sky | White eye highlight | 60% can be a **dark mass**: in a dark-first UI, page ground and sidebar together make the 60 band |
| H. Dusk cliff | Dark purple-grey rock mass | Pale teal-grey sky | Black climbing figure | Low saturation feels premium, almost clinical; a single warm accent becomes "the one warm spot" on a calm ground |

---

## 3. From scene to UI

| Scene technique | UI equivalent | Do not |
|---|---|---|
| One silhouette as the focus | **One** primary CTA or one hero metric per screen | 3+ accent buttons in the same viewport |
| Rare warm colour | `--color-accent` only for actions and active states | An accent border on every card |
| A calm 60% ground | `--color-bg` plus generous negative space | Filling every pixel with cards |
| A 30% structure layer | Bento cards, nav, list rows | A card inside a card inside a card |
| A 10% burst of contrast | Accent button, active nav, one warning | A trio of badge, eyebrow and tag |
| Squint test | Blurred, one message reads | Heading, badge and CTA all shouting |

**Content images** (cover art, photos, avatars) live in the 30% layer and **do not count** against the accent budget. But twelve colourful covers plus six accent badges on one screen still break the rule.

**Palette pickers:** offering many accent colours in settings works against the rule; prefer one default accent, with more options only as an advanced setting.

---

## 4. Decisions in short

1. **The accent is a currency.** It loses value as it is spent.
2. **The 60% ground carries the identity**, especially in dark-first products.
3. **The 10% is always "the one most important thing".** When a second primary action arrives, the first drops to secondary.
4. **A reference inspires, it is not copied.** Take the discipline of the ratio, not the palette.

---

## 5. Applying it to any project

The rule is the same everywhere: three roles; what changes is which token fills which role. Typical mappings:

| Kind of product | 60% (ground) | 30% (structure) | 10% (accent) | Note |
|---|---|---|---|---|
| Editorial, dark | Matte charcoal ground | Tonal elevation layers, mono data blocks | One brand red, *only* as a transient accent (active state, one CTA) | Pairs with a zero-shadow rule; the accent is never a ground or card colour |
| Finance dashboard | Navy or steel blue (light) or charcoal and warm grey (dark) | Bento cards, spending and portfolio widgets | One floating action button, one highlighted figure | 10% becomes **one interactive element**; no second accent of equal strength |
| Multi-brand editorial | Each brand's own quiet ground (off-black, ivory) | Layout and type layer, a grid per brand | The brand's signature colour, **in one place** | N brands, N sets of 60:30:10; the ratio stays, the palettes change |
| Glassy productivity tool | Cold dark neutral ground | Glass cards, board grid | One icy accent, only on active and hover | The accent must be **very rare** to feel like a glint |
| Ritual or journaling app | A ground that changes with the stage or mood | Entry cards, symbol layer | One accent at the moment of transition, never a permanent button colour | Even the 10% is a ritual: a turning point, not a repeated UI accent |
| Cinematic showcase | Near-black cinematic ground | 3D scroll scenes, video layers | Metallic or chrome highlight (one logo glint, one CTA) | In cinematic work the 10% is often *light*, not colour; brightness contrast counts as accent |

---

## 6. Setting up 60:30:10 in a new project

1. **Pick the ground (60%).** What is the project's resting colour? Usually the most neutral, least saturated tone. It covers about 60% of the page by perceived weight.
2. **Pick the structure layer (30%).** Cards, nav, secondary text blocks: a tone that stands apart from the ground but is not an accent. Usually the same hue family as the ground at a different lightness.
3. **Give the accent one role (10%).** The brand's signature colour comes in here, but **for one action or state only**: primary CTA, active nav, one critical metric. If the accent repeats somewhere else, demote that second use to secondary.
4. **Run the squint test.** Blur the screen (squint, or a blur filter in the design tool). One thing should stand out: the 10% accent. If several do, the ratio is broken.
5. **Remember the content exception.** Content colours (photos, cover art, avatars) live in the 30% layer and do not count against the accent budget; many colourful items plus many accent badges on one screen still break the rule.
6. **Name the tokens.** Use the same three names in every project: `--color-bg`, `--color-bg-elevated`, `--color-accent` (plus `-subtle` and `-sunken` variants when needed), written into the project design skill.

### Page-by-page audit

Run the squint test and 60:30:10 together on every main screen. Fill a table like this in the project design skill:

| Screen | Should be 60% | Should be 30% | Should be 10% | Known risk |
|---|---|---|---|---|
| Landing | Hero space, ground | Feature cards, preview frame | **One** primary CTA (hero or band, not both) | Repeated CTAs, a noisy logo strip |
| Dashboard | Ground, chart background | Metric cards, lists | One hero metric or one action | Many equal cards, accent badges |
| Pricing | Page ground | Plan cards | The featured plan's CTA | Stacked "free" highlights |

---

## 7. Quick reference card

- **The accent is a currency.** The more you spend, the less it is worth.
- **A screen has one "most important thing".** If there is a second primary, one of them is wrong.
- **The ground should be boring.** The 60%'s job is to rest the eye, not to draw it.
- **The structure layer is visible but quiet.** Cards and nav are noticed, but the eye does not stop there.
- **A reference is inspiration, not a copy.** Take the ratio, not the palette.
- **The rule holds even in monochrome.** The 10% need not be a colour; the point of highest contrast or brightness counts too (scenes B and H).

---

## 8. Related files

| File | Role |
|---|---|
| `best-colour-combos.md` | Ready-made palette combinations |
| `../design-system-architecture.md` | Colour token architecture and naming |
| `../premium-design-philosophy.md` | Why a limited palette and simplicity |

When applied to a project, the token mapping is written into the project's own design skill (`.agents/skills/<project>-design/`).
