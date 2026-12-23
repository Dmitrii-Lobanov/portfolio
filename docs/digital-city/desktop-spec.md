# Digital City · Desktop opening view

Phase 1.1 design proposal for review. [Approved source image](references/approved/digital-city.png), 1586 × 992. Only the overall direction is approved. Coordinates below are estimated from that frame, measured from the top left. They guide framing, not fixed CSS positions.

## What changes from the current home

At 1280 × 720 on both /en and /ru the pale inset navigation sits above a two-line gradient name and a large monochrome portrait. Both introductions occupy three lines at the current width. The Russian paragraph reaches about x530 and the English paragraph ends with “delivery.” alone. The actions start near y600. Impact sits below the viewport.

Use the open water to frame a white name and keep the skyline as the only large image in the opening view. The reference tower is just left of center, despite the brief’s “upper right” description. Its island nearly touches the surname. Preserve the diagonal from tower to dome and shift the skyline group right enough to protect the longer name. Keep the brightest high-rise near the inner edge of the city.

## Composition to test

| Element | At 1586 × 992 | Smaller desktop behavior |
| --- | --- | --- |
| Header | 4% side gutters, y20–84, clear sky behind controls | Keep 32px minimum gutters. Compact gaps before moving secondary links into a menu. |
| Introduction | x64–540, role near y200, name y250–440, paragraph near y475, action near y625 | Allow up to 38% of frame width for copy. Start higher on short screens. Let the action follow text naturally. |
| Skyline | Quiet left field. First strong highlights beyond x580. Horizon around 30% down. | Keep 32px clear beyond the actual rightmost glyph. Move the camera target and labels together. |
| Metrics | Thin rule near y840, four equal columns aligned to the outer gutters | Keep in document flow. At 1280 × 720 prioritize the work action and allow metrics below the fold. |

Base the scene on the inner desktop frame, extending sky and water on ultrawide displays. Keep the full route in view. Avoid cover cropping either endpoint. At high zoom or when labels collide, switch to an ordered list under the scene. The artwork can occupy less space.

## Type and existing content

- Start with the site's display sans and mono. Try a bold 96–120px name, line height 0.96, one line per name part. Check the breve on Дмитрий and the descender of Д. Use solid ivory on navy. Allow extra vertical space before reducing type.
- Use 15–18px orange mono for the role, 18–24px body at 1.4 line height and 16–20px semibold labels. Balance paragraph endings in both languages. Reserve up to six lines before expanding the section. Never truncate or hard-code English line breaks.
- Use the existing localized heroCopy and impactProof in src/content/home.ts. Keep the tactile work button, text contact link, and stack line. Move the stack line below the introduction if space is tight. Keep the current DL/ identity, home link, navigation order, language controls, social links and contact destination. Use a dark transparent header with an opaque backing when scrolling over highlights.
- Keep the measured impact heading and four values in order. Set figures at 40–56px with labels and visible context below. Allow Russian captions to wrap. Attribute 300k+ to platform users and retain the p75 qualifiers, including the 500ms to 150ms interaction change. Keep the production results separate from the portfolio’s performance goals.

## Landmark links and lighting

| Link | Reference target x/y | Label start x/y | Destination |
| --- | --- | --- | --- |
| 01 Tinkoff / Т-Банк | 43%, 17% · tower crown | 48%, 11% | /work/cpa-platform |
| 02 Reliable Kanban | 68%, 39% · campus roof | 72%, 32% | /work/reliable-kanban |
| 03 Edge Case Inc. | 83%, 56% · dome | 86%, 49% | /thinking/edge-case-inc |

Reuse existing locale-aware links. Edge Case Inc. opens the editorial series. Anchor each short leader to its building, then place its HTML link in nearby dark space. Leave 24px between targets and the header, and keep the last label within the right gutter by moving it above-left when necessary. Keep keyboard order 01–03, visible focus and a 44px target height. Preserve direct access without camera travel.

The warm route begins at the tower base near (45%, 36%), bends along the campus waterfront at (65%, 47%) and ends at the dome approach near (79%, 57%). Keep it below leaders. It connects destinations visually and implies no data exchange. Use amber windows, broken vertical reflections, distant cool haze and a thin rose horizon. Keep foreground silhouettes crisp. Fade reflections before the metric rule. Reserve cyan for focus or selection. At rest leave the route still. Reduced motion uses the same composition without travel.

## Portrait placement for review

Preferred study — show the existing portrait at the first transition immediately after impact, beside the product engineering introduction. Carry the portrait caption and illustrative event note with it. This keeps personal identity early without overlaying project links. Alternative — place it at the About transition with a visible About link in the opening header. Retain the original transparent asset, proportions, monochrome default and optional color reveal. Compare in 1.4 before approval.

## Later acceptance checks

Compare both locales at 1280 × 720, 1440 × 900, the reference size and ultrawide. Inspect text at 200% zoom, label collisions during travel, keyboard and touch access, contrast over the brightest frame, static fallback and reduced motion. Aim for 4.5:1 body contrast and 3:1 large type. These are future checks. No city interface was rendered in 1.1.
