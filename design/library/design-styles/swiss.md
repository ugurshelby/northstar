# Swiss style (International Typographic Style)

Design as objective organization, not self-expression. It grew out of the Basel and Zurich schools in the 1950s, with roots in Jan Tschichold's *Die Neue Typographie* (1928), which saw printed text as a tool for communication, emphasis and a logical order of content. It replaces decorative whim with economy, precision and functional form: the method of choice for dense, complex information, from Josef Müller-Brockmann's posters to today's payment and developer dashboards.

## 1. Principles

- **The grid decides the boring things in advance.** A shared structure makes the spatial decisions up front, so attention goes to hierarchy, and every component fits no matter who built it.
- **Type is the interface.** Neutral, well-drawn sans serifs make the interface step back so the message leads. Hierarchy comes from disciplined weight and size, never variety for its own sake (Emil Ruder: legibility and rhythm are inseparable).
- **Strict alignment.** A predictable baseline lets deliberate breaks (a full-bleed image, an oversized KPI) read as emphasis, not as mistakes. Consistency lets people navigate by instinct.

## 2. Layout

- **12- to 16-column grid**; content snaps to columns and rows, so even dynamic data keeps its structure. Describe placement in relative terms (`span 6`), not fixed pixel widths.
- **8px base unit.** Every margin and padding is a multiple of it; no magic numbers. White space is structural material.
- **Type scale** from one ratio (1.25 or 1.333).

| | Print (classic Swiss) | Digital (responsive) |
|---|---|---|
| Dimensions | Fixed paper sizes (DIN) | Relative units (`span 6`) |
| Grid | Fixed modular divisions | CSS grid, breakpoints, container queries |
| Reading distance | Fixed, about 30-35cm | Variable: phone, desktop, TV |
| Type | Fixed leading and size | A scalable ratio |

## 3. Interaction

Fast and invisible: the interface answers intent and never performs for attention.
- Transitions in 200-300ms with ease-out curves.
- No overshoot, bounce or showy animation.
- Motion only to guide focus towards the task.
- Anticipate needs: a good "concierge" moment (for example, docs that show a signed-in developer their own API key in code samples) builds more trust than any decoration.

## 4. Accessibility and readability

Modernist rigor and WCAG point the same way.
- Contrast: 4.5:1 for text, 3:1 for large text (WCAG 2.2 AA); high-contrast monochrome makes it easy.
- Sans serifs stay legible at small sizes on screens.
- ALL CAPS or small caps help short labels and metadata stand apart; never for sentences.
- Key KPIs go top left, where reading starts.
- Simple, semantic HTML is easier for screen readers and keyboards.

## 5. Anti-patterns

- **The endless receipt:** every item stacked in one long column. Use the grid to spread information horizontally.
- **Decorative imagery:** stock photos and icons that carry no information.
- **Distorted data:** a bar chart's value axis not starting at zero; labels repeated where the marks already say it.
- **Too much variety:** more than 3-5 colours or 3-4 type sizes; people decode the interface instead of the data.
- **False precision:** decimals nobody needs; round to whole numbers unless precision matters.
- **Filler copy:** empty buzzwords ("elevate", "seamless"); say what the thing does.

## 6. Do and don't

| Do | Don't |
|---|---|
| Align everything to a 12-16 column grid | Gradients, shadows, 3D effects |
| High-contrast monochrome plus one accent | Spacing that is not a multiple of 8px |
| Primary KPIs top left | Emoji in the UI; use a functional icon set |
| Round figures for quick scanning | Bar chart axes that do not start at zero |
| Generous, purposeful space between sections | Decorative imagery or stock photos |
| ALL CAPS for short labels | Buzzword copy |

## 7. Starter tokens

```json
{
  "color": {
    "content": "#000000",
    "surface": "#FFFFFF",
    "surface-muted": "#F5F1E8",
    "content-muted": "#595959",
    "accent": "<one brand colour, used sparingly>"
  },
  "typography": {
    "family": "a neutral grotesque (Inter, Helvetica Now, SF Pro)",
    "mono": "JetBrains Mono, for technical metadata",
    "scale-ratio": 1.25,
    "h1": "2.25rem",
    "body": "1rem",
    "small": "0.875rem"
  },
  "space": { "base": "8px", "grid": "12 columns, 1280px max width" },
  "radius": "0px",
  "motion": "200-300ms ease-out"
}
```
