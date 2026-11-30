# Design reference (mockup)

Source of the visual mockup for jjdias.com, exported from a design canvas.

- `Main.dc.html`: full home page (hero, work, about, contact, HUD, effects).
- `StyleGuide.dc.html`: visual direction (palette, typography, components, divider, motion rules).
- `Ideas.dc.html`: effects that were evaluated, with the final yes/no decision on each tile.

These files use a design-tool format (`<x-dc>`, `{{holes}}`, `class Component extends DCLogic`).
They are a reference for colors, sizes, structure and animation logic only.
Do not copy the format or runtime; reimplement in the project stack.

Decisions: palette "crimson" and type "archivo" are final. In `Ideas.dc.html`,
only "Live section HUD" and "Decoding titles (section labels only)" are approved;
the stack marquee was replaced by the stack crown in the About portrait.
Project names and texts in the mockup are placeholders.
