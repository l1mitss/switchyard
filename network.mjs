// Schematic coordinates in SVG units. All travel times are whole minutes.
export const stations = [
  ["West End", 80, 260],
  ["Orchard", 187, 260],
  ["Museum", 295, 260],
  ["Central", 450, 260],
  ["Forum", 596, 260],
  ["Eastgate", 732, 260],
  ["Airport", 854, 260],
  ["Summit", 118, 88],
  ["Pines", 235, 88],
  ["Library", 368, 88],
  ["North Park", 488, 88],
  ["Beacon", 636, 88],
  ["Marina", 805, 88],
  ["Hilltop", 80, 174],
  ["Market", 295, 174],
  ["Opera", 450, 174],
  ["Gardens", 596, 174],
  ["Expo", 732, 174],
  ["Old Town", 187, 365],
  ["Arcade", 295, 365],
  ["Canal", 450, 365],
  ["Foundry", 596, 365],
  ["Stadium", 732, 365],
  ["Harbor", 112, 470],
  ["Pier", 295, 470],
  ["Southbank", 450, 470],
  ["Docks", 596, 470],
  ["Bayfront", 805, 470],
];
export const lines = [
  ["Crosstown", "#e94b29", [0, 1, 2, 3, 4, 5, 6], [3, 3, 9, 8, 5, 4]],
  [
    "Coastal",
    "#127ab8",
    [7, 8, 14, 2, 19, 24, 25, 26, 27],
    [3, 2, 2, 2, 3, 4, 4, 4],
  ],
  ["Park", "#138568", [13, 1, 18, 23], [3, 2, 2]],
  ["Park", "#138568", [13, 8, 9, 10, 15, 3, 20, 25], [4, 3, 3, 2, 3, 2, 3]],
  [
    "Loop",
    "#8852bb",
    [18, 19, 20, 21, 22, 5, 17, 11, 16, 4, 21],
    [3, 3, 2, 3, 2, 3, 2, 3, 3, 2],
  ],
  ["Coastal", "#127ab8", [10, 11, 12, 17, 6], [2, 3, 2, 3]],
  ["Crosstown", "#e94b29", [9, 15, 16, 17], [3, 2, 2]],
  ["Park", "#138568", [22, 27], [3]],
  ["Coastal", "#127ab8", [23, 24], [3]],
];
export const edges = lines.flatMap(([line, color, ids, times]) =>
  times.map((minutes, i) => ({
    a: ids[i],
    b: ids[i + 1],
    line,
    color,
    minutes,
  })),
);
const adj = stations.map(() => []);
edges.forEach(({ a, b, minutes }, id) => {
  adj[a].push([b, minutes, id]);
  adj[b].push([a, minutes, id]);
});
function distance(a, b) {
  return Math.hypot(
    stations[a][1] - stations[b][1],
    stations[a][2] - stations[b][2],
  );
}
// Even at the fastest observed speed a straight-line journey cannot cost more than a real path.
const rate = Math.min(...edges.map((e) => e.minutes / distance(e.a, e.b)));
export const modes = ["Dijkstra", "A*", "BFS"];
export function solve(from, to, mode, blocked = new Set()) {
  const cost = stations.map(() => Infinity),
    prev = [],
    open = new Set([from]),
    seen = new Set(),
    trace = [];
  cost[from] = 0;
  const priority = (i) =>
    cost[i] + (mode === "A*" ? distance(i, to) * rate : 0);
  while (open.size) {
    const u = [...open].reduce((a, b) => (priority(a) <= priority(b) ? a : b));
    open.delete(u);
    seen.add(u);
    if (u !== to)
      for (const [v, weight, id] of adj[u]) {
        if (seen.has(v) || blocked.has(id)) continue;
        const next = cost[u] + (mode === "BFS" ? 1 : weight);
        if (next < cost[v]) {
          cost[v] = next;
          prev[v] = [u, id];
          open.add(v);
        }
      }
    trace.push({ u, frontier: [...open], cost: cost[u] });
    if (u === to) break;
  }
  const path = [],
    track = [];
  if (seen.has(to)) {
    let u = to;
    while (u !== from) {
      path.unshift(u);
      const [parent, id] = prev[u];
      track.unshift(id);
      u = parent;
    }
    path.unshift(from);
  }
  return {
    mode,
    path,
    track,
    minutes: path.length
      ? track.reduce((sum, id) => sum + edges[id].minutes, 0)
      : null,
    trace,
  };
}
