#!/usr/bin/env node
// Searches box placements for straight links and fewer crossings, bends and blocked routes: any
// box may move to any free point of the author's grid, on the author's page, while each region
// stays one clean frame.
// Archify's own routes judge every move, a batch at a time in parallel: a model of its router
// cannot, because the search drives into the layouts where the model is most wrong. The model (its
// side choice, ports spread along a side in the order of their other ends, straight / L / Z routes)
// only screens out moves that are plainly worse. A layout stands only when archify routes it better
// than the author's.
// --max-width caps the routed canvas, as for a page that scrolls (archify lets a canvas up to 1240px
// wide grow downward); without it no move may grow the author's canvas.
// Usage: node place.mjs --diagram <candidate.json> --repo-root <repo> [--max-width <px>] [--seed <n>]
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { LABEL_ERROR, MAX_TURNS, measure, PAIR_COST, PINS, route, routeAsync } from "./measure.mjs";

const { values: args } = parseArgs({
  options: {
    diagram: { type: "string" },
    "repo-root": { type: "string" },
    seed: { type: "string", default: "1" },
    "max-width": { type: "string" },
  },
});
for (const name of ["diagram", "repo-root"]) {
  if (!args[name]) {
    console.error(`--${name} is required`);
    process.exit(2);
  }
}

// Layouts archify routes at once, each about a second and a core and a half.
const BATCH = 8;
// The search stops after this long, or after this many rounds without a better layout.
const BUDGET_MS = 4 * 60 * 1000;
const PATIENCE = 25;
// Share of moves aimed at a box whose edges cross or bend.
const AIMED = 0.7;
// Edge length that costs as much as one crossing.
const LENGTH_UNIT = 250;
// Share of moves that put a bent link's box in the grid cell beside its partner.
const NEIGHBORLY = 0.3;
// Share of moves that spread a hub's partners off its busiest side. Archify starts every arrow on a
// side close to that side's middle, so a side with many arrows makes them jog; a hub needs at least
// HUB_PARTNERS partners, and a side CROWDED_SIDE of them, for the move to apply.
const SPREADING = 0.15;
// Share of moves that leave an uneven two-way pair alone on its facing sides.
const PAIRING = 0.2;
// Share of moves that shift a knot of linked boxes together: a cluster stuck in a crowded corner
// cannot leave it one box at a time, since each box alone would stretch its links to the others.
// A group is a box and its partners within GROUP_REACH cells, at most GROUP_SIZE boxes, shifted by
// up to GROUP_SHIFT columns and rows.
const GROUPING = 0.2;
// Share of moves that clear the line between two linked boxes on one row or column: a box between
// them makes their link detour. Links on the main path are cleared first.
const CLEARING = 0.15;
// Share of moves that rearrange a whole region: when its boxes all have to move at once (one box
// off a line drags the boxes it must stay beside), no move of one, two or a few boxes gets there.
// Of REGION_SAMPLES arrangements of the region's boxes of one size over its grid points and one
// grid line around it, the one the model scores best goes to archify.
const REARRANGING = 0.1;
const REGION_SAMPLES = 400;
const [GROUP_REACH, GROUP_SIZE, GROUP_SHIFT] = [2, 4, 3];
const [HUB_PARTNERS, CROWDED_SIDE] = [4, 3];
// How much worse than the current layout the model may score a move before archify is spared it;
// a round the screen leaves empty doubles it, up to the most, and a kept move resets it.
const [MODEL_SLACK, MAX_SLACK] = [4, 64];
// Share of trials that make a second move too: one move alone often has to get worse before better.
const PAIRED = 0.3;
// A route through an unrelated box makes archify detour around it, which costs turns and crossings.
const THROUGH_COST = 3;
// A frame around a non-member or over another region tells the reader something false.
const FRAME_COST = 10;
// Archify's port spread: ports keep this far from a side's corners, and this far apart at most.
const [PORT_GUTTER, PORT_SPACING] = [16, 14];
// Facing ports this close are drawn level, as one straight line.
const ALIGN_PX = 16;
// The stub a route leaves a side with before it turns away from it.
const STUB = 24;

const candidate = JSON.parse(readFileSync(args.diagram, "utf8"));
const trialPath = (slot) => `${args.diagram}.place-${slot}.json`;
const byId = new Map(candidate.components.map((c) => [c.id, c]));
const start = new Map(candidate.components.map((c) => [c.id, [...c.pos]]));

let seed = Number(args.seed) >>> 0;
/** mulberry32: the same seed gives the same search. */
const random = () => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (list) => list[Math.floor(random() * list.length)];

// The grid: the columns and rows the author's boxes stand on.
const distinct = (values) => [...new Set(values)].sort((a, b) => a - b);
const allXs = distinct(candidate.components.map((c) => c.pos[0]));
const allYs = distinct(candidate.components.map((c) => c.pos[1]));
const sizeKey = (c) => c.size.join("x");

const frames = (candidate.boundaries ?? []).map((f) => ({ label: f.label, wraps: new Set(f.wraps) }));
const nests = (inner, outer) => [...inner.wraps].every((id) => outer.wraps.has(id));

const rectOf = (id, pos) => {
  const [width, height] = byId.get(id).size;
  return { id, x: pos[0], y: pos[1], width, height, cx: pos[0] + width / 2, cy: pos[1] + height / 2 };
};
const meets = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

