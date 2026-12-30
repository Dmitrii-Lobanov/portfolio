---
name: digital-city
description: Plan, implement, verify or resume Dmitrii Lobanov’s Digital City portfolio redesign. Use for the waterfront city, its districts and release milestones, excluding unrelated maintenance and Engineered Objects.
---

# Digital City

1. Check `git status -sb`. Work on `digital-city-redesign` unless explicitly redirected. Preserve unrelated edits. If elsewhere, inspect branch state before switching and never recreate the branch from a different base.
2. Start with [progress](../../docs/digital-city/progress.md) and its linked active task. Treat “continue” as one bounded task. Check any outstanding review before starting dependent work. Read the [roadmap](../../docs/digital-city/implementation-plan.md) only for sequencing or scope changes.
3. For design, motion or copy, read the [baseline](../portfolio-design/SKILL.md) and [city brief](../../docs/digital-city/design-brief.md). Inspect the current page and only the relevant reference. Preserve approved files. Keep explorations separate.
4. For implementation consult [architecture](../../docs/digital-city/architecture.md), the relevant installed Next.js guides before code, and [styling](../../docs/styling.md) for CSS. For rendering or release consult [budgets](../../docs/digital-city/performance-budget.md). Check [decisions](../../docs/digital-city/decisions.md) when revisiting a choice.
5. Verify the actual result. For UI work compare desktop and narrow renders against the brief, test both languages, keyboard, touch, reduced motion and media failure. Format affected code, run Biome and type checks. Document limitations. Never claim that a mockup proves 3D interaction.
6. Record evidence in the active milestone. Keep progress short with current state, blockers and one concrete next task. Create the next milestone file when needed. Update decisions for lasting changes. Commit only scoped, verified work. Keep review and completion distinct. No push, merge or deployment without explicit authorization.

## Case studies · Guided storytelling with optional exploration

- Keep the journey in one continuous world. Use native scrolling to tell the complete story in both directions. Never require tabs, a click, a drag or a completed animation to reach an explanation.
- Give each camera stop one idea and time to read it. Move from business pressure through engineering decisions and trade-offs to outcomes. Preserve the scope of every claim and measurement in both languages.
- Use the architecture to show relationships. Camera movement, light, separation and signals should explain what changes in the system. Keep one dominant movement at a time.
- Drive camera, lighting, copy and progress from the same scroll position. Hold titles still during reading, change them deliberately between stops and keep them clear of navigation. Check interrupted and reverse travel as well as settled shots.
- Keep navigation quiet. Use small chapter markers with direct links, localized accessible names, visible focus and generous touch targets. Avoid duplicating the scene with legends, dashboard controls or repetitive cards.
- Reserve optional exploration for meaningful questions such as which identity owns a request or how an optimization changes a workflow. Preserve the visitor’s reading position.
- Reframe for mobile and shorten transitions. Keep every chapter in semantic HTML, show composed views for reduced motion and retain a readable sequence if JavaScript or WebGL fails.
