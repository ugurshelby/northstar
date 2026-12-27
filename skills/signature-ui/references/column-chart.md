# 2. Column chart with lit columns

The answer first (the peak, in large type), then the shape of the day. Pointing at a column lights the column itself; there is no grey box behind it.

## Structure

1. Small label: what is measured.
2. The finding in display type: "09:00 - 10:00", with its value below.
3. Columns, 112 px high, 4 px apart, full width of the card.
4. A hairline and four or five axis marks. No grid and no vertical axis: exact values are in the tooltip.

## Recipe

- **Colour:** accent at the top, fading to 38% of it at the base.
- **Strength follows the value:** opacity from 0.34 to 0.92, so quiet hours step back. The peak is full, with a soft glow and a small mark above it.
- **Lit state:** gradient from `--sig-hot` to the accent, 20 px glow, `scaleY(1.06)` from the base, 150 ms.
- **Hit area is the whole column height,** so a tiny value is as easy to reach as the peak.
- **Tooltip:** frosted, label over value, 130 ms. The first and last three columns align it to their own edge so it never leaves the card.

Code: `.sig-chart` in the CSS, `SignatureUI.chart(element, options)` in the JS.

## Adapt

- Light theme: a white column top disappears into the card. Set `--sig-hot` to a deeper accent.
- Up to about 31 columns. Beyond that, group the values or use a line. On a phone, 24 columns need a gap of 2 px.
- Two series or negative values need a different chart.
- If the project has a chart library, keep it and restyle its columns, cursor and tooltip to this recipe.

## Watch

- Columns start at zero. A very small value gets a minimum height of 6% so it can be seen, zero gets a faint 4% stub. The tooltip always shows the real number.
- Mark one peak. On a tie take the first.
- One tab stop for the chart, arrow keys move between columns, Escape closes the tooltip. A tap opens it too. Each column has a spoken label with its value.
- The card must not clip the tooltip (`overflow: visible`).
- No data: say so in one line inside the same card height. Do not draw empty columns.
