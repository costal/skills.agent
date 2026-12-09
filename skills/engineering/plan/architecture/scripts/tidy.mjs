#!/usr/bin/env node
// Moves boxes where archify's own route review says they block or crowd an edge, keeping each move
// archify's routes confirm. Archify reviews a candidate that passes, and reports three things this
// acts on: a detour whose corridor a box blocks, a side with more edges than it has ports, and two
// edges that cross. Each becomes a few moves (to a free cell, or a swap with the box there), tried
// one at a time; a move stands only when the routed layout has fewer crossings, bent two-way pairs
// and excess turns, and no frame or route error is added. After each move the label fixer places
// the moved edges' labels, so archify can review the result again.
// Boxes of a size other than the map's common one stay put.
// Usage: node tidy.mjs --diagram <candidate.json> --repo-root <repo>
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { LABEL_ERROR, measure, PINS, route } from "./measure.mjs";

const { values: args } = parseArgs({
  options: { diagram: { type: "string" }, "repo-root": { type: "string" } },
});
for (const name of ["diagram", "repo-root"]) {
  if (!args[name]) {
    console.error(`--${name} is required`);
    process.exit(2);
  }
}

// Cells tried per hint, nearest first; each trial costs one archify run (about a second).
const CELLS_PER_HINT = 2;
// Trials in all, so a run stays near a minute.
const MAX_TRIALS = 45;

const here = dirname(fileURLToPath(import.meta.url));
const archify = join(here, "../../archify/bin/archify.mjs");
const candidate = JSON.parse(readFileSync(args.diagram, "utf8"));
const trialPath = `${args.diagram}.tidy-trial.json`;

const sizeKey = (c) => c.size.join("x");
const counts = new Map();
for (const c of candidate.components) counts.set(sizeKey(c), (counts.get(sizeKey(c)) ?? 0) + 1);
const common = [...counts].sort((a, b) => b[1] - a[1])[0][0];
const isMovable = (c) => sizeKey(c) === common;
const byId = new Map(candidate.components.map((c) => [c.id, c]));
const [width, height] = candidate.components.find(isMovable).size;
const xs = [...new Set(candidate.components.filter(isMovable).map((c) => c.pos[0]))].sort((a, b) => a - b);
const ys = [...new Set(candidate.components.filter(isMovable).map((c) => c.pos[1]))].sort((a, b) => a - b);
const cells = xs.flatMap((x) => ys.map((y) => [x, y]));

const center = (c) => [c.pos[0] + c.size[0] / 2, c.pos[1] + c.size[1] / 2];
const overlaps = (pos, c) =>
  pos[0] < c.pos[0] + c.size[0] && c.pos[0] < pos[0] + width && pos[1] < c.pos[1] + c.size[1] && c.pos[1] < pos[1] + height;
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
/** Which side of `hub` the box at `pos` faces. */
const sideOf = (hub, pos) => {
  const [hx, hy] = center(hub);
  const dx = pos[0] + width / 2 - hx;
  const dy = pos[1] + height / 2 - hy;
  if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? "left" : "right";
  return dy < 0 ? "top" : "bottom";
};

/** The move of `box` to `cell`: there if it is free, a swap with the one box of the common size on it. */
const moveTo = (box, cell) => {
  if (same(box.pos, cell)) return null;
  const there = candidate.components.filter((c) => c !== box && overlaps(cell, c));
  if (there.length === 0) return new Map([[box.id, cell]]);
  const [other] = there;
  if (there.length > 1 || !isMovable(other) || !same(other.pos, cell)) return null;
  return new Map([[box.id, cell], [other.id, box.pos]]);
};
/** Cells `keep` accepts, nearest `point` first. */
const cellsNear = (point, keep = () => true) =>
  cells
    .filter(keep)
    .sort(
      (a, b) =>
        Math.hypot(a[0] + width / 2 - point[0], a[1] + height / 2 - point[1]) -
        Math.hypot(b[0] + width / 2 - point[0], b[1] + height / 2 - point[1]),
    );

/** Archify's route review: crossings, detours with the boxes in their corridor, crowded sides. */
const review = (path) => {
  let stdout;
  try {
    stdout = execFileSync(process.execPath, [archify, "validate", "architecture", path, "--json", "--repo-root", args["repo-root"]], {
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    });
  } catch (error) {
    // A rejected candidate still prints its review.
    stdout = String(error.stdout);
  }
  const notes = JSON.parse(stdout).composition?.routeReview;
  return { crossings: notes?.crossings ?? [], detours: notes?.detours ?? [], crowded: notes?.crowdedSides ?? [] };
};

const evaluate = () => {
  writeFileSync(trialPath, JSON.stringify(candidate));
  const report = measure(route(trialPath, args["repo-root"]));
  return { ...report, blocking: report.errors.filter((e) => !LABEL_ERROR.test(e.message)).length };
};

/** Saves the candidate, lets the label fixer place its labels, and returns archify's review of it. */
const settle = () => {
  writeFileSync(args.diagram, `${JSON.stringify(candidate, null, 2)}\n`);
  try {
    execFileSync(process.execPath, [join(here, "fix-labels.mjs"), "--diagram", args.diagram, "--repo-root", args["repo-root"]], {
      encoding: "utf8",
    });
  } catch {
    // Labels it could not place leave the candidate unreviewed; its moves end there.
  }
  const placed = JSON.parse(readFileSync(args.diagram, "utf8")).connections;
  candidate.connections.forEach((edge, i) => {
    if (placed[i].labelAt) edge.labelAt = placed[i].labelAt;
  });
  return review(args.diagram);
};

