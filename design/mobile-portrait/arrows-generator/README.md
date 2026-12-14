# Arrow generators (mobile-portrait landing)

Source of the two arrow blocks in `public/index.html` (05-landing-arrows). Each script rewrites one arrow's SVG in place, so run them on the landing as it was at commit 7a3e306 (the Lessons version), `consolidate-arrow.mjs` first, then `decide-arrow.mjs`. Both still point at the paths they were written for, so edit those paths before rerunning.
- `consolidate-arrow.mjs`: black-on-white shaft, white head on black. Knobs at the top: `W` shaft px (16.25), `FS` letter px (8.2), `HW`/`HL` head width and length (32 / 21), `E_` head push toward the tip, the tail-end y (126.5) that keeps the fade above the Lessons horn, `Ls` per-strip fade lengths.
- `decide-arrow.mjs`: the mirror. Env knobs: `SH` shift along the divider (`9.5,-12.5`), `TRIM` tail trim in px (9), `HW` (27), `HL` (17.8). Same `W`, `FS`, `Ls`.
Both extend the shaft 3 px under the head so no hairline shows, and raise the curve 5% over the original. The head is a rounded triangle: barbs radius 3.25, tip radius 2.44 (`headSVG`), tip lengths 22.4 / 18.9.
