// The Journey / Time strip: a white hand-flowed vertical line with one amber dot per row. The mock draws it for a
// fixed number of rows; this redraws it for any number by continuing the mock's own wave (fitted from its points).

import { clone, queryAll, parentOf } from "../builder/dom.mjs";

function parsePoints(polyline) {
  return polyline.attrs.points
    .trim()
    .split(/\s+/)
    .map((pair) => pair.split(",").map(Number));
}

function fit(points, file) {
  let max = points[0];
  let min = points[0];
  for (const p of points) {
    if (p[0] > max[0]) max = p;
    if (p[0] < min[0]) min = p;
  }
  const half = Math.abs(min[1] - max[1]);
  if (half < 10 || max[0] === min[0]) {
    throw new Error(`design mock public/${file}: cannot fit the strip wave (no clear peak and trough)`);
  }
  return { centre: (max[0] + min[0]) / 2, amp: (max[0] - min[0]) / 2, peakY: max[1], period: 2 * half };
}

const wave = ({ centre, amp, peakY, period }, y) => centre + amp * Math.cos((2 * Math.PI * (y - peakY)) / period);

export function regenerateStrip(dom, rowCount, file) {
  const svg = queryAll(dom, "svg").find((s) => queryAll(s, "polyline").length > 0);
  if (!svg) throw new Error(`design mock public/${file}: no strip (polyline) found`);
  const parent = parentOf(dom, svg);
  if (rowCount === 0) {
    parent.children = parent.children.filter((c) => c !== svg);
    return;
  }
  const polyline = queryAll(svg, "polyline")[0];
  const dots = queryAll(svg, "circle");
  if (dots.length < 2) throw new Error(`design mock public/${file}: strip needs at least two dots to read its pitch`);
  const points = parsePoints(polyline);
  const model = fit(points, file);
  const first = Number(dots[0].attrs.cy);
  const pitch = Number(dots[1].attrs.cy) - first;
  const lastMockY = points[points.length - 1][1];
  const tail = lastMockY - Number(dots[dots.length - 1].attrs.cy);
  const lastY = first + (rowCount - 1) * pitch + tail;
  const startY = points[0][1];

  const out = points.filter((p) => p[1] <= lastY);
  for (let y = lastMockY + (points[1][1] - points[0][1]); y <= lastY; y += points[1][1] - points[0][1]) {
    out.push([wave(model, y), y]);
  }
  polyline.attrs.points = out.map(([x, y]) => `${x.toFixed(1)},${y}`).join(" ");

  const template = dots[0];
  const made = [];
  for (let i = 0; i < rowCount; i++) {
    const dot = clone(template);
    const cy = first + i * pitch;
    dot.attrs.cy = String(cy);
    dot.attrs.cx = wave(model, cy).toFixed(1);
    made.push(dot);
  }
  svg.children = [...svg.children.filter((c) => !dots.includes(c)), ...made];

  const mockHeight = Number(svg.attrs.height);
  const height = mockHeight + (rowCount - dots.length) * pitch;
  svg.attrs.height = String(height);
  if (svg.attrs.viewBox) {
    const vb = svg.attrs.viewBox.split(/\s+/);
    vb[3] = String(height);
    svg.attrs.viewBox = vb.join(" ");
  }
  void startY;
}
