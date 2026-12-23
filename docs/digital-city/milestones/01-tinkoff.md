# 1.3a · Tinkoff financial district

[Open the static study](../references/explorations/tinkoff.html) and scroll from English to Russian. The [approach artwork](../references/explorations/tinkoff.png) is a generated interpretation of the approved skyline. It depicts an imaginary district. It is neither a photograph of bank premises nor a production 3D asset.

## Proposed sequence

1. **Overview.** Keep the numbered tower link in the [desktop composition](../desktop-spec.md) and first in the [mobile list](../mobile-spec.md). Hover or keyboard focus underlines the label and brightens the crown. Do not move the camera on focus.
2. **Approach.** As the first project section comes into view, follow the orange bridge toward the island. Lower the viewpoint and ease the spire from approximately 43% to 69% across the frame. The bridge enters from the lower right. Let the other landmarks leave the frame. Reverse with scroll and never capture wheel or touch input.
3. **Active view.** Stop at the illuminated atrium with the full crown in view. Keep the route steady. The numbered eyebrow, case heading and work link now identify the district. Avoid a duplicate floating label. Reserve the left 5–39% for copy. On narrow screens the text and action precede a right-aligned crop of the scene. The spire has only 5% headroom in the study. Reframe below any persistent header in the prototype.
4. **Open the case.** The overview link and section action each navigate directly on one click, tap or Enter. Never require finishing the approach. Preserve browser Back and the originating scroll position. Reduced motion skips the camera move. Keep all links and text in HTML when artwork or WebGL fails.

## Content and evidence

Use homeSectionCopy.cpa in src/content/home.ts and the destinations from src/components/home/cpa-section.tsx. English uses /work/cpa-platform and Russian uses /ru/work/cpa-platform. The scale refers to the platform. The 6s to 2s result refers to production p75 LCP. The image conveys no additional business claims.

Checked the static English and Russian panels at 1280 × 720 and 320 × 740. Corrected narrow grid overflow and confirmed both widths match their scroll widths. Verified accessible link names, 50px link heights and visible keyboard focus. Links target the repository metadata origin. Live endpoints, physical touch, camera motion and media failure remain untested. Review in 1.5.