/** The moves archify's notes suggest, most specific first. */
const movesFor = (state) => {
  const moves = [];
  const add = (box, options) => {
    if (!box || !isMovable(box)) return;
    for (const move of options.map((cell) => moveTo(box, cell)).filter(Boolean).slice(0, CELLS_PER_HINT)) moves.push(move);
  };
  const ends = (r) => [byId.get(r.from), byId.get(r.to)];
  const vertical = ([a, b]) => Math.abs(center(a)[0] - center(b)[0]) < Math.abs(center(a)[1] - center(b)[1]);

  // A box in a detour's corridor steps off the line between the edge's ends.
  for (const { relationship, directCorridorBlockers = [] } of state.detours) {
    const line = ends(relationship);
    for (const { id } of directCorridorBlockers) {
      const box = byId.get(id);
      add(box, cellsNear(center(box), (c) => (vertical(line) ? c[0] !== box.pos[0] : c[1] !== box.pos[1])));
    }
  }
  // A crowded side gives partners to the node's other sides.
  for (const { node, side } of state.crowded) {
    const hub = byId.get(node);
    for (const e of candidate.connections) {
      const id = e.from === node ? e.to : e.to === node ? e.from : null;
      const box = id && byId.get(id);
      if (box && sideOf(hub, box.pos) === side) add(box, cellsNear(center(box), (cell) => sideOf(hub, cell) !== side));
    }
  }
  // A detour with nothing in its corridor straightens when one end comes level with the other.
  for (const { relationship, directCorridorBlockers = [] } of state.detours) {
    if (directCorridorBlockers.length > 0) continue;
    const [a, b] = ends(relationship);
    add(b, cellsNear(center(a), (c) => c[0] === a.pos[0] || c[1] === a.pos[1]));
    add(a, cellsNear(center(b), (c) => c[0] === b.pos[0] || c[1] === b.pos[1]));
  }
  // Of two crossing edges, an end of one moves to the other side of the other: archify's advice for
  // a branch that crosses the main path.
  for (const { left, right, point } of state.crossings) {
    for (const [mine, other] of [[left, right], [right, left]]) {
      const across = vertical(ends(other));
      for (const box of ends(mine)) {
        const [x, y] = center(box);
        add(box, cellsNear(across ? [2 * point[0] - x, y] : [x, 2 * point[1] - y]).slice(0, 1));
      }
    }
  }
  return moves;
};

/** Places the boxes in `moved` and unpins their edges; returns how to put everything back. */
const apply = (moved) => {
  const undo = [];
  for (const [id, pos] of moved) {
    const box = byId.get(id);
    const was = box.pos;
    undo.push(() => {
      box.pos = was;
    });
    box.pos = pos;
  }
  for (const edge of candidate.connections) {
    if (!moved.has(edge.from) && !moved.has(edge.to)) continue;
    const saved = Object.fromEntries(PINS.filter((k) => k in edge).map((k) => [k, edge[k]]));
    for (const k of PINS) delete edge[k];
    undo.push(() => Object.assign(edge, saved));
  }
  return () => {
    for (const step of undo.reverse()) step();
  };
};

/** Puts the candidate back as `saved` had it, on disk too. */
const restore = (saved) => {
  const was = JSON.parse(saved);
  candidate.components.forEach((box, i) => {
    box.pos = was.components[i].pos;
  });
  candidate.connections = was.connections;
  writeFileSync(args.diagram, `${JSON.stringify(candidate, null, 2)}\n`);
};

const describe = (s) => `score ${s.score} (${s.crossings} crossings, ${s.turns} turns)`;
let notes = settle();
let best = evaluate();
const first = best;
console.log(
  `start: ${describe(best)}, ${best.blocking} error(s); archify notes ${notes.crossings.length} crossings, ` +
    `${notes.detours.length} detours, ${notes.crowded.length} crowded sides`,
);
let trials = 0;
const tried = new Set();
try {
  for (let kept = true; kept && trials < MAX_TRIALS; ) {
    kept = false;
    for (const moved of movesFor(notes)) {
      if (trials >= MAX_TRIALS) break;
      const key = JSON.stringify([...moved].sort());
      if (tried.has(key)) continue;
      tried.add(key);
      const before = JSON.stringify(candidate);
      const undo = apply(moved);
      const trial = evaluate();
      trials++;
      // A wider or taller canvas is scaled down to the reader's screen, shrinking every label with it.
      const better = (state) =>
        state.score < best.score &&
        state.blocking <= best.blocking &&
        state.canvas[0] <= first.canvas[0] &&
        state.canvas[1] <= first.canvas[1];
      if (better(trial)) {
        // Placing the moved edges' labels changes their routes, so the move is judged again after.
        const settledNotes = settle();
        const settled = evaluate();
        if (better(settled)) {
          notes = settledNotes;
          best = settled;
          kept = true;
          console.log(`moved ${[...moved.keys()].join(" <-> ")}: ${describe(best)}`);
          break;
        }
        restore(before);
        continue;
      }
      undo();
    }
  }
} finally {
  rmSync(trialPath, { force: true });
}
console.log(`end: ${describe(best)}, ${best.blocking} error(s), ${trials} trials`);
console.log("next: layout.mjs for what is left");
