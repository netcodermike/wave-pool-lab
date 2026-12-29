# Wave Pool Lab

Wave Pool Lab is a browser simulator for comparing wave-pool concepts. Change the basin length, water depth, beach slope, or wave period and watch the resulting surface move past a gauge. Save a design as a comparison to see both gauge traces on the same chart.

[Open Wave Pool Lab](https://surfingcoder.com/apps/wave-pool-lab/)

![A wave packet crossing the basin with two gauge traces](docs/demo.webp)

## Run locally

The app uses native JavaScript modules and Canvas. It needs no build step, packages, backend, or credentials. With Python 3, run the following from the repository root and visit [localhost on port 8000](http://localhost:8000).

    python -m http.server 8000

Run the numerical checks with Node.js 22 or later.

    node --test model.test.mjs

## Compare designs

1. Start with **Gentle beach** and click **Play**. Rotate the 3D view and change the basin width, or switch to **Cross-section** for the original plot. The gauge history gives surface elevation in centimeters.
2. Click **Save as comparison**, then adjust the profile or try **Reflecting basin**. Applying a design restarts both runs on the same clock. Each run uses its own gauge location, so use the same position in meters if comparing two lengths at a fixed physical station.
3. Click **Export CSV** to download samples recorded so far. The columns give time in seconds, surface elevation in meters, and each gauge’s distance from the inlet. The data includes one sample every 0.1 seconds of simulation time.

Beach start and gauge position are given as percentages of basin length from the inlet. The beach is a linear ramp to a submerged shallow end. A slope of 35:1 means 35 horizontal meters per meter of rise. Input amplitude is the prescribed incident surface excursion from rest. It is half the incident wave height for a fully developed cycle. Wavemaker hardware and stroke are outside the model.

The inlet speed uses **c = √(g h)**. The travel-time estimate integrates **1 / √(g h(x))** from the wavemaker to the gauge. The displayed crest-to-trough value is the span between the lowest and highest sampled gauge elevations so far. It can include multiple waves and reflections.

The 3D view displays the same longitudinal surface and floor across a rectangular width. Width scales still-water volume and inlet wave power. The volume integrates the flat bottom and linear ramp exactly. The inlet and gauge wavelengths solve **ω² = g k tanh(kh)** at the current period and still-water depths. The inlet power estimate is the regular-wave energy density **ρ g H² / 8** times group speed and basin width, with freshwater density 1,000 kg/m³ and wave height **H = 2 × input amplitude**. These calculations are separate design estimates and the live solver remains one-dimensional.

## Numerical model

The simulator integrates the one-dimensional linear shallow-water system for free-surface elevation η above still water and discharge per unit width q over a fixed local depth h.

    ∂η/∂t = −∂q/∂x
    ∂q/∂t = −g h(x) ∂η/∂x

It uses elevations at cell centers and discharge at faces. Each step updates discharge from the elevation gradient, then updates elevation from the discharge divergence. The fixed time step is **0.42 Δx / √(g h_max)**. Display frames and gauge samples interpolate between adjacent steps. The inlet prescribes the incoming characteristic with a tapered sinusoidal wave packet. The far end approximates outgoing flow with a radiation condition, or sets discharge to zero for a reflecting wall.

The model assumes long waves with small amplitudes in a fully submerged basin. Warnings flag an inlet depth greater than about one-twentieth of the estimated wavelength, or modeled amplitude over 15% of local depth. These are screening thresholds. The model excludes dispersion, breaking, dry-beach run-up, and three-dimensional circulation. Use it to explore concepts before engineering design.

- [MIT notes on gravity-wave dispersion and the shallow-water approximation](https://web.mit.edu/fluids-modules/www/potential_flows/LecturesHTML/lec19bu/node5.html)
- [Clawpack’s one-dimensional shallow-water example with bathymetry](https://www.clawpack.org/gallery/pyclaw/gallery/sill.html)

## Basin design log

Apply a design, then compare volume and wave behavior at the gauge.

Use **Save reading** below the workspace to record up to six results per tab. Name each run, filter unchanged rows or move the last column to the front as a new baseline. Deltas use rounded display values with matching units. Download the full table as an offline HTML report before leaving the page. The report contains your saved text and numbers, so check the contents before sharing. Reloading clears the in-memory notebook.

![Comparison of two readings](docs/notebook.webp)
