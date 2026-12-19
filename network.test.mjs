import test from "node:test";
import assert from "node:assert/strict";
import { stations, edges, modes, solve } from "./network.mjs";

// Independent all-pairs reference using Floyd–Warshall.
function reference(cuts, weighted) {
  const d = stations.map((_, a) =>
    stations.map((_, b) => (a === b ? 0 : Infinity)),
  );
  edges.forEach(({ a, b, minutes }, i) => {
    if (!cuts.has(i)) d[a][b] = d[b][a] = weighted ? minutes : 1;
  });
  for (const k of d.keys())
    for (const row of d)
      for (const j of d.keys()) row[j] = Math.min(row[j], row[k] + d[k][j]);
  return d;
}
for (const cuts of [
  new Set(),
  new Set([0]),
  new Set([1, 5, 12, 17, 20, 22, 29]),
  new Set(edges.keys()),
]) {
  test("All station pairs with " + cuts.size + " closed tracks", () => {
    const time = reference(cuts, true),
      hops = reference(cuts, false);
    for (const a of stations.keys())
      for (const b of stations.keys())
        for (const mode of modes) {
          const { track, path, minutes, trace } = solve(a, b, mode, cuts);
          assert.equal(new Set(trace.map((t) => t.u)).size, trace.length);
          if (time[a][b] === Infinity) {
            assert.equal(minutes, null);
            assert.deepEqual(path, []);
            continue;
          }
          assert.equal(path[0], a);
          assert.equal(path.at(-1), b);
          if (mode === "BFS") assert.equal(track.length, hops[a][b]);
          else assert.equal(minutes, time[a][b]);
          track.forEach((id, i) => {
            assert(!cuts.has(id));
            const { a, b } = edges[id];
            assert([a, b].includes(path[i]) && [a, b].includes(path[i + 1]));
          });
        }
  });
}
