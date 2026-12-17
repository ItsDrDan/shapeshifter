# Shape Shifter! art brief

**Status (2026-12-16): no pictures yet.** The game works without them. It draws its own logo, shows emoji on the mode tiles and uses a plain night-sky stage. When a picture arrives in `assets/`, the game uses it on its own; a missing picture keeps the current look.

**8 pictures in all:**
- A. Logo and share picture: 2
- B. Mode tiles: 5
- C. Stage backdrop: 1

**Best order:** A (the logo, so the Study Hub tile is done first), then C, then B.

## How to use this with ChatGPT

1. Start one chat. As the style guide, attach two pictures from another game: `trailmixture/assets/logo.webp` and `trailmixture/assets/mode-school.webp`.
2. Paste the style block below once.
3. Ask for one picture per message. Paste the line for that picture and its size.
4. Ask for all of them in one zip at the end, with the file names below, and send me the zip.

**Style block to paste:**

> Draw in the same style as the attached pictures: flat cartoon, thick dark-navy outlines, bright flat colors with simple shading, small white four-point sparkles. The setting is a friendly night-sky "molecule launch pad": deep navy sky, a glowing teal landing pad, soft stars. Molecules are ball-and-stick models: shiny round balls joined by gray sticks. Lone pairs are drawn as soft, see-through purple balloons attached to the middle ball. No words, letters, numbers or chemical symbols anywhere in the picture. Friendly, never scary. Keep the main subject centered with a little empty space around it.

## A. Logo and share picture

| File | Size | Picture |
|---|---|---|
| `logo.webp` | 512 × 512, transparent background | A ball-and-stick molecule in mid-air, halfway through changing shape: on the left half it is flat (balls in a flat line, like a drawing), and on the right half it has popped into a 3-D pyramid with one purple lone-pair balloon on top. A few motion lines and sparkles show the change. Round badge feel, readable at small sizes. |
| `share.jpg` | 1200 × 630 | The same molecule landing on a glowing teal landing pad under a night sky, with a burst of teal and gold sparkles where it touches down. Leave the left third fairly empty (plain sky) for a title. |

## B. Mode tiles (square icons, 256 × 256)

Each one is a simple icon on a soft rounded-square background of the color given.

| File | Background | Picture |
|---|---|---|
| `tile-school.webp` | lavender | A small chalkboard on an easel showing a ball-and-stick tetrahedron, with a graduation cap resting on top of the board. |
| `tile-drop.webp` | sky blue | A ball-and-stick molecule falling toward a glowing landing pad, with two little motion streaks above it. |
| `tile-fix.webp` | soft gold | A ball-and-stick molecule with a small wrench and a circular "come back" arrow looping around it. |
| `tile-test.webp` | mint | A stopwatch next to a small ball-and-stick molecule. |
| `tile-check.webp` | soft coral | A clipboard with three checkbox squares (two ticked) and a tiny ball-and-stick molecule clipped at the top. |

## C. Stage backdrop

| File | Size | Picture |
|---|---|---|
| `bg-stage.webp` | 720 × 880 (tall) | Only the background, with no molecule: a deep navy night sky that gets darker toward the top, soft scattered stars, faint thin grid lines like a launch bay, and a glowing teal landing pad across the bottom fifth. Keep the middle three-fifths quiet and dark, because the game draws the molecules and text there. No bright spots in the top 60 px, because the electron meter sits there. |

When the art arrives: save it into `assets/` with these names (convert to webp at about quality 82), run `node tools/check.js`, check the page at 375 px, then add `logo.webp` to the Study Hub tile.
