# Digital City · Narrow opening view

[Open the standalone EN and RU study](references/explorations/mobile.html) in a browser. The panels share the [waterfront study](references/explorations/waterfront.png), a generated 3:2 variation of the approved desktop scene. This is a static proposal for review, outside the application.

## Reading and touch order

1. Home and contact sit above the role, two-line name and complete localized introduction. The study isolates the hero. Keep language switching and the remaining navigation accessible in the eventual mobile header.
2. Keep the primary work link before the scene. Allow the Russian paragraph to grow naturally. At 390px it took five lines versus four in English. Use 6% gutters, 16px body text and a name sized at 16% of the panel width.
3. Show all three landmarks from left to right with the orange route intact. No floating labels or required gestures. The picture is decorative. Use this still as the visual reference for reduced motion and unavailable 3D.
4. Provide three full-width links in landmark order. Tinkoff / Т-Банк opens the CPA case study, Reliable Kanban opens the product case study and Edge Case Inc. opens the investigation series. Keep the labels visible independently of focus, animation or image loading.
5. The stack line closes this study. Follow it with the existing impact content in document order, stacking values when captions need space. Defer portrait placement to 1.4.

## Evidence and limits

Browser checks at 320 and 390 CSS pixels found no horizontal overflow in either language. Header and work links measured 48px high and project rows 56px. Inspected accessible names, link order and visible keyboard focus. The study uses no JavaScript. With the PNG missing, both 390px image regions collapsed from 260px to zero after correcting an initial empty gap.

The links use the repository metadata origin and localized route paths. Live destinations and physical touch devices were not tested. Recheck with production fonts, reserve space during loading to prevent layout shift, and verify image failure, zoom and localized routing in the app.
