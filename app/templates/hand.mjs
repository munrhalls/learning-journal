// Mobile-portrait mocks that are SVG drawings (journal, journey, time) have no markup or CSS to reuse.
// The markup comes from the tablet-portrait mock; this file holds the hand-written CSS read off the drawings.
import { registerHand } from "../builder/mocks.mjs";

registerHand("journal-long", { source: "tab-journal-long", css: "" });
registerHand("journey", { source: "tab-journey", css: "" });
registerHand("time", { source: "tab-time", css: "" });
