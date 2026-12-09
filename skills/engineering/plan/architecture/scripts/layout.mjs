#!/usr/bin/env node
// Reports how an architecture map's edges are organized, from archify's routed layout: two-way pairs
// that bend or cross, edges over two turns, and crossings. A report for the author, not a gate.
// Usage: node layout.mjs --diagram <candidate.json> --repo-root <repo> [--json]
import { parseArgs } from "node:util";
import { measure, route } from "./measure.mjs";

const { values: args } = parseArgs({
  options: {
    diagram: { type: "string" },
    "repo-root": { type: "string" },
    json: { type: "boolean", default: false },
  },
});
for (const name of ["diagram", "repo-root"]) {
  if (!args[name]) {
    console.error(`--${name} is required`);
    process.exit(2);
  }
}

let report;
try {
  report = measure(route(args.diagram, args["repo-root"]));
} catch (error) {
  console.error(error.message);
  process.exit(2);
}
const passed = report.failures.length === 0;

if (args.json) {
  console.log(JSON.stringify({ passed, ...report }, null, 2));
} else {
  console.log(
    `${report.boxes} boxes, ${report.edges} edges, ${report.crossings} crossings, ${report.turns} turns, canvas ${report.canvas.join("x")}`,
  );
  for (const failure of report.failures) console.log(`fix ${failure}`);
  for (const crossing of report.crossingPairs) console.log(`crossing ${crossing}`);
  console.log(passed ? "edges organized" : `${report.failures.length} organization problem(s)`);
}
