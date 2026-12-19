# Shape Shifter! (CHEM 3A Ch 6 · CHEM 1A Ch 8–9)

Original arcade study game by Dr. Dan (ItsDrDan) for Lewis structures, electron groups, VSEPR shapes, bond angles and polarity.

A molecule's central atom drifts down toward a landing pad. The student:
1. **Counts** the valence electrons on a number pad (this fills the electron meter). A negative charge adds electrons and a positive charge takes them away.
2. **Picks the central atom.** H is never central. The center is usually the atom there's only one of, then the one that makes the most bonds, then the least electronegative.
3. **Builds the Lewis structure before the atom lands**, using three tools:
   - 🔗 Bond: tap an atom again for a double bond, then a triple bond.
   - •• Lone pair.
   - ⌫ Take back.

   The meter counts down the electrons left. Landing early earns bonus points. A wrong landing explains itself, and the atom floats back up. 💡 Hint gives the next class step for the student's own structure.
4. **Shape shift:** the flat drawing turns into its 3-D VSEPR model (the shared Kit3D model kit, with lone pairs drawn as purple balloons). Then 🔒 **Shape Lock** asks for:
   - electron group geometry
   - molecular shape
   - ideal bond angle
   - polar or nonpolar (SNAP)
   - hybridization (CHEM 1A only)
   - how many resonance structures (resonance levels only)
   - the central atom's formal charge (formal-charge level only)

   Every wrong choice has its own reason.

Modes, from Learn → Practice → Test:
- 🎓 **Shape School**: lessons with no timer. CHEM 3A has 8 lessons and CHEM 1A has 10.
- 🎈 **Drop Zone**: levels with up to ⭐⭐⭐.
  - CHEM 3A has 8 levels: Four Bonds, Balloon Pop, Mixed Crew, Double Trouble, Bracket Bay, Paint Mixer, Short Stack and Shape Shuffle.
  - CHEM 1A adds Wide Load, Octa Tower, Formal Charge Court and Grand Shuffle.
- 🔁 **Fix-it**: missed molecules come back right away, then a day later, then 3 days later.
- ⏱️ **Shape Test**: 10 drops, faster, with no hints.
- 📝 **Skill Check**: 10 test-style questions, like Skill Check #6.

## Class rules it follows (Dr. Dan's rulings, 2026-12-09)
- Count the electrons first. Ions are drawn in brackets.
- Bond angle terms: electron group geometry, molecular shape, ideal bond angle.
  - Bent and trigonal pyramidal from 4 groups: **< 109.5°**.
  - Bent from 3 groups: **< 120°**.
- Electronegativity values come from the classroom EN sheet for CHEM 3A (P 2.0) and the yellow sheet for CHEM 1A.
- Polarity: **SNAP**.
- CHEM 3A: 2–4 groups, resonance (count the forms) and the BH₃/BF₃/BCl₃ exceptions. Formal charge appears only as a note.
- CHEM 1A adds:
  - expanded octets (5 and 6 groups), with lone pairs equatorial for 5 groups and opposite each other for 6
  - formal charge to pick the best structure
  - hybridization

## Reuse (no second copies)
- `molecules.js`: 101 one-center molecules and ions, copied from Lewis Structure Studio's bank by `tools/build-data.js` (88 of them are in levels). Rerun the builder after Lewis Studio changes a molecule.
- `assets/kit3d.js`: a copy of the shared Kit3D engine, used for atom colors, `Kit3D.vsepr`, `Kit3D.svg` and `bestView`. The copy is listed in `catalog/shared-files.json`.
- Shared live files: methods.v1 (method cards, shown after an answer), tour.v2, track.js, embed.js (ddView scrolling, `?mute=1`), party.v1, icons, chemparse, present.js and itsdrdan.css.

## Phones and slow devices
- The flat drawing and the 3-D model are SVG.
- The landing sparks are on a canvas. Its pixel ratio is capped at 2, or 1.5 on phones with 4 or fewer cores.
- After slow frames, the game switches to low detail: the model spins at 12 fps and the sparks are off.
- With reduced motion (or `?motion=0`) there is no spin and no sparks; the student can still drag the model to turn it.
- If a hidden tab pauses the animation, the shape shift finishes on a timer.

## Checks
`~/.local/node/bin/node tools/check.js` recomputes everything from the molecule data with its own tables:
- every valence total (from group numbers), electron count, octet, center, and formal charges that add up to the charge
- the central-atom rule
- shapes, and angles measured from the 3-D directions
- polarity, by a dipole vector sum vs SNAP vs Lewis Studio
- `judge()` on every structure, plus every one-step change to it
- the class recipe, and a student who follows only the 💡 hints
- every Shape Lock and Skill Check choice and its reason

It also compares `molecules.js` with the lewisstructures clone.

## Vetting checklist
`vet.html` (https://itsdrdan.github.io/shapeshifter/vet.html) lists one link per mode, lesson, level, Skill Check question kind and 3-D shape (55 links), each with a tick box and a notes box; ticks and notes stay in that browser only. Rebuild it with `node tools/make-vet.js` after adding a lesson or level.

## Deep links
- `?course=1A`
- `?mode=learn|drop|fix|test|check`
- `&level=N` with `mode=learn` (lesson N) or `mode=drop` (level N), counted in the course's own list
- `&kind=count|center|groups|lp|shape|angle|polar|hyb` with `mode=check` (10 questions of one kind; `hyb` needs `course=1A`)
- `&sector=four|pop|mixed|double|ions|res|short|boss3|five|six|fc|boss1`
- `?mol=<id>` (one molecule, using an id from molecules.js)
- `?mute=1`
- `?motion=0`

Current version: **1.2** (2026-12-18).
- 1.2 (2026-12-18): Review fixes and sideways phones. Phones and tablets turned sideways (and iPads under 1100 px) show the picture beside the steps; a round keeps going when the phone rotates. Formal Charge Court now asks for the center's formal charge in the octet-only structure (+1, +2 or +3; the best structure is always 0). A looser "less than" angle (<120° when the answer is <109.5°) is no longer offered as a wrong choice. A level opens on the play card on desktops and sideways screens. No requests for art that isn't made yet (HAS_ART). Also vet.html (see below).
- 1.1 (2026-12-16): Big-screen layout (1100 px and up), like Chirality Pilot. Shape School and the Drop Zone open on a night-sky launch pad: the next lesson or level with one Start button, its molecule spinning in 3-D, a progress ring, a route of every level (stars on each), and a pane with the picked level's molecules. While a molecule is in play the stage fills the left side and a white console on the right holds every control; Reference, Journey and the videos sit in a row below. Phones and screens under 1100 px are unchanged.
- 1.0 (2026-12-16): First version. No art yet: see ART-BRIEF.md. The game draws its own logo and shows emoji on the tiles until the pictures arrive.
