// Measures how an architecture map's edges are organized, from archify's own routed layout:
// crossings, turns, turns on the main path, two-way pairs that bend or cross, edges over two turns, and archify's errors.
import { execFile, execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// At most this many turns, and only around a box that cannot move.
export const MAX_TURNS = 2;
// Label placement is the label fixer's job, run after the scripts that move boxes.
export const LABEL_ERROR = /^(Label|Boundary label) "/;
// Pins that name a side, a bend or a label spot hold for a box's old place, not its new one.
export const PINS = ["fromSide", "toSide", "via", "route", "channelX", "channelY", "labelAt", "labelDx", "labelDy", "labelSegment"];
// A two-way pair that is not two straight parallel arrows breaks a rule the reader leans on to
// tell a conversation from two separate flows; it costs more than one crossing.
export const PAIR_COST = 3;
// Arrows closer than this read as one line with two heads.
const PAIR_GAP = 6;
// A stretch this long, shared by two arrows, reads as one line.
const SHARED_RUN = 8;
// Extra length a route may take to clear a port or a label; past it the route is a detour.
const DETOUR_MIN = 60;
// Detour length that costs as much as one crossing.
const DETOUR_UNIT = 100;
// The main path: the edges archify draws bold.
const MAIN_PATH = "emphasis";
// Intersections this close to a segment's end are a shared port, not a crossing.
const END_MARGIN = 0.01;

/**
 * The first stretch two routes (point lists) run along together, as the index of its segment in
 * each; null when they share none. Such a stretch reads as one line with two heads.
 */
export function sharedSegments(a, b) {
  for (let i = 1; i < a.length; i++) {
    for (let k = 1; k < b.length; k++) {
      const [p1, p2, q1, q2] = [a[i - 1], a[i], b[k - 1], b[k]];
      const flat = (u, v) => u[1] === v[1];
      if (flat(p1, p2) !== flat(q1, q2)) continue;
      const axis = flat(p1, p2) ? 1 : 0;
      if (Math.abs(p1[axis] - q1[axis]) >= PAIR_GAP) continue;
      const along = 1 - axis;
      const run = Math.min(Math.max(p1[along], p2[along]), Math.max(q1[along], q2[along])) - Math.max(Math.min(p1[along], p2[along]), Math.min(q1[along], q2[along]));
      if (run >= SHARED_RUN) return [i - 1, k - 1];
    }
  }
  return null;
}

const archify = join(dirname(fileURLToPath(import.meta.url)), "../../archify/bin/archify.mjs");

const validateArgs = (path, repoRoot) => [archify, "validate", "architecture", path, "--layout-json", "--repo-root", repoRoot];
const MAX_BUFFER = 64 * 1024 * 1024;

/** A rejected candidate's output: its routes when archify drew any, else the failure. */
const rejected = (error) => {
  try {
    const layout = JSON.parse(String(error.stdout));
    if (layout.connections) return layout;
    throw new Error(JSON.stringify(layout.diagnostics ?? layout.error).slice(0, 2000));
  } catch (cause) {
    throw new Error(`archify validate failed: ${String(error.stdout || error.message).slice(0, 2000)}`, { cause });
  }
};

/** Archify's routed layout of the candidate at `path`; a rejected candidate still has its routes. */
export function route(path, repoRoot) {
  try {
    return JSON.parse(execFileSync(process.execPath, validateArgs(path, repoRoot), { encoding: "utf8", maxBuffer: MAX_BUFFER }));
  } catch (error) {
    return rejected(error);
  }
}

/** `route` without blocking, so several layouts can be routed at once. */
export function routeAsync(path, repoRoot) {
  return new Promise((resolve, reject) => {
    execFile(process.execPath, validateArgs(path, repoRoot), { encoding: "utf8", maxBuffer: MAX_BUFFER }, (error, stdout) => {
      try {
        resolve(error ? rejected({ stdout, message: error.message }) : JSON.parse(stdout));
      } catch (failure) {
        reject(failure);
      }
    });
  });
}

/** The route's corners: its points without those that continue a straight run. */
const corners = (points) =>
  points.filter((p, i) => {
    if (i === 0 || i === points.length - 1) return true;
    const [a, b] = [points[i - 1], points[i + 1]];
    return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]);
  });

