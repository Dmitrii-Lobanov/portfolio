# Digital City implementation plan

Each numbered phase can span several chats. Complete one task, record evidence, then update [progress](progress.md). Check off phases after verification and any required design review. No intermediate production releases.

- [x] **0 · Preparation** — Isolated branch, preserved reference, inventory, skill, handoff and plan.
- [ ] **1 · Art direction** — Follow [the design checklist](milestones/01-art-direction.md). 1.1–1.3 complete. Phase 2 prototype built. Return to 1.4 supporting views and 1.5 review before Phase 3.
- [ ] **2 · Feasibility** — [Prototype and measurements](milestones/02-waterfront.md) complete. Visual review and device validation pending. Prototype one waterfront tower, water, lighting, fog, camera and accessible landmark. Compare with reference and [targets](performance-budget.md) on desktop and mobile. Document renderer, asset provenance, fallback, costs and fidelity gaps. Review before scaling up.
- [ ] **3 · City** — Build Tinkoff, Reliable Kanban and Edge Case Inc. separately. Connect islands with terrain, bridges and illuminated paths. Add library or studio only if selected. Verify silhouettes and label clearance at all planned camera stops.
- [ ] **4 · Homepage** — Integrate header, introduction, approved portrait treatment, project links, metrics and loading states. Compare desktop and mobile in English and Russian. Verify useful HTML without 3D.
- [ ] **5 · Interaction** — Add scroll and direct navigation, hover/focus, touch and return to overview. Test interrupted transitions, back navigation and reduced motion. Review before adding optional drag.
- [ ] **6 · Work and stories** — Complete each independently, verifying existing claims, URLs and navigation.
  - [ ] 6.1 Tinkoff workflow and performance evidence.
  - [ ] 6.2 Reliable Kanban two-tab recovery demonstration.
  - [ ] 6.3 Edge Case Inc. incident stories and episode links.
  - [ ] 6.4 Selected work overview and direct project access.
- [ ] **7 · Supporting pages** — About, writing, knowledge base, contact and footer. Verify locale parity, metadata, legacy links and portrait.
- [ ] **8 · Quality** — Test browser/device matrix, keyboard, touch, screen readers, contrast, motion, scene failures and performance. Record issues and retest fixes.
- [ ] **9 · Release** — Confirm production base and review complete diff including inherited localization. Run lint, type check, production build and preview smoke tests. Prepare rollback point and release notes. Obtain explicit final approval before merge and single deployment. Verify live routes afterward.
