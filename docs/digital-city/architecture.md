# Current prototype

See [waterfront report](milestones/02-waterfront.md). The localized page reuses src/app/digital-city/page.tsx. The client boundary in src/components/digital-city/waterfront.tsx loads scene.ts for rendering and input, with geometry and textures in district.ts. The pre-prototype inventory below records the starting point.

## Inventory at 4db2708

- Next.js 16.2.4 App Router, React 19.2.4, Framer Motion 12, Biome. No Three.js, React Three Fiber or GSAP dependency. Rendering stack remains open.
- Start at `src/components/home/home.tsx` and `src/content/home.ts`. Preserve the existing hero, impact, project, thinking and contact content. The portrait in `src/components/hero-portrait.tsx` uses `public/my-photo-no-bg-amazed.png`.
- Inspect `src/app`, its `[locale]` routes and `src/proxy.ts` before changing navigation. Retain work detail slugs, About, Contact, Thinking, articles, knowledge base, Edge Case Inc. episodes and legacy experience/case-study entry points. Reuse header, links, metadata and language handling.
- Keep the reference PNG outside the runtime bundle. No production city model has been selected.

## Prototype proposal

Keep headings, metrics, links and fallback art in server-rendered HTML. Load one client scene progressively, with a shared mapping of district IDs to existing destinations, localized labels and camera positions. Project landmarks into HTML controls. Preserve direct links and browser history independently of the canvas.

Test a single optimized model with baked lighting, instanced windows and capped pixel ratio. Compare Three.js with React Three Fiber as needed. Prefer existing motion tools where sufficient. Measure before adding animation libraries. Release resources on unmount, pause offscreen and retain the fallback on context loss, loading failure or unsupported devices.