// Archify pads a frame around its members' bounds; the padding is read from its own first layout.
const startLayout = route(args.diagram, args["repo-root"]);
const padding = frames.map((frame, i) => {
  const drawn = startLayout.boundaries[i];
  const box = bounds([...frame.wraps].map((id) => rectOf(id, start.get(id))));
  return [box.x - drawn.x, box.y - drawn.y, drawn.x + drawn.width - (box.x + box.width), drawn.y + drawn.height - (box.y + box.height)];
});
function bounds(rects) {
  const x = Math.min(...rects.map((r) => r.x));
  const y = Math.min(...rects.map((r) => r.y));
  return { x, y, width: Math.max(...rects.map((r) => r.x + r.width)) - x, height: Math.max(...rects.map((r) => r.y + r.height)) - y };
}

// Gaps sized by their content. A gap between two linked boxes that face each other holds the labels
// of their links, the arrowheads at both ends, and the edge (with its title) of every frame that
// wraps one box and not the other. Labels no thicker than the arrows' spacing sit side by side on
// parallel arrows; thicker ones take turns along the gap. The rest keep the author's gaps.
const [LABEL_PAD, ARROW_END] = [4, 12];
const labelSize = new Map((startLayout.labels ?? []).map((l) => [l.text, [l.width, l.height]]));
const pairKey = (a, b) => [a, b].sort().join(" ");
const linkLabels = new Map();
for (const e of candidate.connections) {
  const key = pairKey(e.from, e.to);
  linkLabels.set(key, [...(linkLabels.get(key) ?? []), labelSize.get(e.label) ?? [0, 0]]);
}
/** The span the labels between linked boxes `a` and `b` take along `axis`, padded by `pad`; 0 when they are not linked. */
const labelSpan = (a, b, axis, pad) => {
  const labels = linkLabels.get(pairKey(a, b));
  if (!labels) return 0;
  const along = labels.map((size) => size[axis] + 2 * pad);
  const sideBySide = labels.every((size) => size[1 - axis] <= PORT_SPACING);
  return sideBySide ? Math.max(...along) : along.reduce((sum, n) => sum + n, 0);
};

/** The gap linked boxes `lo` and `hi` (beyond `lo` along `axis`) need; 0 when they are not linked. */
const needed = (lo, hi, axis) => {
  if (!linkLabels.has(pairKey(lo, hi))) return 0;
  // A frame's padding, as [left, top, right, bottom]: lo's frame ends past lo, hi's begins before hi.
  const edges = frames.reduce((sum, frame, i) => {
    if (frame.wraps.has(lo) === frame.wraps.has(hi)) return sum;
    return sum + (frame.wraps.has(lo) ? padding[i][axis + 2] : padding[i][axis]);
  }, 0);
  return labelSpan(lo, hi, axis, LABEL_PAD) + 2 * ARROW_END + edges;
};
// A box's region is its outermost frame: rows and columns line up within a region, and a region
// grows by its own content without moving the others.
const regionOf = new Map(candidate.components.map((c) => [c.id, `box ${c.id}`]));
for (const frame of [...frames].sort((a, b) => a.wraps.size - b.wraps.size)) for (const id of frame.wraps) regionOf.set(id, frame.label);

/** Each box's line along `axis`: boxes of one region on one line, with any box linked to them on it; returns box → line id. */
function lines(at, axis) {
  const ids = candidate.components.map((c) => c.id);
  const line = (id) => at.get(id)[axis];
  const root = new Map(ids.map((id) => [id, id]));
  const find = (id) => (root.get(id) === id ? id : find(root.get(id)));
  for (const a of ids) {
    for (const b of ids) {
      if (a < b && line(a) === line(b) && (regionOf.get(a) === regionOf.get(b) || linkLabels.has(pairKey(a, b)))) root.set(find(a), find(b));
    }
  }
  return find;
}

/** The frames drawn around the boxes at `rects` (id → rect), padded as archify pads them. */
const drawnFrames = (rects) =>
  frames.map((frame, i) => {
    const box = bounds([...frame.wraps].map((id) => rects.get(id)));
    const [l, t, r, b] = padding[i];
    return { ...frame, x: box.x - l, y: box.y - t, width: box.width + l + r, height: box.height + t + b };
  });

/** Frames around a non-member or over another region's frame, at `rects`. */
function frameProblems(rects) {
  const drawn = drawnFrames(rects);
  let problems = 0;
  for (const frame of drawn) for (const box of rects.values()) if (!frame.wraps.has(box.id) && meets(frame, box)) problems++;
  for (let i = 0; i < drawn.length; i++) {
    for (let k = i + 1; k < drawn.length; k++) {
      if (!nests(drawn[i], drawn[k]) && !nests(drawn[k], drawn[i]) && meets(drawn[i], drawn[k])) problems++;
    }
  }
  return problems;
}

/**
 * The layout `at` with every gap along `axis` at least what it holds, granted only the needs
 * `allowed` (pair keys): boxes of one region on one line move together, with any box linked to
 * them on that line, and each box pushes the boxes beyond it that it overlaps.
 */
