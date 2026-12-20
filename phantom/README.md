# Phantom

[Run the simulation](https://l1mitss.github.io/switchyard/phantom/) · [Inspect the 60-second result](https://l1mitss.github.io/switchyard/phantom/?t=60)

Thirty-six cars start evenly spaced on a 540 m loop. One brakes for two seconds. As the cars travel clockwise, a band of slow traffic moves backwards.

| At 60 seconds | Baseline | Stronger speed matching |
| --- | ---: | ---: |
| Cars below 10 km/h | 16 | 0 |
| Mean speed | 35.6 km/h | 45.2 km/h |
| Speed matching coefficient | 0.24 | 1.55 |

Only the response to the speed difference changes between runs. The model updates every 50 ms. Each strip underneath a road shows 30 seconds of speed history, with the newest row at the bottom.

Try switching braking off, changing the number of cars or dragging the timeline. Pause and select **Copy link** to share a particular moment.

## Run locally

Open [index.html](index.html) in a browser. All simulation and Canvas rendering runs locally, with no build step or network requests. Run `node verify.cjs` in this directory to check all 40 combinations of density, braking and driver response.

This simplified model assumes identical drivers in a single lane with a minimum spacing constraint. It illustrates how congestion can propagate. It does not predict driving conditions on real roads.