const intersect = ([[x1, y1], [x2, y2]], [[x3, y3], [x4, y4]]) => {
  const d = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3);
  if (d === 0) return false;
  const t = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / d;
  const u = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / d;
  const inside = (v) => v > END_MARGIN && v < 1 - END_MARGIN;
  return inside(t) && inside(u);
};

/** The organization of a routed layout: its problems, and one number to compare layouts by. */
export function measure(layout) {
  const errors = (layout.diagnostics ?? [])
    .filter((d) => d.severity !== "warning")
    .map((d) => ({ code: d.code, message: (d.message ?? "").replace(/^\[[^\]]*\]\s*/, "").slice(0, 240) }));

  const routes = layout.connections.map((c) => {
    const points = corners(c.points);
    return { ...c, key: `${c.from}>${c.to}`, turns: points.length - 2, segments: points.slice(1).map((p, i) => [points[i], p]) };
  });
  const crosses = (a, b) => a.segments.some((s) => b.segments.some((z) => intersect(s, z)));

  const crossings = [];
  for (let i = 0; i < routes.length; i++) {
    for (let k = i + 1; k < routes.length; k++) {
      if (crosses(routes[i], routes[k])) crossings.push([routes[i].key, routes[k].key]);
    }
  }

  // A frame drawn around a box that is not its member, or over a region it does not contain,
  // tells the reader something false; archify draws it without complaint.
  const meets = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  const frames = layout.boundaries ?? [];
  for (const frame of frames) {
    const members = new Set(frame.wraps);
    for (const box of layout.components) {
      if (!members.has(box.id) && meets(frame, box)) {
        errors.push({ code: "frame/encloses-non-member", message: `region "${frame.label}" is drawn around "${box.id}", not its member` });
      }
    }
  }
  for (let i = 0; i < frames.length; i++) {
    for (let k = i + 1; k < frames.length; k++) {
      const [a, b] = [new Set(frames[i].wraps), new Set(frames[k].wraps)];
      const nested = [...a].every((id) => b.has(id)) || [...b].every((id) => a.has(id));
      if (!nested && meets(frames[i], frames[k])) {
        errors.push({ code: "frame/overlap", message: `regions "${frames[i].label}" and "${frames[k].label}" overlap` });
      }
    }
  }

  // Archify's artifact check rejects a slanted segment, which its routed layout still reports: an
  // edge pinned with `via` whose port moved meets that port at a slant.
  for (const r of routes) {
    if (r.segments.some(([p, q]) => p[0] !== q[0] && p[1] !== q[1])) {
      errors.push({ code: "route/slanted-segment", message: `${r.key} has a segment that is neither horizontal nor vertical` });
    }
  }

  const failures = errors.map((d) => `rejected: ${d.code}: ${d.message}`);
  const shareLine = (a, b) => sharedSegments(a.points, b.points) !== null;
  const byKey = new Map(routes.map((r) => [r.key, r]));
  let bentPairs = 0;
  let overTurns = 0;
  for (const r of routes) {
    const back = byKey.get(`${r.to}>${r.from}`);
    if (back && r.from < r.to) {
      const pair = `${r.from} <-> ${r.to}`;
      if (shareLine(r, back)) {
        bentPairs++;
        failures.push(`two-way pair ${pair}: its arrows are drawn over each other; an arrow with \`labelAt\` loses its own port, so place its label with \`labelDx\`/\`labelDy\``);
      }
      if (r.turns > 0 || back.turns > 0) {
        bentPairs++;
        failures.push(`two-way pair ${pair} bends (${r.turns} / ${back.turns} turns): align the two boxes, facing, nothing between`);
      } else {
        const [[a1, a2]] = r.segments;
        const [[b1, b2]] = back.segments;
        const vertical = (p, q) => p[0] === q[0];
        if (vertical(a1, a2) !== vertical(b1, b2)) {
          bentPairs++;
          failures.push(`two-way pair ${pair}: its arrows are not parallel`);
        }
      }
      if (crosses(r, back)) {
        bentPairs++;
        failures.push(`two-way pair ${pair}: its arrows cross each other`);
      }
    }
    if (r.turns > MAX_TURNS) {
      overTurns += r.turns - MAX_TURNS;
      failures.push(`${r.key} takes ${r.turns} turns: move a box so it runs straight or turns once`);
    }
  }

  // An edge longer than the open space between its boxes needs is a detour: around a frame, along a
  // border, out of the way of other routes. Every DETOUR_UNIT of it costs the reader one trace.
  const box = new Map(layout.components.map((b) => [b.id, b]));
  const gap = (a, b) =>
    Math.max(0, Math.abs(a.x + a.width / 2 - (b.x + b.width / 2)) - (a.width + b.width) / 2) +
    Math.max(0, Math.abs(a.y + a.height / 2 - (b.y + b.height / 2)) - (a.height + b.height) / 2);
  const length = (points) => points.slice(1).reduce((sum, p, i) => sum + Math.abs(p[0] - points[i][0]) + Math.abs(p[1] - points[i][1]), 0);
  const detours = layout.connections
    .map((c, index) => ({ index, key: `${c.from}>${c.to}`, extra: Math.round(length(c.points) - gap(box.get(c.from), box.get(c.to))) }))
    .filter((d) => d.extra > DETOUR_MIN)
    .sort((a, b) => b.extra - a.extra);
  const detourCost = Math.round(detours.reduce((sum, d) => sum + d.extra, 0) / DETOUR_UNIT);
  for (const d of detours) failures.push(`${d.key} runs ${d.extra}px beyond the space between its boxes: give it the sides that face each other`);

  // Two arrows that run along one line, or two labels on top of each other, read as one: the reader
  // cannot tell which arrow or label is which. Archify's standard profile rejects neither.
  const overlaps = [];
  const sharedLines = [];
  for (let i = 0; i < routes.length; i++) {
    for (let k = i + 1; k < routes.length; k++) {
      if (!shareLine(routes[i], routes[k])) continue;
      overlaps.push(`${routes[i].key} and ${routes[k].key} run along one line`);
      sharedLines.push([i, k]);
    }
  }
  const labels = layout.labels ?? [];
  for (let i = 0; i < labels.length; i++) {
    for (let k = i + 1; k < labels.length; k++) {
      if (meets(labels[i], labels[k])) overlaps.push(`labels "${labels[i].text}" and "${labels[k].text}" overlap`);
    }
  }
  for (const o of overlaps) failures.push(`${o}: move a box or a label so each has its own line`);

  // A link is the one or two arrows between two boxes; it reads at a glance when every arrow of it
  // runs straight, which archify's router manages for boxes that face each other with nothing between.
  const links = new Map();
  for (const r of routes) {
    const key = [r.from, r.to].sort().join("~");
    links.set(key, (links.get(key) ?? true) && r.turns === 0);
  }
  const bentLinks = [...links].filter(([, straight]) => !straight).map(([key]) => key.split("~"));

  // The main path is read first and runs on one axis; each turn on it costs the reader one trace.
  const mainTurns = routes.filter((r) => r.variant === MAIN_PATH).reduce((sum, r) => sum + r.turns, 0);
  for (const r of routes) if (r.variant === MAIN_PATH && r.turns > 0) failures.push(`main path ${r.key} takes ${r.turns} turns: line its boxes up, nothing between`);

  return {
    boxes: layout.components.length,
    links: links.size,
    straightLinks: links.size - bentLinks.length,
    bentLinks,
    edges: routes.length,
    crossings: crossings.length,
    turns: routes.reduce((sum, r) => sum + r.turns, 0),
    canvas: layout.viewBox,
    errors,
    failures,
    crossingPairs: crossings.map((p) => p.join(" x ")),
    // A crossing, a bent or crossed two-way pair, and a turn past the limit each cost the reader one trace.
    detours,
    length: Math.round(layout.connections.reduce((sum, c) => sum + length(c.points), 0)),
    overlaps,
    // Indices of the connections whose arrows run along one line.
    sharedLines,
    mainTurns,
    score: crossings.length + PAIR_COST * bentPairs + overTurns + detourCost + overlaps.length + mainTurns,
  };
}
