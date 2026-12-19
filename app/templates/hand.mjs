// Mobile-portrait mocks that are SVG drawings (journal, journey, time) have no markup or CSS to reuse.
// The markup comes from the tablet-portrait mock; this file holds the hand-written CSS read off the drawings
// (the drawings use 12px side margins, a 36px bar, a 20px heading and a 50px / 40px row pitch).
import { registerHand } from "../builder/mocks.mjs";

const STRIP = [
  "html,body{margin:0;height:100%;font-family:sans-serif;overflow:hidden;background:#000;color:#f5e6c8}",
  "#h{position:absolute;left:12px;right:12px;top:0;height:36px;display:flex;align-items:center;gap:6px;font-size:11px}#h span:first-of-type{opacity:.7}.ic{margin-left:auto}",
  "h1{position:absolute;left:12px;right:12px;top:44px;margin:0;padding-bottom:10px;border-bottom:1.5px solid #f5e6c8;font-size:20px;line-height:26px;color:#ffb000}",
  "#c{position:absolute;left:12px;right:12px;top:90px;bottom:0;overflow:hidden}",
  ".r{padding:0}",
  ".m,.d{font-size:10px;line-height:14px;opacity:.6}.t{font-size:14px;line-height:18px;color:#ffb000}",
  ".k{position:relative;height:50px;padding-left:32px;box-sizing:border-box;padding-top:2px}",
  "#c svg{position:absolute;left:0;top:0;transform-origin:0 0;transform:scale(.633)}",
].join("\n");

const JOURNAL = [
  "html,body{margin:0;height:100%;font-family:sans-serif;overflow:hidden;background:#fff;color:#000}",
  "#b{position:absolute;left:12px;right:12px;top:0;height:36px;display:flex;align-items:center;gap:6px;font-size:11px;color:#555}.s{margin-left:auto}",
  "h1{position:absolute;left:12px;right:12px;top:44px;margin:0;padding-bottom:10px;border-bottom:1.5px solid #f5e6c8;font-size:20px;line-height:26px;color:#000}",
  "#c{position:absolute;left:12px;right:12px;top:82px;bottom:0;overflow:hidden}",
  ".m{height:32px;display:flex;align-items:center;font-size:14px;font-weight:bold}.m .c{margin-left:auto;font-weight:normal;font-size:12px;color:#666;margin-right:8px}.m .a{margin-left:auto;font-weight:normal;font-size:11px;color:#666;margin-right:8px}.m svg{flex:none;width:16px;height:16px}",
  ".e{height:40px;display:flex;flex-direction:column;justify-content:center;font-size:13px;line-height:16px}.e small{font-size:10px;color:#666;line-height:14px}",
  ".pin{border-bottom:1.5px solid #f5e6c8;margin-bottom:4px}.sp{border-top:1.5px solid #f5e6c8;margin:6px 0}",
].join("\n");

registerHand("journal-long", { source: "tab-journal-long", css: JOURNAL });
registerHand("journey", { source: "tab-journey", css: STRIP });
registerHand("time", { source: "tab-time", css: STRIP });