function spreadAxis(at, axis, allowed) {
  const ids = candidate.components.map((c) => c.id);
  const line = (id) => at.get(id)[axis];
  const find = lines(at, axis);
  const across = (a, b) => {
    const [ra, rb] = [rectOf(a, at.get(a)), rectOf(b, at.get(b))];
    return axis === 0 ? meets({ ...ra, x: 0, width: 1 }, { ...rb, x: 0, width: 1 }) : meets({ ...ra, y: 0, height: 1 }, { ...rb, y: 0, height: 1 });
  };
  const shift = new Map();
  for (const id of [...ids].sort((a, b) => line(a) - line(b))) {
    const group = find(id);
    if (shift.has(group)) continue;
    const members = ids.filter((m) => find(m) === group);
    let push = 0;
    for (const b of members) {
      for (const a of ids) {
        if (find(a) === group || line(a) >= line(b) || !across(a, b)) continue;
        const gap = line(b) - line(a) - byId.get(a).size[axis];
        const want = allowed.has(pairKey(a, b)) ? Math.max(gap, needed(a, b, axis)) : gap;
        push = Math.max(push, (shift.get(find(a)) ?? 0) + want - gap);
      }
    }
    shift.set(group, push);
  }
  const next = new Map(at);
  for (const id of ids) {
    const pos = [...at.get(id)];
    pos[axis] += shift.get(find(id));
    next.set(id, pos);
  }
  return next;
}

/**
 * The layout `at` with each region spread along `axis` into the free page beyond it: a line tied to
 * another region stays, and the lines past the last tied one (or the first line, when none is tied)
 * move out toward the page's edge, the extra shared evenly among their gaps. Only page no other
 * region stands beside is free: the gap between two regions carries the links between them.
 */
function fill(at, axis) {
  let out = at;
  const edge = axis === 0 ? [page.x, page.x + page.width] : [page.y, page.y + page.height];
  for (const region of new Set(frames.map((f) => regionOf.get([...f.wraps][0])))) {
    const find = lines(out, axis);
    const ids = candidate.components.map((c) => c.id);
    const mine = ids.filter((id) => regionOf.get(id) === region);
    const groups = [...new Set(mine.map(find))]
      .map((g) => {
        const members = ids.filter((id) => find(id) === g);
        const own = members.filter((id) => regionOf.get(id) === region);
        return {
          own,
          tied: members.length > own.length,
          start: Math.min(...own.map((id) => out.get(id)[axis])),
          end: Math.max(...own.map((id) => out.get(id)[axis] + byId.get(id).size[axis])),
        };
      })
      .sort((a, b) => a.start - b.start);
    const last = groups.findLastIndex((g) => g.tied);
    const first = groups.findIndex((g) => g.tied);
    // Past the last tied line toward the far edge, and before the first tied line toward the near one.
    const span = bounds(mine.map((id) => rectOf(id, out.get(id))));
    const [lo, hi] = axis === 0 ? [span.y, span.y + span.height] : [span.x, span.x + span.width];
    const others = ids.filter((id) => regionOf.get(id) !== region).map((id) => rectOf(id, out.get(id)));
    const beside = (r) => (axis === 0 ? r.y < hi && r.y + r.height > lo : r.x < hi && r.x + r.width > lo);
    const startOf = (r) => (axis === 0 ? r.x : r.y);
    const endOf = (r) => (axis === 0 ? r.x + r.width : r.y + r.height);
    const blockedAfter = others.some((r) => beside(r) && startOf(r) >= groups.at(-1).end);
    const blockedBefore = others.some((r) => beside(r) && endOf(r) <= groups[0].start);
    const runs = [
      ...(blockedAfter ? [] : [{ free: groups.slice(Math.max(last, 0) + 1), room: edge[1] - groups.at(-1).end, sign: 1 }]),
      ...(first > 0 && !blockedBefore ? [{ free: groups.slice(0, first).reverse(), room: groups[0].start - edge[0], sign: -1 }] : []),
    ];
    for (const { free, room, sign } of runs) {
      for (let extra = room; free.length > 0 && extra >= 1; extra = Math.floor(extra / 2)) {
        const next = new Map(out);
        free.forEach((g, n) => {
          for (const id of g.own) {
            const pos = [...out.get(id)];
            pos[axis] += Math.round((sign * extra * (n + 1)) / free.length);
            next.set(id, pos);
          }
        });
        const rects = new Map(ids.map((id) => [id, rectOf(id, next.get(id))]));
        const clear = ids.every((id) => onPage(id, next.get(id)) && !occupied(next, id, next.get(id))) && frameProblems(rects) <= frameProblems(new Map(ids.map((id) => [id, rectOf(id, out.get(id))])));
        if (clear) {
          out = next;
          break;
        }
      }
    }
  }
  return out;
}

/** How far, in px, labels between linked boxes facing each other overflow their gaps in the layout `at`. */
function cramped(at) {
  let overflow = 0;
  for (const key of linkLabels.keys()) {
    const [a, b] = key.split(" ");
    const [ra, rb] = [rectOf(a, at.get(a)), rectOf(b, at.get(b))];
    for (const axis of [0, 1]) {
      const facing = axis === 0 ? ra.y < rb.y + rb.height && rb.y < ra.y + ra.height : ra.x < rb.x + rb.width && rb.x < ra.x + ra.width;
      if (!facing) continue;
      const [lo, hi] = at.get(a)[axis] < at.get(b)[axis] ? [ra, rb] : [rb, ra];
      const gap = axis === 0 ? hi.x - lo.x - lo.width : hi.y - lo.y - lo.height;
      if (gap >= 0) overflow += Math.max(0, labelSpan(lo.id, hi.id, axis, 0) - gap);
    }
  }
  return overflow;
}

