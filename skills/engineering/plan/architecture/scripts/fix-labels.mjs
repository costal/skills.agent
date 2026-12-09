#!/usr/bin/env node
// Moves each edge label archify reports as overlapping a box to the position archify suggests,
// revalidating until no label overlap is left or none of the remaining ones can be placed.
// An arrow of a two-way pair never takes `labelAt`: archify gives an edge with `labelAt` no port of
// its own, so the pair's two arrows would be drawn on one line. Its label is placed by its offset
// from where archify draws it (`labelDx` / `labelDy`), and a pair whose boxes face each other gets
// the facing sides, so archify keeps both arrows straight, side by side. Existing `labelAt` pins on
// pairs are converted the same way.
// Usage: node fix-labels.mjs --diagram <candidate.json> --repo-root <repo>
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const { values: args } = parseArgs({
  options: { diagram: { type: "string" }, "repo-root": { type: "string" } },
});
for (const name of ["diagram", "repo-root"]) {
  if (!args[name]) {
    console.error(`--${name} is required`);
    process.exit(2);
  }
}

const archify = join(dirname(fileURLToPath(import.meta.url)), "../../archify/bin/archify.mjs");
const OVERLAP = /Label "([^"]+)" overlaps .*?label rect: \[(\d+), (\d+), (\d+), (\d+)\].*?set labelAt \[(\d+), (\d+)\]/s;
// A label on a region's title rail comes with no suggested spot: it is slid along its edge, nearest first.
const ON_TITLE = /Boundary label "[^"]+" overlaps connection label "([^"]+)"/;
const SLIDES = [[0, 28], [0, -28], [0, 56], [0, -56], [70, 0], [-70, 0]];
// Rounds of moving labels off other labels; each label moves at most this many times.
const LABEL_PASSES = 3;
// A frame title's box: its text at this width per character, its padding and height.
const [TITLE_CHAR, TITLE_PAD, TITLE_HEIGHT] = [6.5, 24, 22];

/** Archify's routed layout and diagnostics; a rejected candidate still prints both. */
const validate = () => {
  try {
    return JSON.parse(
      execFileSync(
        process.execPath,
        [archify, "validate", "architecture", args.diagram, "--layout-json", "--repo-root", args["repo-root"]],
        { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
      ),
    );
  } catch (error) {
    // A candidate archify rejects before layout (a schema error) prints no layout to read.
    try {
      return JSON.parse(String(error.stdout));
    } catch {
      console.error(String(error.stderr || error.message).slice(0, 2000));
      process.exit(2);
    }
  }
};

const errors = (layout) => (layout.diagnostics ?? []).filter((d) => d.severity === "error");
const sameEdge = (a, b) => a.from === b.from && a.to === b.to && a.label === b.label;
const paired = (candidate, edge) => candidate.connections.some((o) => o.from === edge.to && o.to === edge.from);
const save = (candidate) => writeFileSync(args.diagram, `${JSON.stringify(candidate, null, 2)}\n`);

/** Sets each edge's label at its target point: an arrow of a pair by offset, any other by `labelAt`. */
const placeLabels = (candidate, targets) => {
  const offsets = new Map();
  for (const [edge, point] of targets) {
    if (paired(candidate, edge)) offsets.set(edge, point);
    else edge.labelAt = point;
  }
  if (offsets.size > 0) {
    // The offset is from where archify draws the label with none, read with a zero offset set.
    for (const edge of offsets.keys()) {
      delete edge.labelAt;
      edge.labelDx = 0;
      edge.labelDy = 0;
    }
    save(candidate);
    const drawn = validate().connections ?? [];
    for (const [edge, [x, y]] of offsets) {
      const base = drawn.find((c) => sameEdge(c, edge))?.labelAt;
      if (!base) continue;
      edge.labelDx = Math.round(x - base[0]);
      edge.labelDy = Math.round(y - base[1]);
    }
  }
  save(candidate);
};

{
  // Pairs first: facing sides where the boxes face each other, and offsets for pinned labels.
  const candidate = JSON.parse(readFileSync(args.diagram, "utf8"));
  const boxes = new Map(candidate.components.map((c) => [c.id, c]));
  const span = (c, axis) => [c.pos[axis], c.pos[axis] + c.size[axis]];
  const meet = ([a0, a1], [b0, b1]) => Math.min(a1, b1) > Math.max(a0, b0);
  for (const edge of candidate.connections) {
    if (!paired(candidate, edge) || edge.fromSide || edge.toSide || edge.via) continue;
    const [a, b] = [boxes.get(edge.from), boxes.get(edge.to)];
    if (meet(span(a, 0), span(b, 0))) {
      Object.assign(edge, a.pos[1] < b.pos[1] ? { fromSide: "bottom", toSide: "top" } : { fromSide: "top", toSide: "bottom" });
    } else if (meet(span(a, 1), span(b, 1))) {
      Object.assign(edge, a.pos[0] < b.pos[0] ? { fromSide: "right", toSide: "left" } : { fromSide: "left", toSide: "right" });
    }
  }
  const pinned = new Map(candidate.connections.filter((e) => e.labelAt && paired(candidate, e)).map((e) => [e, e.labelAt]));
  placeLabels(candidate, pinned);
  if (pinned.size > 0) console.log(`placed ${pinned.size} label(s) on two-way pairs by offset`);
}

const meets = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
const GAP = 4;
const grown = (r) => ({ x: r.x - GAP, y: r.y - GAP, width: r.width + 2 * GAP, height: r.height + 2 * GAP });
// Spots tried along a route, this far apart.
const STEP = 4;
// A label farther than this from its own route reads as another arrow's.
const OFF_ROUTE = 12;
// A label longer than its route has no spot on it: it may sit beside it, where its route is still the
// nearest and no farther than this.
const OWN_REACH = 40;

/** Distance from a point to a route's polyline. */
const fromRoute = ([x, y], points) =>
  Math.min(
    ...points.slice(1).map((q, i) => {
      const p = points[i];
      const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
      const t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(x - p[0] - t * dx, y - p[1] - t * dy);
    }),
  );

/** Whether a label at `point`, off `routed`'s route, still reads as its own: its route the nearest of all, and within reach. */
const readsAsOwn = (point, routed, layout) => {
  const own = fromRoute(point, routed.points);
  return own <= OWN_REACH && (layout.connections ?? []).every((c) => c === routed || !c.points || fromRoute(point, c.points) >= own);
};

/**
 * The point along `routed`'s own route, nearest `near`, where a `width` × `height` label clears every
 * other label, every box and frame title, and stays on the canvas.
 */
function spotOnRoute(layout, routed, [width, height], near, others) {
  const [canvasWidth, canvasHeight] = layout.viewBox;
  // A frame's title sits on its top edge, as wide as its text.
  const titles = (layout.boundaries ?? []).map((b) => grown({ x: b.x, y: b.y - TITLE_HEIGHT / 2, width: (b.label ?? "").length * TITLE_CHAR + TITLE_PAD, height: TITLE_HEIGHT }));
  return routed.points
    .slice(1)
    .flatMap((q, i) => {
      const p = routed.points[i];
      const steps = Math.max(1, Math.floor(Math.hypot(q[0] - p[0], q[1] - p[1]) / STEP));
      return Array.from({ length: steps + 1 }, (_, n) => [p[0] + ((q[0] - p[0]) * n) / steps, p[1] + ((q[1] - p[1]) * n) / steps]);
    })
    .map(([x, y]) => [Math.round(x), Math.round(y)])
    .sort((a, b) => Math.hypot(a[0] - near[0], a[1] - near[1]) - Math.hypot(b[0] - near[0], b[1] - near[1]))
    .find(([x, y]) => {
      const rect = { x: x - width / 2, y: y - height / 2, width, height };
      return (
        rect.x >= 0 && rect.y >= 0 && rect.x + rect.width <= canvasWidth && rect.y + rect.height <= canvasHeight &&
        !others.some((o) => meets(o, rect)) &&
        !(layout.components ?? []).some((c) => meets(grown(c), rect)) &&
        !titles.some((t) => meets(t, rect))
      );
    });
}

const slid = new Map();
const origins = new Map();
/** Moves every label archify reports over a box or a frame title, until none is left or none can move. */
function fixErrors() {
  let seen = new Set();
  for (;;) {
    const layout = validate();
    const overlaps = errors(layout).flatMap((d) => {
      const m = OVERLAP.exec(d.message ?? "");
      // Archify suggests a spot below and one above; both are kept, in its order.
      const to = [...(d.message ?? "").matchAll(/set labelAt \[(\d+), (\d+)\]/g)].map((s) => [+s[1], +s[2]]);
      return m ? [{ message: d.message, label: m[1], center: [+m[2] + +m[4] / 2, +m[3] + +m[5] / 2], to }] : [];
    });
    const fresh = overlaps.filter((o) => !seen.has(o.message));
    const onTitle = errors(layout).flatMap((d) => {
      const m = ON_TITLE.exec(d.message ?? "");
      return m && (slid.get(m[1]) ?? 0) < SLIDES.length ? [m[1]] : [];
    });
    if (fresh.length === 0 && onTitle.length === 0) break;
    seen = new Set(overlaps.map((o) => o.message));

    const candidate = JSON.parse(readFileSync(args.diagram, "utf8"));
    const targets = new Map();
    for (const label of new Set(onTitle)) {
      const routed = (layout.connections ?? []).find((c) => c.label === label && c.labelAt);
      const edge = routed && candidate.connections.find((c) => sameEdge(c, routed));
      const tries = slid.get(label) ?? 0;
      slid.set(label, tries + 1);
      if (!edge) continue;
      // Each slide starts from where archify drew the label before any slide.
      const origin = origins.get(label) ?? routed.labelAt;
      origins.set(label, origin);
      targets.set(edge, [Math.round(origin[0] + SLIDES[tries][0]), Math.round(origin[1] + SLIDES[tries][1])]);
    }
    for (const overlap of fresh) {
      // Several edges can share a label; the one archify drew nearest the reported rect is meant.
      const routed = (layout.connections ?? [])
        .filter((c) => c.label === overlap.label && c.labelAt)
        .sort((a, b) => Math.hypot(a.labelAt[0] - overlap.center[0], a.labelAt[1] - overlap.center[1]) -
          Math.hypot(b.labelAt[0] - overlap.center[0], b.labelAt[1] - overlap.center[1]))[0];
      const edge = routed && candidate.connections.find((c) => sameEdge(c, routed));
      if (!edge) continue;
      const onRoute = overlap.to.find((point) => fromRoute(point, routed.points) <= OFF_ROUTE);
      if (onRoute) {
        targets.set(edge, onRoute);
        continue;
      }
      // Archify's suggestions are off this edge's route: the nearest clear point on it instead, or a
      // suggestion after all when no point on the route is clear and the label still reads as its own.
      const drawn = (layout.labels ?? []).find((l) => l.text === routed.label && l.labelAt?.[0] === routed.labelAt[0] && l.labelAt?.[1] === routed.labelAt[1]);
      const others = (layout.labels ?? []).filter((l) => l !== drawn).map(grown);
      const spot = drawn && spotOnRoute(layout, routed, [drawn.width, drawn.height], routed.labelAt, others);
      const beside = overlap.to.find((point) => readsAsOwn(point, routed, layout));
      if (spot ?? beside) targets.set(edge, spot ?? beside);
    }
    placeLabels(candidate, targets);
    console.log(`moved ${fresh.length + new Set(onTitle).size} label(s)`);
  }
}

{
  // A label already pinned off its own route goes back onto it, nearest its route's middle.
  const layout = validate();
  const candidate = JSON.parse(readFileSync(args.diagram, "utf8"));
  const targets = new Map();
  for (const routed of layout.connections ?? []) {
    if (!routed.labelAt || !routed.points || fromRoute(routed.labelAt, routed.points) <= OFF_ROUTE || readsAsOwn(routed.labelAt, routed, layout)) continue;
    const edge = candidate.connections.find((c) => sameEdge(c, routed));
    const drawn = (layout.labels ?? []).find((l) => l.text === routed.label && l.labelAt?.[0] === routed.labelAt[0] && l.labelAt?.[1] === routed.labelAt[1]);
    if (!edge || !drawn) continue;
    const middle = routed.points[Math.floor(routed.points.length / 2)];
    const others = (layout.labels ?? []).filter((l) => l !== drawn).map(grown);
    const spot = spotOnRoute(layout, routed, [drawn.width, drawn.height], middle, others);
    if (spot) targets.set(edge, spot);
  }
  if (targets.size > 0) {
    placeLabels(candidate, targets);
    console.log(`moved ${targets.size} label(s) back onto their own routes`);
  }
}

fixErrors();

// Labels on top of labels: archify's standard profile accepts them, a reader cannot. One label of
// each such pair moves to the nearest point along its own route where it clears every other label
// and box and stays on the canvas.
const restacked = new Map();
for (let pass = 0; pass < LABEL_PASSES; pass++) {
  const layout = validate();
  const labels = layout.labels ?? [];
  const stacked = [];
  for (let i = 0; i < labels.length; i++) {
    for (let k = i + 1; k < labels.length; k++) if (meets(labels[i], labels[k])) stacked.push([labels[i], labels[k]]);
  }
  if (stacked.length === 0) break;
  const candidate = JSON.parse(readFileSync(args.diagram, "utf8"));
  const targets = new Map();
  for (const pair of stacked) {
    // The label moved fewer times so far goes; a label moves at most LABEL_PASSES times.
    const label = pair.sort((a, b) => (restacked.get(a.text) ?? 0) - (restacked.get(b.text) ?? 0))[0];
    const routed = (layout.connections ?? []).find((c) => c.label === label.text && c.labelAt?.[0] === label.labelAt[0] && c.labelAt?.[1] === label.labelAt[1]);
    const edge = routed && candidate.connections.find((c) => sameEdge(c, routed));
    if (!edge || targets.has(edge)) continue;
    const others = labels.filter((l) => l !== label).map(grown);
    const spot = spotOnRoute(layout, routed, [label.width, label.height], label.labelAt, others);
    if (!spot) continue;
    restacked.set(label.text, (restacked.get(label.text) ?? 0) + 1);
    targets.set(edge, spot);
  }
  if (targets.size === 0) break;
  placeLabels(candidate, targets);
  console.log(`moved ${targets.size} label(s) off other labels`);
}

// A label moved off another can land on a box archify then reports.
fixErrors();

const left = errors(validate());
for (const d of left) console.log(`${d.code}: ${(d.message ?? "").split("\n")[0]}`);
console.log(left.length === 0 ? "no layout errors left" : `${left.length} error(s) left for the author`);
process.exit(left.length === 0 ? 0 : 1);
