# Lessons horn generator (mobile-portrait landing)

Source of the generated SVG block in `public/index.html` (the Lessons wedge, stripe, bristle lines, stars and lettering).
`build4.mjs` writes `wedge.txt` and `lessons.txt`; `ins.sh` inserts them into `public/index.html`. Both still point at the scratchpad paths they were written for, so edit those paths before rerunning.
Run: `DX=6 AMP=1.125 node build4.mjs 248 17` (the last number is the star count; 17 gives star spacing 8.67 against Journey's 8.68).
Knobs: `GT`/`GB` (stripe share of the wedge interior, 0.225 each side), `PHI`, `FLD`, `FRD` (bristle fan), `DX` (stripe shift), `AMP` (divider wobble).
`pts.mjs` holds the control points of the two cream lines, traced from the owner's red strokes.
