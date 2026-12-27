# 5. Image archive

Reports, months, trips, invoices: many cards of the same kind that differ by one word. Each card gets its own faint cover, and cards are grouped the way people look for them.

## Page structure

```
title, one line of explanation
the most recent items, larger                 [ latest month ] [ latest year ]
2026 ───────────────────────────────────────
[ wide card: the year                                                 open → ]
[ Dec ] [ Nov ] [ Oct ] [ Sep ] ...
2025 ───────────────────────────────────────
...
```

1. **Group by how people search.** They think "2023", not "monthly reports". So the year is the section and month and year reports live inside it. For other content: project, client, place, season. Avoid a filter for something the grouping can answer.
2. **Size shows rank.** One wide card for the group summary, small cards in a grid for its parts. No extra label is needed.
3. **Do not repeat the heading.** Inside "2026" a card says "May", not "May 2026".
4. **Newest first,** for groups and inside them. The two latest items stand above the archive as shortcuts.
5. **Missing is not empty.** Leave out a summary that will never exist. Show "not ready yet" only for the current period.

## Cover recipe

- The image fills the card behind the text at **30%** opacity; on small cards **22%**.
- A mask at 105 degrees hides it on the text side (transparent at 8%, full at 62%).
- Hover: opacity 42% (small: 34%), the card rises 2 px (small: 1 px), the edge takes some accent. Press: 0.99.
- Text sits on its own layer above.
- **The same item always has the same cover.** Use its own image, or pick one from a set with a stable hash of its id (`SignatureUI.pick`). The cover becomes how people recognise the item, so the detail page shows the same one. Do not pick at random on render.

**Feature variant** for two or three cards in a side column: image at 42%, 1.5 px blur, aligned right, under a sideways veil of the surface colour (96, 85, 46, 22%). On hover the blur clears and the image comes up to 62%.

Code: `.sig-archive`, `.sig-group`, `.sig-cover-card`, `.sig-feature` in the CSS.

## Adapt

- This is a list, not a gallery. If people choose by the picture itself, show it at full strength and put the text below or on progressive blur.
- Light theme: 30% on a white card looks washed out. Use 45 to 60% with the same mask and measure the text, above all the link on the image side.
- Set covers in one visual family (light, saturation, subject), or the page looks like a collage.
- Grid: `repeat(auto-fill, minmax(140px, 1fr))`, 12 px gap, cards at least 100 px high.

## Watch

- Use `<img loading="lazy" alt="">` for covers. CSS background images all load at once, and an archive grows.
- Serve small files: 400 px for small cards, 1000 px for wide ones.
- The whole card is one link, with a name that makes sense alone ("Open May 2026").
- Groups are sections with real headings, so people can jump between them.
- If the image fails, the card still works: the surface and the text do not depend on it.
