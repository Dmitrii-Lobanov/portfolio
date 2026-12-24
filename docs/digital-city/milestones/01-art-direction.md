# Phase 1 · Art direction

- [x] **1.1 Desktop** — Inspect the rendered homepage in both languages and the [approved PNG](../references/approved/digital-city.png). Document composition, typography, safe text areas, portrait options, label anchors, route and lighting in a desktop spec. Identify copy or layout conflicts. Reuse the selected concept. No runtime edits.
- [x] **1.2 Mobile** — Explore one narrow composition with accessible project links and space for Russian copy. Verify reading order and fallback.
- [x] **1.3 Districts** — One study per landmark. Define approach view, active state and connection to the real project.
- [x] **1.4 Supporting views** — Resolve portrait, About, knowledge base, contact and footer. Decide whether additional districts are justified.
- [ ] **1.5 Review** — Compare compositions together. Record approvals and open issues after the prototype and before full city construction.

Save new drafts under `../references/explorations/` relative to this file. Create that directory when needed. Log evidence, review status and next action after each task.

### 1.1 evidence

Reviewed the settled /en and /ru homepages in the local development preview at 1280 × 720 and compared them with the unchanged 1586 × 992 PNG. Checked project destinations against rendered links. [Desktop spec](../desktop-spec.md) records the findings and proposed layout. Desktop review remains open for 1.5. Next is 1.2 mobile.

### 1.2 evidence

[Mobile spec](../mobile-spec.md) and [paired study](../references/explorations/mobile.html). Checked bilingual reading order, link targets, focus and narrow widths. Corrected and retested missing artwork. Proposal pending review in 1.5.

### 1.3 District studies

- [x] [1.3a Tinkoff](01-tinkoff.md) — Bilingual approach study verified at desktop and narrow widths. Motion proposed. Review pending.
- [x] [1.3b Reliable Kanban](01-kanban.md) — Campus approach, active state and project link.
- [x] [1.3c Edge Case Inc.](01-observatory.md) — Observatory approach, active state and investigation series link.

### 1.4 Supporting views

[Static bilingual study](../references/explorations/supporting.html) · [EN desktop](../references/explorations/study-en1280.png) · [EN mobile](../references/explorations/study-en390.png) · [RU desktop](../references/explorations/study-ru1280.png) · [RU mobile](../references/explorations/study-ru390.png). These are separate layout excerpts grouped for comparison. Shared navigation and full page content stay in the application.

- Recommend showing the original portrait immediately after impact with the product engineering introduction, caption, illustrative event note and direct About link. Keep monochrome by default. The static hover approximates the existing proximity effect. Option B below each footer moves the portrait to About, delaying personal identity until a second page.
- Give About a quiet paper surface. Pair the existing introduction with five working questions. Stack the questions after the introduction on mobile. Follow with the existing experience and speaking material during integration.
- Use the observatory as a backdrop for the knowledge base. A small runnable-by-hand JavaScript example demonstrates retained state. Keep separate paths to the Wiki, the case study and the handbook. Preserve the curriculum and availability labels in the eventual page.
- Return to the wider harbor for contact. Keep email first, then a compact footer with identity, knowledge base and professional links. The proposed footer replaces the existing tagline in this study only.
- Keep three landmarks. The Wiki exemplifies the same investigation theme as the observatory. Contact closes the journey with an overview. Neither needs another camera stop or a competing marker.

Reviewed current routes and captured both languages in local Chrome. Checked widths 1280, 901, 390 and 320 with JavaScript off, keyboard focus, 48px minimum link height, touch disclosure and no horizontal overflow. At 320 tested reduced motion with PNGs blocked and reserved portrait space. Localized portfolio destinations returned HTTP 200 on the local build. External links and physical devices untested. CSS Biome and TypeScript passed. No runtime edits. Await supporting view feedback before 1.5.
