# 6.1h · Tinkoff integration and polish

Local review pending at /en/work/cpa-platform and /ru/work/cpa-platform. No release actions.

## Journey

- The rail now has previous and next links around a chapter counter. Open the counter to jump to any of the 26 named stops. The native dialog supports Escape and keyboard navigation. Direct hashes and the #identity alias remain available.
- The chapter travel uses 29.86 scroll steps including the final hold, down from 47.36. The longer intervals cover the desk, entry into the application and return to the waterfront. Ordinary reading stops use one step. The camera follows measured anchors in both directions.
- Short screens use compact spacing. Extra reading space moves only the copy that needs it. Rotation remeasures the anchors before interpreting a clamped scroll position.

## Review evidence

Local Chrome 159 on the development server. Checked all 26 anchors in reduced motion at 1501 × 757 EN, 1280 × 720 RU, 390 × 844 RU and 320 × 568 EN. The chapter number and viewport bounds matched at each stop. Exercised adjacent links, the chapter index, Escape, touch emulation, keyboard activation, simulation, permission control and forced context loss. All 26 articles remained available. With JavaScript disabled and separately with WebGL blocked, the Russian performance hash reached the static copy below the header.

The local production build passed. Three fresh Chrome contexts at 1280 × 720 EN on loopback with default WebGL settings and no throttling recorded initial FCP and LCP at 188, 68 and 72 ms, CLS 0 in the initial observation window and 349,840 bytes transferred for JavaScript per load. These measurements cover the initial page, not time to 3D readiness. The production preview retained stop 19 through viewport changes to 844 × 390, 390 × 844, 1501 × 757, 844 × 390 and 1280 × 720. TypeScript, scoped Biome and diff checks passed.

Physical phone, Safari, assistive technology and field performance remain unverified. Local measurements do not establish accessibility conformance or production percentiles.

Next task is hands-on review of the integrated local case study.
