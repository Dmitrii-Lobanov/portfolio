# 6.1f · Performance

Local review pending. Start at /en/work/cpa-platform#platform-replacement or /ru/work/cpa-platform#platform-replacement and scroll in either direction. Direct entry is #platform-performance.

- 19 and 20 compare production p75 LCP on critical pages (6 s to 2 s) and INP (500 ms to 150 ms, down 70%). Optional real-time replays run on the existing render loop. Stop a replay or leave the chapter to cancel it. The comparison uses the reported durations, not a live benchmark.
- 21 illustrates reserved space and a smaller shift as data arrives. The p75 CLS scores of 0.3 and 0.1 are unitless. The drawing is illustrative.
- 22 shows 13 of 20 equal segments remaining after a 35% reduction in unnecessary React renders. The baseline is normalized for measured workflows, separate from the production percentiles.
- The four stops replace the performance summary and repeated contribution entry. The existing renderer creates the comparison geometry on approach. Reduced motion uses settled comparisons. The full copy remains available without WebGL.

Local development verification covered Chrome desktop at 1501 × 757 EN and 1280 × 720 RU, emulated touch at 390 × 844 EN and 320 × 568 RU, reduced motion at 320px, keyboard replay, cancellation, chapter links, returning to onboarding and forced WebGL loss. Fixed accumulated vertical offset on short screens. Scoped Biome, TypeScript and diff checks passed. Physical device and production rendering performance remain unverified.

Next after approval is 6.1g, release and finale.
