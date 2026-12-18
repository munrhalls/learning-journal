// One design target per viewport. Frames are each target's smallest size (design-loop binding).
// Change breakpoints here only.
export const SIZES = [
  { id: "mobile-portrait", prefix: "", frame: [280, 380], media: "(orientation: portrait) and (max-width: 599.98px)" },
  { id: "tablet-portrait", prefix: "tab-", frame: [600, 960], media: "(orientation: portrait) and (min-width: 600px) and (max-width: 719.98px)" },
  { id: "desktop-portrait", prefix: "desk-", frame: [720, 1280], media: "(orientation: portrait) and (min-width: 720px)" },
  { id: "mobile-landscape", prefix: "land-", frame: [380, 280], media: "(orientation: landscape) and (max-width: 959.98px)" },
  { id: "tablet-landscape", prefix: "tabl-", frame: [960, 600], media: "(orientation: landscape) and (min-width: 960px) and (max-width: 1279.98px)" },
  { id: "desktop-landscape", prefix: "deskl-", frame: [1280, 720], media: "(orientation: landscape) and (min-width: 1280px) and (max-width: 1919.98px)" },
  { id: "large-desktop", prefix: "deskxl-", frame: [1920, 1080], media: "(orientation: landscape) and (min-width: 1920px)" },
];
