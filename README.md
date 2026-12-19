# Switchyard

**An interactive metro map for exploring how routing algorithms make decisions.**

[Open the live map](https://l1mitss.github.io/switchyard/?v=e5af889e) · [Try the fewest stops route](https://l1mitss.github.io/switchyard/?v=e5af889e#0,6,2) · [Compare the algorithms](network.mjs)

[![Switchyard with the West End to Airport route highlighted on the metro map](preview.webp)](https://l1mitss.github.io/switchyard/?v=e5af889e)

The direct line from West End to Airport takes **32 minutes**. Changing trains takes **22 minutes**, even though the journey has two extra stops. Switch between the algorithms to see why.

## Try a disruption

1. Select **BFS** and open the itinerary to see the direct route.
2. Select **A\*** and run the search. Step backward or drag the timeline to inspect the frontier.
3. Choose **Close tracks**. The numbers show travel time in minutes. Close the segment between Canal and Foundry to see all three searches recalculate.
4. Use **Share route** to copy a link containing both endpoints, the algorithm and any closed tracks.

## Behind the map

The fictional network has 28 stations and 43 bidirectional connections. Travel times are fixed. Transfers and waiting add no time. The comparison bars show the fraction of the network explored, not elapsed CPU time.

| Search | Objective | How it chooses the next station |
| --- | --- | --- |
| Dijkstra | Least time | Lowest accumulated minutes |
| A* | Least time | Accumulated minutes plus an estimate of remaining time |
| BFS | Fewest stops | Lowest number of edges traversed |

A* multiplies straight-line distance by the smallest minutes-per-distance ratio in the network. That bound stays valid when a connection closes. Tied routes may use different tracks.

The [routing engine](network.mjs) records a trace for each search. The [interface](app.mjs) can replay that trace in either direction without rerunning the algorithm. At this scale a linear scan of the frontier keeps the implementation small.

## Run locally

Use a static server from the project directory. No dependencies, API keys or build step are required.

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/). Run the tests with Node.js 20 or newer.

```sh
node --test network.test.mjs
```

The [test suite](network.test.mjs) checks every ordered station pair against a separate Floyd–Warshall implementation across four closure scenarios, including a fully disconnected map.

Built by [Amar Sultan](https://github.com/l1mitss).

## Interactive tools

Set a departure time to see arrival times at each stop. Compare the journey with a fully open network, then try individual route segments as possible closures. The disruption report recalculates each alternative using the current algorithm. Save routes with their closed tracks and departure times in this browser.
