# 4. Flowing strip

A slow line of round images and names that never ends. It gives a section life before the exact list below it.

## Recipe

- Items: 40 px round image, 8 px gap, name in the data font, muted.
- Both ends fade out over 8% of the width with a mask, so items appear and leave without an edge.
- Speed about 28 px per second. It should be readable without following it. The JS derives the duration from the width, so 5 items and 50 items move equally fast.
- The set is repeated until it is wider than the strip, then the whole line is doubled and moved by exactly half. Space between items is padding **inside** the item. A flex `gap` makes the loop jump by one gap.

Code: `.sig-strip` in the CSS, `SignatureUI.strip(element)` in the JS.

## Adapt

- Portraits and logos work best; covers can be square with the small radius.
- Logos: one colour, equal visual weight.
- One strip per page. Two that run in opposite directions are already a different, louder design.
- On top of a list with the same items, the strip is decoration: mark it `aria-hidden` and leave links to the list.

## Watch

- Fewer than four items: do not show it.
- It stops on hover, while something inside has focus, and when it is off screen. If the strip is content and not decoration, it also needs a visible pause button, because movement longer than five seconds must be stoppable by everyone (WCAG 2.2.2). `data-pause-button` in the template adds one.
- Repeated copies are hidden from screen readers and cannot take focus.
- Reduced motion: no animation and no copies, the strip becomes a normal sideways scroll area.
- Give images fixed sizes, or the loop length changes while they load.
