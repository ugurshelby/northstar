---
name: <project>-design
description: Design language of <project>. Use for any UI, styling, layout, component, motion or UI copy work in this project. It is the design authority; vendor design skills apply only where it is silent.
---

# <Project> design language

Direction: <one sentence: the look and feel, and why it fits this product>.
Active skills: <aesthetic direction or "own language">, <interaction physics if any>, <process skills>. Everything else is not used here.
Decided: <YYYY-MM-DD>. Owner rules (binding, never relaxed): <file or "none">.

## Foundations
- Colour roles: <primary, surface, text, accent, success, warning, error, with token names and values; 60-30-10 split>
- Typography: <families, scale ratio, sizes, weights, line heights>
- Spacing: <base unit, scale>
- Radius and elevation: <rule>
- Breakpoints and reference viewport: <values>

## Tokens
Source of truth: <file paths, e.g. app/globals.css, tailwind config>. Components use tokens only; no raw hex, px or font values.

## Components and states
<core set: button, input, card, navigation, ...; each with default, hover/focus, active, disabled, loading, empty, error where they apply>

## Layout contract
<page structure rules, safe areas, minimum touch target, maximum widths>

## Motion
<when to animate and when not, durations, easing, reduced motion>

## Copy
<language, tone, length, terms to avoid on the surface>

## Do
- <short, concrete>

## Don't
- <short, concrete>

## Project overrides of vendor skills
<skill: rule that does not apply here, and why>

## References
`references/` holds excerpts adapted from the northstar design library for this project. Keep them in sync with the tokens above.
