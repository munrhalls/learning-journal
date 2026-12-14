# Landing generator (all device sizes)

Builds the landing art of every size from the approved mobile-portrait landing (`../mobile-portrait/01-landing/06-landing-arrows-rounded.png`). The scripts still point at the scratchpad paths they were written for (`orig/` holds each page as it was before, from `git show 7a3e306^:public/<page>`), so edit those paths before rerunning.
- `kit.mjs`: `buildArrow` (thick curved shaft, rounded head, tail fade, word inside; any spine, any seam read from the page's `clipPath K`), `mapFrag` (maps an SVG fragment through an affine map, sizes by a uniform factor, gradients through `gradientTransform`), `mobileSpines` (the two mobile arrow spines).
- `retarget.mjs`: swaps a page's old arrow lines for the arrows, Journey corner and Lessons horn.
- `portrait.mjs`: tablet-portrait and desktop-portrait. Mobile art mapped by (width ratio, height ratio); sizes scale with the divider (12 / 6.5). Tablet decide tail trimmed 14 px to clear the AI row.
- `land.mjs`: mobile-landscape, drawn by hand-picked anchors: Journey wedge at the seam's bottom end (sheared, 0.72 scale), Lessons horn stretched 1.45 wide and 0.8 high so both branch starts sit on the seam, new arrow spines, and the entries list moved 10 px right so the wedge and the decide head clear it.
- `landscape2.mjs`: tablet-landscape, desktop-landscape, large-desktop. Mobile-landscape art mapped by (width ratio, height ratio); sizes scale with the divider (12, 14, 20 over 6.5).
