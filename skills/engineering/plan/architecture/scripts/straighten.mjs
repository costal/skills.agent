#!/usr/bin/env node
// Gives detouring edges the sides that face each other, and arrows drawn along one line a lane each.
// Archify plans each edge on its own and, where the middle of the map is busy, sends one around a
// frame or along a border although open space lies between its boxes, or along a stretch another
// arrow already runs, where the two read as one line. For each detour the layout measure names,
// longest first, this tries the direct sides (facing, or one turn either way) and drops the edge's
// label and route pins, which hold it to its old path; a two-way pair changes together, so its arrows
// stay parallel. For each pair of arrows on one line, it tries each arrow on the direct sides, and
// with its shared middle stretch moved aside into a lane of its own (`via`). Archify
// routes the tries eight at a time, each with its labels placed by the label fixer; a try stands only
// when the routed map scores better, with no new error and no larger canvas. Sides set this way keep
// archify's separate ports on a shared side.
// Usage: node straighten.mjs --diagram <candidate.json> --repo-root <repo>
import { execFile } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { measure, PINS, routeAsync, sharedSegments } from "./measure.mjs";

const { values: args } = parseArgs({
  options: { diagram: { type: "string" }, "repo-root": { type: "string" } },
});
for (const name of ["diagram", "repo-root"]) {
  if (!args[name]) {
    console.error(`--${name} is required`);
    process.exit(2);
  }
}

// Tries archify routes at once, each about a second and a core and a half.
const BATCH = 8;
// Problems (arrows on one line, then detours) tried per round.
const PROBLEMS_PER_ROUND = 4;
// How far aside a shared stretch is tried, either way: past archify's port spacing, so the lanes read apart.
const LANE_SHIFTS = [16, 32, 48];
// The pass stops after this long, or when a round keeps nothing.
const BUDGET_MS = 3 * 60 * 1000;

let candidate = JSON.parse(readFileSync(args.diagram, "utf8"));
const trialPath = (slot) => `${args.diagram}.straighten-${slot}.json`;

const fixLabels = join(dirname(fileURLToPath(import.meta.url)), "fix-labels.mjs");

/**
 * Archify's routes of `trial` once the label fixer has placed its labels, measured, with the trial as
 * placed. A placed label holds its spot and archify routes other edges around it, so a try is judged
 * with its labels where they will stay.
 */
async function routed(trial, slot) {
  writeFileSync(trialPath(slot), JSON.stringify(trial));
  // The fixer exits non-zero when errors remain; the measure below reports them.
  await new Promise((resolve) => execFile(process.execPath, [fixLabels, "--diagram", trialPath(slot), "--repo-root", args["repo-root"]], resolve));
  const settled = JSON.parse(readFileSync(trialPath(slot), "utf8"));
  const layout = await routeAsync(trialPath(slot), args["repo-root"]);
  const report = measure(layout);
  return { ...report, layout, settled, blocking: report.errors.length };
}

const center = (c) => [c.pos[0] + c.size[0] / 2, c.pos[1] + c.size[1] / 2];
const overlap = (a0, a1, b0, b1) => Math.min(a1, b1) - Math.max(a0, b0);

/** The side pairs that take an edge from `a` to `b` the short way: facing where their spans meet, else either single turn. */
function directSides(a, b) {
  const [[ax, ay], [bx, by]] = [center(a), center(b)];
  const across = bx > ax ? ["right", "left"] : ["left", "right"];
  const down = by > ay ? ["bottom", "top"] : ["top", "bottom"];
  const options = [];
  if (overlap(a.pos[1], a.pos[1] + a.size[1], b.pos[1], b.pos[1] + b.size[1]) > 0) options.push(across);
  if (overlap(a.pos[0], a.pos[0] + a.size[0], b.pos[0], b.pos[0] + b.size[0]) > 0) options.push(down);
  if (options.length === 0) options.push(across, down, [across[0], down[1]], [down[0], across[1]]);
  return options;
}

/** `candidate` with edge `index` (and the other arrow of its pair) given `sides` and freed of its pins. */
function withSides(index, [fromSide, toSide]) {
  const trial = structuredClone(candidate);
  const edge = trial.connections[index];
  const back = trial.connections.find((e) => e.from === edge.to && e.to === edge.from);
  for (const k of PINS) delete edge[k];
  Object.assign(edge, { fromSide, toSide });
  if (back) {
    for (const k of PINS) delete back[k];
    Object.assign(back, { fromSide: toSide, toSide: fromSide });
  }
  return trial;
}

/** The side of `box` that `port` sits on, and the middle of that side. */
function sideAt(box, [x, y]) {
  const [left, top] = box.pos;
  const [right, bottom] = [left + box.size[0], top + box.size[1]];
  const side = [["left", Math.abs(x - left)], ["right", Math.abs(x - right)], ["top", Math.abs(y - top)], ["bottom", Math.abs(y - bottom)]].sort((a, b) => a[1] - b[1])[0][0];
  const middle = { left: [left, top + box.size[1] / 2], right: [right, top + box.size[1] / 2], top: [left + box.size[0] / 2, top], bottom: [left + box.size[0] / 2, bottom] }[side];
  return { side, middle };
}