/** The layout `at` with its gaps sized by content, the largest shortfall first, as far as the page allows, then each region filling its free page. */
function spaced(at) {
  let out = at;
  for (const axis of [1, 0]) {
    const short = [...linkLabels.keys()]
      .map((key) => {
        const [a, b] = key.split(" ");
        const [ra, rb] = [rectOf(a, out.get(a)), rectOf(b, out.get(b))];
        const [lo, hi] = out.get(a)[axis] < out.get(b)[axis] ? [ra, rb] : [rb, ra];
        const gap = axis === 0 ? hi.x - lo.x - lo.width : hi.y - lo.y - lo.height;
        return { key, deficit: needed(lo.id, hi.id, axis) - gap, gap };
      })
      .filter((s) => s.deficit > 0 && s.gap >= 0)
      .sort((a, b) => b.deficit - a.deficit);
    const allowed = new Set();
    for (const { key } of short) {
      allowed.add(key);
      const next = spreadAxis(out, axis, allowed);
      if (!candidate.components.every((c) => onPage(c.id, next.get(c.id)))) allowed.delete(key);
    }
    out = fill(spreadAxis(out, axis, allowed), axis);
  }
  return out;
}

// Archify's side inference (`defaultFromSide` / `defaultToSide`): the axis with the larger gap.
const sideToward = (from, to) => {
  const [dx, dy] = [to.cx - from.cx, to.cy - from.cy];
  if (dx !== 0 && Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? "left" : "right";
  return dy > 0 ? "bottom" : "top";
};
const anchor = (r, side) =>
  ({ left: [r.x, r.cy], right: [r.x + r.width, r.cy], top: [r.cx, r.y], bottom: [r.cx, r.y + r.height] })[side];
const across = (side) => side === "left" || side === "right";
const outward = ([x, y], side, d) => ({ left: [x - d, y], right: [x + d, y], top: [x, y - d], bottom: [x, y + d] })[side];
const OPPOSITE = { left: "right", right: "left", top: "bottom", bottom: "top" };
const SIDES = Object.keys(OPPOSITE);

/** The route the model expects archify to draw between two ports. */
const modelRoute = (s, fromSide, e, toSide) => {
  const facing = toSide === OPPOSITE[fromSide];
  const ahead = { left: e[0] < s[0], right: e[0] > s[0], top: e[1] < s[1], bottom: e[1] > s[1] }[fromSide];
  if (facing && ahead) {
    const level = across(fromSide) ? Math.abs(s[1] - e[1]) <= ALIGN_PX : Math.abs(s[0] - e[0]) <= ALIGN_PX;
    if (level) return across(fromSide) ? [s, [e[0], s[1]]] : [s, [s[0], e[1]]];
    if (across(fromSide)) {
      const mid = (s[0] + e[0]) / 2;
      return [s, [mid, s[1]], [mid, e[1]], e];
    }
    const mid = (s[1] + e[1]) / 2;
    return [s, [s[0], mid], [e[0], mid], e];
  }
  if (!facing && toSide !== fromSide) {
    const corner = across(fromSide) ? [e[0], s[1]] : [s[0], e[1]];
    return [s, corner, e];
  }
  // Sides that face away: out from each, then across.
  const [a, b] = [outward(s, fromSide, STUB), outward(e, toSide, STUB)];
  const corner = across(fromSide) ? [a[0], b[1]] : [b[0], a[1]];
  return [s, a, corner, b, e];
};

const segmentsOf = (points) => points.slice(1).map((p, i) => [points[i], p]);
const intersect = ([[x1, y1], [x2, y2]], [[x3, y3], [x4, y4]]) => {
  const d = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3);
  if (d === 0) return false;
  const t = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / d;
  const u = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / d;
  return t > 0.01 && t < 0.99 && u > 0.01 && u < 0.99;
};
const crossesRect = ([[x1, y1], [x2, y2]], r) =>
  Math.max(x1, x2) > r.x && Math.min(x1, x2) < r.x + r.width && Math.max(y1, y2) > r.y && Math.min(y1, y2) < r.y + r.height;

const pairOf = new Map();
candidate.connections.forEach((e, i) => {
  const back = candidate.connections.findIndex((o) => o.from === e.to && o.to === e.from);
  if (back >= 0) pairOf.set(i, back);
});

