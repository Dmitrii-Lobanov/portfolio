# Phase 2 · Waterfront feasibility review

Run `npm run dev` and open [/en/digital-city](http://localhost:3000/en/digital-city) or [/ru/digital-city](http://localhost:3000/ru/digital-city) on the port Next prints. The unprefixed /digital-city also works. This isolated, noindex route retains the existing header. The home route remains unchanged.

Drag horizontally across the scene, or use the camera slider with touch or arrow keys. The projected tower label and the text action open the localized CPA case directly. The slider follows dragging. Reduced motion removes easing. With JavaScript off, unavailable WebGL2 or lost context, a separate SVG illustration and the HTML case link remain.

## Implementation and limits

Three.js 0.188 loads on demand. All geometry, seeded façade textures, skyline, lights, bridge and fallback SVG are authored in the repository. No third-party model or generated study PNG is loaded. The sky and mountains are a flat procedural backdrop. The harbor uses Three's Reflector with a 512-square render target and custom ripple distortion. Reflections follow camera changes. The surface does not animate at rest. Rendering stops at rest or offscreen. The main buffer is capped at 1.5 million pixels and 1.5 times CSS resolution.

Compare [desktop](../references/phase-2/final1280.png) and [mobile](../references/phase-2/final390.png) with the [tower reference](../references/explorations/tinkoff.png). The bridge bend and stepped crown read clearly. The circular island, repeated windows, plain roofs, trees and mountain silhouettes are more stylized than the reference. Review materials, water highlights and shore detail before reusing this treatment. This is one district with a bounded orbit, not the city tour.

## Production build observations

Local headless Chrome on macOS, unthrottled localhost, fresh browser context for each of three loads per viewport. LCP is in milliseconds. Resource transfer sums browser resource entries in KiB, excluding the HTML document. Baseline is the existing homepage, so the difference is not a bundle-size attribution.

| View | LCP samples | Resource KiB | CLS |
| --- | --- | --- | --- |
| [Home 1280 × 800](../references/phase-2/base1280.png) | missing, 68, 88 | 280 | 0 |
| Prototype 1280 × 800 | 148, 76, 104 | 370 | 0 |
| [Home 390 × 844](../references/phase-2/base390.png) | 208, 88, 64 | 275 | 0 |
| Prototype 390 × 844 | 152, 248, 60 | 364 | 0 |

One baseline run reported no LCP within the sample window. LCP does not measure WebGL readiness. A 1.5-second slider sweep recorded about 60 animation callbacks/sec at 1280, 390 and 320 CSS pixels. This is not a GPU presentation or physical phone benchmark. Before scaling, measure frame times, memory across repeated visits, scene readiness and input latency on target devices. Keep the current pixel caps and a provisional 400 KiB local resource budget for this route until then.

Verified production build, TypeScript, focused Biome checks, keyboard input, pointer drag, emulated touch, reduced-motion layout, no horizontal overflow, context loss, navigation in both languages and a no-JavaScript case link. The shared stylesheet check passed with 162 warnings. Field performance and visual approval remain open.

## Phase 2 refinement · Tinkoff

Compare the [previous opening](../references/phase-2/final1280.png), [refined desktop](../references/phase-2/refined1280.png), [refined phone](../references/phase-2/refined390.png) and [art direction](../references/explorations/tinkoff.png).

- Glass uses a view-dependent sky approximation, directional highlights, grouped warm windows and metal fins. It does not reflect neighboring buildings. The waterfront and lobby have local lights.
- A seeded sky texture layers clouds, mountain ridges, mist and far-shore lights. The background stays fixed during orbit. Lowering the viewpoint puts more of the towers against the sky.
- The quay follows a variable radius with terraced edges, pavers, benches, clustered foliage and lanterns. Continuous translucent tubes soften bridge lights. The water samples its reflection at five vertical offsets for softer broken highlights.

Tested a production build on localhost using the same Chrome harness. Three fresh contexts per size gave 371 KiB at 1280 × 800 and 366 KiB at 390 × 844, with zero observed layout shift. LCP samples were 104/80/56 ms and 76/64/64 ms respectively. These figures exclude GPU readiness. Verified the camera sweep, slider keyboard response, pointer drag, emulated touch, localized case navigation, context loss and no-JS link. Included a 320 × 844 reduced-motion run. No horizontal overflow. TypeScript, build and focused Biome checks passed. Shared styles still have 162 warnings.

Review remains open. The repeated building shapes, angular foliage and simplified backdrop still differ from the cinematic study. Validate physical phone GPU cost before extending the scene to all districts.

## Phase 2 second refinement

Compare [desktop](../references/phase-2/gold1280.png) and [mobile](../references/phase-2/gold390.png) with [Tinkoff](../references/explorations/tinkoff.png). Darker glass and denser office floors frame a narrower stepped tower with a longer visible spire. The surrounding roofs vary in height. Blurred ridges and warmer reflection highlights separate the skyline from the harbor. The glass still approximates sky reflections and the shoreline remains stylized.

Same local Chrome production harness, three fresh loads each. Desktop transferred 372 KiB with LCP 260/60/60 ms. Mobile transferred 367 KiB with LCP 64/72/96 ms. No layout shift or horizontal overflow observed. Both locales, keyboard, drag, emulated touch, 320 px reduced motion, context loss and no-JS link passed. Build, TypeScript and focused Biome checks passed. Visual approval and physical phone GPU checks remain open.

**Review outcome** — Visual direction approved by the user at `98a5181`. Physical phone checks remain open.

## Scroll journey

This supersedes the slider instructions above. Run the local preview and scroll /en/digital-city or /ru/digital-city. The opening frames both islands. Scroll forward to descend toward Tinkoff, orbit the tower and follow the illuminated bridge to the twin Kanban studios. Scroll back to retrace the same path. The projected labels open the cases directly. In-page links jump between stops. Reduced motion keeps a single overview. The SVG and ordinary project links remain when WebGL is unavailable.

The camera and look target follow paired splines timed to the real section offsets. Native scrolling stays in control. The backdrop tracks the waterline vertically but is still a flat sky. The campus is an approach model. The observatory and remaining city are outside this review.

Checked the local production build in Chrome at 1280 and 390 CSS pixels in English and 1024 and 320 in Russian, including 320 reduced motion. Inspected opening, approach, orbit, turn and arrival frames. Verified wheel reversal, keyboard anchor navigation, emulated touch return, context loss and no-JS case links. No horizontal overflow observed. TypeScript and scoped Biome passed. Screenshots sampled at reduced pixel density for layout inspection. No physical GPU or full-resolution performance conclusions. Await interactive review.

## Observatory extension

Start at /en/digital-city#kanban or /ru/digital-city#kanban and scroll down. A second spline begins at the original campus pose, rounds the west exit and follows the bridge to a rocky headland. Scroll opens two glass panels and lifts the telescope. Reverse to return to the same campus pose. Marker 03 and the text action open the localized investigation series. Overview returns to the harbor.

Production build, focused Biome checks and TypeScript passed. Checked Chrome at 1280 and 390 in English and 1024 and 320 in Russian, including 320 reduced motion. Reviewed approach and return frames, corrected overlapping mobile labels, checked keyboard activation from Kanban, emulated touch, context loss, no-JS links and both localized series routes. The arrival marker opened the English index. Reduced motion retains the fixed overview. The fallback SVG remains the original waterfront with accessible text links. Physical phone performance and interactive approval are pending.

## Rooftop studio

Start at /en/digital-city#observatory or /ru/digital-city#observatory and scroll through the rooftop approach to #studio. The camera rises over the harbor and settles at the desk facing the skyline. The main screen samples the original transparent portrait in monochrome at its native proportions. The adjacent screen shows the illustrative event trace. About opens the localized biography. Overview retraces the route. Reduced motion and WebGL loss use the portrait in the document.

Verified production build, TypeScript, focused Biome, Chrome desktop and emulated mobile layouts in both languages, reverse scrolling, keyboard and touch navigation, reduced motion at 320px, WebGL loss and four no-JS chapter links. Localized About routes returned HTTP 200. Physical phone performance and visual approval remain open.