/**
 * `candidate` with edge `index` routed through `points` (its routed points, endpoints included) with
 * segment `segment` moved `shift` px aside; null when that segment leaves or enters a box. Archify
 * spreads no ports for an edge with `via`: it meets each box at the middle of its side, so the bends
 * next to the ends are brought level with those middles.
 */
function withLane(index, points, segment, shift) {
  if (segment === 0 || segment === points.length - 2) return null;
  const [p, q] = [points[segment], points[segment + 1]];
  const axis = p[1] === q[1] ? 1 : 0;
  const via = points.slice(1, -1).map((point, n) => {
    const moved = [...point];
    if (n + 1 === segment || n + 1 === segment + 1) moved[axis] += shift;
    return moved;
  });
  const trial = structuredClone(candidate);
  const edge = trial.connections[index];
  const boxes = new Map(trial.components.map((c) => [c.id, c]));
  const start = sideAt(boxes.get(edge.from), points[0]);
  const end = sideAt(boxes.get(edge.to), points.at(-1));
  const level = (bend, { side, middle }) => {
    // A port on a left or right side leaves sideways, so the bend shares its height; top or bottom, its x.
    if (side === "left" || side === "right") bend[1] = middle[1];
    else bend[0] = middle[0];
  };
  level(via[0], start);
  level(via.at(-1), end);
  for (const k of PINS) delete edge[k];
  Object.assign(edge, { fromSide: start.side, toSide: end.side, via });
  return trial;
}

/** The tries for one problem the measure names: a detour's direct sides; for two arrows on one line, each arrow's direct sides and lanes. */
function triesFor(problem, report, boxes) {
  const tries = [];
  const sides = (index) => {
    const edge = candidate.connections[index];
    for (const pair of directSides(boxes.get(edge.from), boxes.get(edge.to))) {
      if (edge.fromSide === pair[0] && edge.toSide === pair[1]) continue;
      tries.push({ key: `${edge.from}>${edge.to}:${pair.join("-")}`, trial: () => withSides(index, pair) });
    }
  };
  if (problem.detour !== undefined) {
    sides(problem.detour);
    return tries;
  }
  const [i, k] = problem.shared;
  const [a, b] = [report.layout.connections[i].points, report.layout.connections[k].points];
  const segments = sharedSegments(a, b);
  for (const [index, points, segment] of [[i, a, segments?.[0]], [k, b, segments?.[1]]]) {
    sides(index);
    if (segment === undefined) continue;
    const edge = candidate.connections[index];
    for (const shift of LANE_SHIFTS.flatMap((d) => [d, -d])) {
      tries.push({ key: `${edge.from}>${edge.to}:lane ${shift}`, trial: () => withLane(index, points, segment, shift) });
    }
  }
  return tries;
}

const onCanvas = (r, start) => r.canvas[0] <= start.canvas[0] && r.canvas[1] <= start.canvas[1];
const describe = (s) =>
  `score ${s.score} (${s.crossings} crossings, ${s.detours.length} detours, ${s.sharedLines.length} arrows sharing a line, ${s.turns} turns, ${s.blocking} error(s))`;
/**
 * The problems a report names, in the order they are tried: arrows on one line first, since the
 * reader cannot tell them apart at all, then detours, longest first.
 */
const problemsOf = (report) => [...report.sharedLines.map((shared) => ({ shared })), ...report.detours.map((d) => ({ detour: d.index }))];

const began = Date.now();
try {
  const byId = (trial) => new Map(trial.components.map((c) => [c.id, c]));
  const start = await routed(candidate, 0);
  candidate = start.settled;
  let current = start;
  console.log(`start: ${describe(current)}`);
  const tried = new Set();
  // Problems a round could not fix are passed over for the next ones.
  let offset = 0;
  for (let rounds = 1; Date.now() - began < BUDGET_MS && offset < problemsOf(current).length; rounds++) {
    const boxes = byId(candidate);
    const tries = [];
    for (const problem of problemsOf(current).slice(offset, offset + PROBLEMS_PER_ROUND)) {
      for (const { key, trial } of triesFor(problem, current, boxes)) {
        if (tried.has(key)) continue;
        tried.add(key);
        const built = trial();
        if (built) tries.push({ key, trial: built });
      }
    }
    let kept = null;
    for (let i = 0; i < tries.length; i += BATCH) {
      const batch = tries.slice(i, i + BATCH);
      const reports = await Promise.all(batch.map((t, slot) => routed(t.trial, slot)));
      reports.forEach((report, j) => {
        const best = kept?.report ?? current;
        if (onCanvas(report, start) && report.blocking <= current.blocking && report.score < best.score) {
          kept = { ...batch[j], report };
        }
      });
    }
    if (!kept) {
      offset += PROBLEMS_PER_ROUND;
      continue;
    }
    candidate = kept.report.settled;
    current = kept.report;
    offset = 0;
    tried.clear();
    console.log(`round ${rounds}: ${kept.key}: ${describe(current)}`);
  }
  writeFileSync(args.diagram, `${JSON.stringify(candidate, null, 2)}\n`);
  console.log(`end after ${Math.round((Date.now() - began) / 1000)}s: ${describe(current)}`);
} finally {
  for (let slot = 0; slot < BATCH; slot++) rmSync(trialPath(slot), { force: true });
}
