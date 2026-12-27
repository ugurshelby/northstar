# 3. Panel, sliding toggles and ranked list

One panel answers three questions in order: how much, made of what, which ones. Two toggles change the period and the type of list without leaving the panel.

## Structure

```
heading + date range                    [ Week | Month | Year | All ]
                ┌ headline number ┐
                └  what it counts ┘
                 [ stat ]  [ stat ]
─────────────────────────────────────────────
list heading                                   [ Tracks | Artists ]
01  image  name / detail                                    value
02  ...
```

## Three levels of depth

| Level | Where | Treatment |
|---|---|---|
| 1 | panel, supporting stats, rows | quiet fill, hairline edge, brighter top edge |
| 2 | the moving part of a toggle | frosted fill with some accent, brighter edge |
| 3 | headline number, once per screen | strongest light, accent in the fill, deep shadow, gradient in the digits |

If two things are at level 3, neither is. Two large blurred patches of accent drift behind the panel (18 to 24 s, 5 to 14% of their size), just enough that the glass has something to refract.

## Toggle

- A dark, sunken track with 4 px of padding. The active pill **slides** to the new place and takes its width: 350 ms with a very small overshoot.
- Segment height 34 px, touch area 44 px. Text is muted, active text is full strength. Do not change the weight, or the width jumps.
- Up to five short labels. On a phone the track fills the width and segments share it equally.
- Each toggle on the page needs its own animation identity (`layoutId` in Motion), or the pill flies between toggles.

## List row

- Columns: rank `2.25rem`, image `40px`, text `minmax(0, 1fr)`, value `auto`. Row height 66 px, hairline between rows.
- Rank and value use the data font with `tabular-nums`; rank is two digits ("01").
- Square image for things, round for people.
- Name in one line, cut with an ellipsis, full name in `title`.
- Hover: light fill. Variant for longer lists: 3 px to the right and a 2 px accent bar growing on the left edge.

## Switching

- Numbers count from the old value to the new one, 320 ms, ease-out.
- The new list comes in from the side the toggle moved to: 12 px and a fade, 220 ms. Rows follow each other by 24 ms, 100 ms at most.
- Give the list area a minimum height of longest list times row height, and `overflow-anchor: none`. The page stays where it is.
- The period belongs in the address, so a reload and a shared link keep it.

Code: `.sig-panel`, `.sig-focus`, `.sig-stat`, `.sig-seg`, `.sig-list` in the CSS; `SignatureUI.segmented`, `SignatureUI.count`, `SignatureUI.swap` in the JS.

## Adapt

- Glass needs something behind it. On a plain light page use solid surfaces with an edge and a soft shadow.
- Dense tools: row height 44 to 52 px, no image, no drifting light.
- Gradient digits only at 40 px and above, and only when both ends pass 3:1. Otherwise one solid colour.

## Watch

- A toggle that changes a view is a labelled group of buttons with `aria-pressed`. One that changes the page is navigation with `aria-current`.
- Announce the new date range politely (`aria-live="polite"`), not every counted number.
- An empty period keeps the panel height and says what is missing and how to fill it.
- Reduced transparency: solid fills and no drifting light.