/** The model's score of the layout `at` (id → pos): the terms `measure.mjs` scores archify's routes by. */
function model(at) {
  const rects = new Map(candidate.components.map((c) => [c.id, rectOf(c.id, at.get(c.id))]));
  const unmoved = (id) => at.get(id)[0] === start.get(id)[0] && at.get(id)[1] === start.get(id)[1];
  const clear = (from, to, points) =>
    segmentsOf(points).every((s) => [...rects.values()].every((box) => box === from || box === to || !crossesRect(s, box)));
  const ends = candidate.connections.map((e) => {
    const [from, to] = [rects.get(e.from), rects.get(e.to)];
    const keepPins = unmoved(e.from) && unmoved(e.to);
    const inferred = [(keepPins && e.fromSide) || sideToward(from, to), (keepPins && e.toSide) || sideToward(to, from)];
    const direct = modelRoute(anchor(from, inferred[0]), inferred[0], anchor(to, inferred[1]), inferred[1]);
    if (clear(from, to, direct)) {
      return { from, to, fromSide: inferred[0], toSide: inferred[1], ports: [anchor(from, inferred[0]), anchor(to, inferred[1])] };
    }
    // Archify's `candidateSidePairs`: when a box blocks the inferred route, it takes the first clear
    // pair of sides, fewest sides changed first, then the shortest; a side the author named stays.
    const fromSides = keepPins && e.fromSide ? [e.fromSide] : SIDES;
    const toSides = keepPins && e.toSide ? [e.toSide] : SIDES;
    const options = fromSides.flatMap((fromSide) => toSides.map((toSide) => [fromSide, toSide]))
      .map(([fromSide, toSide]) => {
        const [s, t] = [anchor(from, fromSide), anchor(to, toSide)];
        return {
          fromSide,
          toSide,
          changed: Number(fromSide !== inferred[0]) + Number(toSide !== inferred[1]),
          length: Math.abs(t[0] - s[0]) + Math.abs(t[1] - s[1]),
          points: modelRoute(s, fromSide, t, toSide),
        };
      })
      .sort((a, b) => a.changed - b.changed || a.length - b.length);
    const { fromSide, toSide } = options.find((o) => clear(from, to, o.points)) ?? options[0];
    return { from, to, fromSide, toSide, ports: [anchor(from, fromSide), anchor(to, toSide)] };
  });
  // Port spread, as archify's `automaticPortSpread` orders it: by the other end's position.
  const groups = new Map();
  ends.forEach((end, i) => {
    for (const [k, box, side, other] of [[0, end.from, end.fromSide, end.to], [1, end.to, end.toSide, end.from]]) {
      const key = `${box.id}:${side}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({ i, k, box, side, other });
    }
  });
  for (const items of groups.values()) {
    if (items.length < 2) continue;
    const vertical = across(items[0].side);
    items.sort((a, b) => (vertical ? a.other.cy - b.other.cy : a.other.cx - b.other.cx));
    const extent = vertical ? items[0].box.height : items[0].box.width;
    const spacing = Math.min(PORT_SPACING, Math.max(0, extent - 2 * PORT_GUTTER) / (items.length - 1));
    items.forEach((item, n) => {
      const offset = (n - (items.length - 1) / 2) * spacing;
      const port = [...ends[item.i].ports[item.k]];
      port[vertical ? 1 : 0] += offset;
      ends[item.i].ports[item.k] = port;
    });
  }
  const routes = ends.map((end) => {
    const points = modelRoute(end.ports[0], end.fromSide, end.ports[1], end.toSide);
    return { ...end, turns: points.length - 2, segments: segmentsOf(points) };
  });
  const crosses = (a, b) => a.segments.some((s) => b.segments.some((z) => intersect(s, z)));

  let crossings = 0;
  for (let i = 0; i < routes.length; i++) for (let k = i + 1; k < routes.length; k++) if (crosses(routes[i], routes[k])) crossings++;
  let through = 0;
  for (const r of routes) {
    for (const box of rects.values()) {
      if (box !== r.from && box !== r.to && r.segments.some((s) => crossesRect(s, box))) through++;
    }
  }
  let bentPairs = 0;
  let overTurns = 0;
  routes.forEach((r, i) => {
    const back = pairOf.get(i);
    if (back !== undefined && i < back) {
      if (r.turns > 0 || routes[back].turns > 0) bentPairs++;
      if (crosses(r, routes[back])) bentPairs++;
    }
    overTurns += Math.max(0, r.turns - MAX_TURNS);
  });
  const turns = routes.reduce((sum, r) => sum + r.turns, 0);
  return {
    crossings,
    turns,
    // Turns break ties between layouts of equal cost.
    score: crossings + PAIR_COST * bentPairs + overTurns + THROUGH_COST * through + FRAME_COST * frameProblems(rects) + turns / 100,
  };
}

const occupied = (at, id, pos) => {
  const mine = rectOf(id, pos);
  return candidate.components.some((c) => c.id !== id && meets(mine, rectOf(c.id, at.get(c.id))));
};

// The page the author drew: a move never grows it.
const page = bounds(candidate.components.map((c) => rectOf(c.id, c.pos)));
const onPage = (id, pos) => {
  const r = rectOf(id, pos);
  return r.x >= page.x && r.y >= page.y && r.x + r.width <= page.x + page.width && r.y + r.height <= page.y + page.height;
};
const fits = (at, ids) => ids.every((id) => onPage(id, at.get(id)) && !occupied(at, id, at.get(id)));

/**
 * A random move: a box to any free grid point (swapping with a box of its size standing there), or
 * two whole columns or rows swapped. Regions are kept whole by the frame checks, not by the move.
 */
/** One box of a bent link moved beside the other (swapping with a box of its size there), so the link can run straight. */
const partnersOf = new Map(candidate.components.map((c) => [c.id, new Set()]));
for (const e of candidate.connections) {
  partnersOf.get(e.from).add(e.to);
  partnersOf.get(e.to).add(e.from);
}

/** A box and its nearby partners shifted together; boxes in the way take the nearest free cells. */
function groupMove(at, seed) {
  const cell = (id) => [allXs.indexOf(at.get(id)[0]), allYs.indexOf(at.get(id)[1])];
  const [sc, sr] = cell(seed.id);
  const near = [...partnersOf.get(seed.id)].filter((id) => {
    const [c, r] = cell(id);
    return c >= 0 && r >= 0 && Math.abs(c - sc) <= GROUP_REACH && Math.abs(r - sr) <= GROUP_REACH;
  });
  const group = [seed.id, ...near.slice(0, GROUP_SIZE - 1)];
  const shift = () => Math.floor(random() * (2 * GROUP_SHIFT + 1)) - GROUP_SHIFT;
  const [dc, dr] = [shift(), shift()];
  if (dc === 0 && dr === 0) return null;
  const next = new Map(at);
  for (const id of group) {
    const [c, r] = cell(id);
    if (c < 0 || r < 0 || allXs[c + dc] === undefined || allYs[r + dr] === undefined) return null;
    next.set(id, [allXs[c + dc], allYs[r + dr]]);
  }
  return land(at, next, group);
}

/** `next` with `group` placed: boxes it lands on move to the nearest free cells, the group's old ones among them. */
function land(at, next, group) {
  if (!group.every((id) => onPage(id, next.get(id)))) return null;
  const inGroup = new Set(group);
  const groupRects = group.map((id) => rectOf(id, next.get(id)));
  const displaced = candidate.components.filter((c) => !inGroup.has(c.id) && groupRects.some((g) => meets(g, rectOf(c.id, next.get(c.id)))));
  for (const box of displaced) {
    const from = at.get(box.id);
    const spot = allXs
      .flatMap((x) => allYs.map((y) => [x, y]))
      .sort((a, b) => Math.hypot(a[0] - from[0], a[1] - from[1]) - Math.hypot(b[0] - from[0], b[1] - from[1]))
      .find((pos) => {
        next.set(box.id, pos);
        return onPage(box.id, pos) && !occupied(next, box.id, pos);
      });
    if (!spot) return null;
  }
  return fits(next, [...group, ...displaced.map((c) => c.id)]) ? next : null;
}

/**
 * A hub's busiest side cleared: one partner stays on it, the others move together to the free grid
 * points nearest them on the hub's other sides.
 */
function spreadMove(at) {
  const hubs = candidate.components.filter((c) => partnersOf.get(c.id).size >= HUB_PARTNERS);
  if (hubs.length === 0) return null;
  const hub = pick(hubs);
  const hubRect = rectOf(hub.id, at.get(hub.id));
  const bySide = new Map();
  for (const id of partnersOf.get(hub.id)) {
    const side = sideToward(hubRect, rectOf(id, at.get(id)));
    bySide.set(side, [...(bySide.get(side) ?? []), id]);
  }
  const [side, crowd] = [...bySide].sort((a, b) => b[1].length - a[1].length)[0];
  if (crowd.length < CROWDED_SIDE) return null;
  const stays = pick(crowd);
  const next = new Map(at);
  return clearSide(next, hubRect, side, crowd.filter((p) => p !== stays)) > 0 ? next : null;
}

/** Moves each of `ids` in `next` to the free grid point nearest it off `side` of `rect`; returns how many moved. */
function clearSide(next, rect, side, ids) {
  let moved = 0;
  for (const id of ids) {
    const from = next.get(id);
    const spot = allXs
      .flatMap((x) => allYs.map((y) => [x, y]))
      .filter((pos) => sideToward(rect, rectOf(id, pos)) !== side)
      .sort((a, b) => Math.hypot(a[0] - from[0], a[1] - from[1]) - Math.hypot(b[0] - from[0], b[1] - from[1]))
      .find((pos) => {
        next.set(id, pos);
        return onPage(id, pos) && !occupied(next, id, pos);
      });
    if (spot) moved++;
    else next.set(id, from);
  }
  return moved;
}

/**
 * A two-way pair left alone on the sides that face each other. Archify spreads the arrows on a side
 * around its middle in the order of their partners, so the pair's two arrows line up, straight and
 * side by side, only when nothing else uses either facing side; the other partners move off them.
 */
function pairMove(at, [a, b]) {
  const next = new Map(at);
  let moved = 0;
  for (const [end, other] of [[a, b], [b, a]]) {
    const rect = rectOf(end, next.get(end));
    const side = sideToward(rect, rectOf(other, next.get(other)));
    const sharing = [...partnersOf.get(end)].filter((id) => id !== other && sideToward(rect, rectOf(id, next.get(id))) === side);
    moved += clearSide(next, rect, side, sharing);
  }
  return moved > 0 ? next : null;
}

/** The boxes standing on the line between linked boxes `a` and `b` of one row or column, moved off it to the free grid points nearest them. */
function clearLineMove(at, [a, b]) {
  const [ra, rb] = [rectOf(a, at.get(a)), rectOf(b, at.get(b))];
  const column = ra.x < rb.x + rb.width && rb.x < ra.x + ra.width;
  const row = ra.y < rb.y + rb.height && rb.y < ra.y + ra.height;
  if (column === row) return null;
  // The corridor between the two boxes, as wide as where they face each other.
  const corridor = column
    ? { x: Math.max(ra.x, rb.x), y: Math.min(ra.y + ra.height, rb.y + rb.height), width: Math.min(ra.x + ra.width, rb.x + rb.width) - Math.max(ra.x, rb.x), height: Math.abs(ra.cy - rb.cy) - (ra.height + rb.height) / 2 }
    : { x: Math.min(ra.x + ra.width, rb.x + rb.width), y: Math.max(ra.y, rb.y), width: Math.abs(ra.cx - rb.cx) - (ra.width + rb.width) / 2, height: Math.min(ra.y + ra.height, rb.y + rb.height) - Math.max(ra.y, rb.y) };
  const blockers = candidate.components.filter((c) => c.id !== a && c.id !== b && meets(rectOf(c.id, at.get(c.id)), corridor));
  if (blockers.length === 0) return null;
  const next = new Map(at);
  for (const box of blockers) {
    const from = at.get(box.id);
    const spot = allXs
      .flatMap((x) => allYs.map((y) => [x, y]))
      .filter((pos) => !meets(rectOf(box.id, pos), corridor))
      .sort((p, q) => Math.hypot(p[0] - from[0], p[1] - from[1]) - Math.hypot(q[0] - from[0], q[1] - from[1]))
      .find((pos) => {
        next.set(box.id, pos);
        return onPage(box.id, pos) && !occupied(next, box.id, pos);
      });
    if (!spot) return null;
  }
  return fits(next, blockers.map((c) => c.id)) ? next : null;
}

/** A region's boxes of its most common size rearranged over its grid points and one grid line around them: the model's best of many samples not in `tried`. */
function regionMove(at, tried) {
  const region = pick([...new Set(frames.map((f) => regionOf.get([...f.wraps][0])))]);
  const members = candidate.components.filter((c) => regionOf.get(c.id) === region);
  const bySize = Map.groupBy(members, sizeKey);
  const movers = [...bySize.values()].sort((a, b) => b.length - a.length)[0];
  if (movers.length < 2) return null;
  const around = (lines, values) => {
    const [lo, hi] = [lines.indexOf(Math.min(...values)), lines.indexOf(Math.max(...values))];
    return lines.slice(Math.max(0, lo - 1), hi + 2);
  };
  const xs = around(allXs, movers.map((c) => at.get(c.id)[0]));
  const ys = around(allYs, movers.map((c) => at.get(c.id)[1]));
  const ids = movers.map((c) => c.id);
  const cells = xs.flatMap((x) => ys.map((y) => [x, y]));
  let best = null;
  for (let n = 0; n < REGION_SAMPLES; n++) {
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    const next = new Map(at);
    ids.forEach((id, i) => next.set(id, cells[i]));
    if (!fits(next, ids) || tried.has(keyOf(next))) continue;
    const score = model(next).score;
    if (!best || score < best.score) best = { next, score };
  }
  return best?.next ?? null;
}

/** The links the layout report names as bent main-path edges, then every other bent link. */
const linesToClear = (report) => [
  ...report.failures.flatMap((f) => /^main path (\S+)>(\S+) takes/.exec(f)?.slice(1, 3) ?? []).reduce((pairs, id, i, ids) => (i % 2 ? pairs : [...pairs, [id, ids[i + 1]]]), []),
  ...report.bentLinks,
];

/** The two-way pairs the layout report names as bent, crossed or drawn over each other. */
const unevenPairs = (report) =>
  [...new Set(report.failures.flatMap((f) => /two-way pair (\S+) <-> (\S+?):? /.exec(f)?.slice(1, 3).join(" ") ?? []))].map((k) => k.split(" "));

function neighborMove(at, [a, b]) {
  const [mover, anchor] = random() < 0.5 ? [byId.get(a), byId.get(b)] : [byId.get(b), byId.get(a)];
  const [ax, ay] = at.get(anchor.id);
  const [i, j] = [allXs.indexOf(ax), allYs.indexOf(ay)];
  const beside = [
    [allXs[i - 1], ay],
    [allXs[i + 1], ay],
    [ax, allYs[j - 1]],
    [ax, allYs[j + 1]],
  ].filter(([x, y]) => x !== undefined && y !== undefined);
  if (beside.length === 0) return null;
  const to = pick(beside);
  const was = at.get(mover.id);
  if (to[0] === was[0] && to[1] === was[1]) return null;
  const next = new Map(at);
  const other = candidate.components.find(
    (c) => c !== mover && sizeKey(c) === sizeKey(mover) && at.get(c.id)[0] === to[0] && at.get(c.id)[1] === to[1],
  );
  next.set(mover.id, to);
  if (other) next.set(other.id, was);
  return fits(next, other ? [mover.id, other.id] : [mover.id]) ? next : null;
}

function randomMove(at, box = pick(candidate.components)) {
  const next = new Map(at);
  const roll = random();
  if (roll < 0.8) {
    const was = at.get(box.id);
    const to = [pick(allXs), pick(allYs)];
    if (to[0] === was[0] && to[1] === was[1]) return null;
    const other = candidate.components.find(
      (c) => c !== box && sizeKey(c) === sizeKey(box) && at.get(c.id)[0] === to[0] && at.get(c.id)[1] === to[1],
    );
    next.set(box.id, to);
    if (other) next.set(other.id, was);
    return fits(next, other ? [box.id, other.id] : [box.id]) ? next : null;
  }
  const axis = roll < 0.9 ? 0 : 1;
  const lines = axis === 0 ? allXs : allYs;
  const [a, b] = [pick(lines), pick(lines)];
  if (a === b) return null;
  const members = candidate.components.filter((c) => at.get(c.id)[axis] === a || at.get(c.id)[axis] === b);
  for (const c of members) {
    const pos = [...at.get(c.id)];
    pos[axis] = pos[axis] === a ? b : a;
    next.set(c.id, pos);
  }
  return fits(next, members.map((c) => c.id)) ? next : null;
}


const keyOf = (at) => candidate.components.map((c) => at.get(c.id).join(",")).join(";");

/** The candidate with the layout `at`, its gaps sized by content and its moved boxes' edges unpinned. */
function placed(at) {
  const drawn = spaced(at);
  const out = structuredClone(candidate);
  for (const c of out.components) c.pos = [...drawn.get(c.id)];
  const moved = new Set(candidate.components.filter((c) => drawn.get(c.id).join(",") !== start.get(c.id).join(",")).map((c) => c.id));
  for (const edge of out.connections) {
    if (moved.has(edge.from) || moved.has(edge.to)) for (const k of PINS) delete edge[k];
  }
  return out;
}

/** Archify's routes of the layout `at`, measured; label errors are the label fixer's to clear. */
async function archify(at, slot) {
  const path = trialPath(slot);
  writeFileSync(path, JSON.stringify(placed(at)));
  const report = measure(await routeAsync(path, args["repo-root"]));
  return { ...report, cramped: cramped(spaced(at)), blocking: report.errors.filter((e) => !LABEL_ERROR.test(e.message)).length };
}

/** The boxes at the ends of edges that cross or bend, which the next moves aim at. */
const troubled = (report) => {
  const ids = new Set();
  for (const text of [...report.crossingPairs, ...report.failures]) {
    for (const id of byId.keys()) if (new RegExp(`(^|[ >])${id}([ >]|$)`).test(text)) ids.add(id);
  }
  return [...ids].map((id) => byId.get(id));
};

// A wider or taller canvas is scaled down to the reader's screen, shrinking every label with it.
const onCanvas = args["max-width"]
  ? (r) => r.canvas[0] <= Number(args["max-width"])
  : (r) => r.canvas[0] <= startLayout.viewBox[0] && r.canvas[1] <= startLayout.viewBox[1];
// Archify's router draws a link straight when its boxes face each other with nothing between, and
// that is where it crosses least; each straight link is worth one crossing.
// A box far from its partners draws long edges across the map, which the reader follows end to
// end; every LENGTH_UNIT of edge costs as much as one crossing, so boxes settle beside their partners.
const cost = (r) => r.score - r.straightLinks + r.length / LENGTH_UNIT;
// A gap its labels overflow leaves them on the boxes or on each other, where no label fixer can
// clear them: like an error, a move never adds to it.
const better = (a, b) =>
  onCanvas(a) && a.blocking <= b.blocking && a.cramped <= b.cramped && (cost(a) < cost(b) || (cost(a) === cost(b) && a.turns < b.turns));
const describe = (s) =>
  `score ${s.score} (${s.crossings} crossings, ${s.straightLinks}/${s.links} links straight, ${s.length}px of edges, ${s.turns} turns, ${s.cramped}px of labels overflowing gaps, ${s.blocking} error(s))`;

const began = Date.now();
try {
  let at = new Map(start);
  let current = await archify(at, 0);
  let guess = model(at).score;
  const author = current;
  console.log(`start: ${describe(current)}`);
  const tried = new Set([keyOf(at)]);
  let rounds = 0;
  let slack = MODEL_SLACK;
  for (let stale = 0; stale < PATIENCE && Date.now() - began < BUDGET_MS; rounds++) {
    // Moves the model does not expect to cost much, mostly of boxes whose edges cross or bend.
    const aims = troubled(current);
    const batch = [];
    for (let attempt = 0; batch.length < BATCH && attempt < BATCH * 200; attempt++) {
      const aim = () => (aims.length > 0 && random() < AIMED ? pick(aims) : pick(candidate.components));
      const roll = random();
      const pairs = unevenPairs(current);
      const pairing = pairs.length > 0 && roll < PAIRING;
      const spreading = !pairing && roll < PAIRING + SPREADING;
      const grouping = !pairing && !spreading && roll < PAIRING + SPREADING + GROUPING;
      const lines = linesToClear(current);
      const clearing = !pairing && !spreading && !grouping && lines.length > 0 && roll < PAIRING + SPREADING + GROUPING + CLEARING;
      const rearranging = !pairing && !spreading && !grouping && !clearing && roll < PAIRING + SPREADING + GROUPING + CLEARING + REARRANGING;
      let next =
        pairing
          ? pairMove(at, pick(pairs))
          : spreading
          ? spreadMove(at)
          : grouping
            ? groupMove(at, aim())
          : clearing
            ? clearLineMove(at, random() < 0.5 ? lines[0] : pick(lines))
          : rearranging
            ? regionMove(at, tried)
          : current.bentLinks.length > 0 && roll < PAIRING + SPREADING + GROUPING + CLEARING + REARRANGING + NEIGHBORLY
            ? neighborMove(at, pick(current.bentLinks))
            : randomMove(at, aim());
      if (next && random() < PAIRED) next = randomMove(next, aim());
      if (!next || tried.has(keyOf(next))) continue;
      const score = model(next).score;
      // A spread, a group, a cleared line or a rearranged region moves several boxes at once, which the model cannot judge; archify does.
      if (!pairing && !spreading && !grouping && !clearing && !rearranging && score > guess + slack) continue;
      tried.add(keyOf(next));
      batch.push({ at: next, score });
    }
    if (batch.length === 0) {
      if (slack >= MAX_SLACK) break;
      slack *= 2;
      continue;
    }
    const reports = await Promise.all(batch.map((trial, slot) => archify(trial.at, slot)));
    const bestIndex = reports.reduce((best, r, i) => (better(r, reports[best]) ? i : best), 0);
    if (better(reports[bestIndex], current)) {
      [at, current, guess] = [batch[bestIndex].at, reports[bestIndex], batch[bestIndex].score];
      stale = 0;
      slack = MODEL_SLACK;
      console.log(`round ${rounds + 1}: ${describe(current)}`);
    } else {
      stale++;
    }
  }
  const seconds = Math.round((Date.now() - began) / 1000);
  if (better(current, author) && cost(current) < cost(author)) {
    writeFileSync(args.diagram, `${JSON.stringify(placed(at), null, 2)}\n`);
    console.log(`placed after ${rounds} rounds, ${seconds}s: ${describe(current)}`);
    console.log("next: fix-labels.mjs, then tidy.mjs");
  } else {
    console.log(`kept the author's layout after ${rounds} rounds, ${seconds}s: no placement archify routes better`);
    const resized = placed(start);
    if (resized.components.some((c) => c.pos.join(",") !== start.get(c.id).join(","))) {
      writeFileSync(args.diagram, `${JSON.stringify(resized, null, 2)}\n`);
      console.log(`gaps sized by content: ${describe(author)}`);
    }
  }
} finally {
  for (let slot = 0; slot < BATCH; slot++) rmSync(trialPath(slot), { force: true });
}
