# HopeRising — Post-Audit Implementation Plan

_Last updated: 2026-03-07_

This document converts the deep audit findings into a practical, execution-ready roadmap.

---

## 1) Problems Found (কি কি সমস্যা পাওয়া গেছে)

## A. Architecture / Codebase Structure
- `app/api/` is mostly empty; secure backend layer is missing.
- Critical business logic (streak, points, entitlement assumptions) is still client-driven.
- `lib/firebase/firestore.ts` has too many responsibilities (urge, journal, analytics, progress, profile updates).
- Duplicate/overlapping components increase maintenance overhead:
  - `components/landing/FinalCTA.tsx` + `components/landing/final-cta.tsx`
  - `components/landing/ProPreview.tsx` + `components/landing/pro-preview.tsx`
- Inconsistent or duplicated type models (`types/firestore.ts` vs `types/index.ts`).

## B. Frontend UX / Accessibility
- Dashboard has high cognitive load (too many widgets shown at once).
- Some semantic mismatches in data presentation and labels.
- Non-semantic interactive elements (clickable `div`s).
- Accessibility issue: zoom restrictions in `app/layout.tsx` viewport metadata.
- Modal/drawer focus handling and keyboard support need hardening.
- Browser `alert()` used for feedback in flows that should be inline/toast-based.

## C. Backend Logic / Reliability
- Missing server-authoritative mutation layer.
- Error handling is inconsistent (mostly `console.error`).
- Potential race conditions in counter/streak-related writes.
- Type/lint debt is significant and affects confidence.

## D. Firestore / Data Design
- Flat top-level collections with repeated user filtering can become costly.
- Missing aggregation docs for dashboard-level analytics.
- Rules need stronger immutability and field-level restrictions.

## E. Security
- Entitlement/pro access can be risky if profile fields are client-writable.
- `/admin` route needs role-based authorization guard.
- Missing server-side billing truth model (Stripe webhook/custom claims flow not established).

## F. Performance
- Dashboard triggers multiple independent reads.
- Heavy animation sections may hurt low-end mobile performance.
- Overuse of large client boundaries where server rendering can reduce bundle/runtime cost.

## G. Product Gaps (Recovery SaaS)
- No accountability partner workflow.
- No adaptive just-in-time intervention engine.
- No complete relapse protocol + recovery loop.
- No structured habit replacement system.

---

## 2) Target Outcomes

By the end of this plan, HopeRising should have:

1. **Secure architecture**: privileged logic moved server-side.
2. **Scalable data model**: lower read cost + better analytics support.
3. **Premium UX**: cleaner hierarchy, better accessibility, consistent interactions.
4. **Faster dashboard**: consolidated fetch patterns and caching.
5. **Higher recovery outcomes**: intervention, relapse prevention, accountability loops.

---

## 3) Step-by-Step Implementation Plan

## Phase 0 — Baseline, Branching, and Safety Net (Day 1)

### Goals
- Freeze current baseline and create safe rollout path.

### Tasks
1. Create branch: `chore/audit-remediation-foundation`.
2. Capture baseline reports:
   - `npm run lint`
   - `npm run build`
3. Create issue tracker/tickets from this plan.
4. Document environment variables and secrets usage.

### Exit Criteria
- Baseline metrics saved.
- Work split into actionable tickets.

---

## Phase 1 — Critical Security Hardening (Day 1–3)

### Goals
- Close all immediate privilege-escalation / unauthorized write risks.

### Tasks
1. Rewrite Firestore rules with strict ownership and immutable key fields.
2. Prevent client updates for sensitive profile fields (`isPro`, points, rank-like computed fields).
3. Add admin route guard based on role/custom claims (not just logged-in status).
4. Define secure entitlement model (server-managed source of truth).

### Target Files
- `firestore.rules`
- `app/admin/page.tsx`
- `components/providers/auth-provider.tsx` (if role state is surfaced)
- `lib/firebase/firestore.ts` (remove unsafe update paths)

### Exit Criteria
- Client cannot self-upgrade or mutate protected fields.
- Admin area is role-restricted.

---

## Phase 2 — Backend/API Foundation (Day 3–6)

### Goals
- Introduce a proper mutation boundary and validation layer.

### Tasks
1. Add route handlers under `app/api/` for critical write operations:
   - urge logs
   - journal entries
   - streak/points updates
2. Add payload validation schemas (Zod).
3. Standardize API result format (`{ ok, data, error }`).
4. Add unified error handling and response codes.

### Suggested New Structure
- `app/api/urge-logs/route.ts`
- `app/api/journal/route.ts`
- `app/api/recovery/streak/route.ts`
- `lib/validation/*.ts`
- `server/services/*.ts`

### Exit Criteria
- Sensitive writes go through validated server endpoints.

---

## Phase 3 — Firestore Schema & Aggregation Refactor (Day 6–9)

### Goals
- Improve scalability for analytics and user growth.

### Tasks
1. Move toward user-scoped document model:
   - `users/{uid}/urgeLogs/{logId}`
   - `users/{uid}/journalEntries/{entryId}`
   - `users/{uid}/dailyMetrics/{date}`
2. Add aggregation documents for dashboard snapshots.
3. Define required indexes and migration strategy.
4. Provide backward compatibility read layer during migration.

### Exit Criteria
- Dashboard can rely on aggregated data (fewer reads).
- Migration path is documented and testable.

---

## Phase 4 — Dashboard Performance Refactor (Day 9–11)

### Goals
- Reduce read amplification and loading jitter.

### Tasks
1. Build one aggregated fetch endpoint: `dashboardSnapshot`.
2. Replace per-card fetching with centralized data source.
3. Add SWR/TanStack Query caching strategy.
4. Lazy-load non-critical charts and intervention components.

### Exit Criteria
- Fewer requests, faster first meaningful render, consistent loading state.

---

## Phase 5 — UI/UX Premium Consistency Pass (Day 11–14)

### Goals
- Improve clarity, perceived quality, and trust.

### Tasks
1. Remove duplicate components and dead sections.
2. Normalize naming conventions and folder structure.
3. Define design tokens (spacing, type scale, color states, radius, shadows).
4. Replace browser alerts with toasts and inline validation.
5. Reduce dashboard card density; prioritize “today-critical” blocks first.

### Exit Criteria
- Cleaner visual hierarchy and more premium, consistent UX.

---

## Phase 6 — Accessibility Compliance Pass (Day 14–15)

### Goals
- Reach strong accessibility baseline without redesigning the whole product.

### Tasks
1. Remove zoom lock from viewport metadata.
2. Replace clickable `div` patterns with semantic `button` / `a`.
3. Ensure proper modal/dialog semantics and focus trap.
4. Improve text contrast and keyboard traversal.
5. Add `prefers-reduced-motion` behavior for animated sections.

### Exit Criteria
- Core user journeys are keyboard-friendly and low-vision friendly.

---

## Phase 7 — Code Quality & Maintainability (Day 15–17)

### Goals
- Reduce bug surface and speed up future iteration.

### Tasks
1. Break `lib/firebase/firestore.ts` into domain modules:
   - `lib/firebase/recovery.ts`
   - `lib/firebase/journal.ts`
   - `lib/firebase/analytics.ts`
2. Remove `any` types and tighten interfaces.
3. Remove unused files/dependencies.
4. Enforce lint/typecheck gates in CI.

### Exit Criteria
- Clear module boundaries + reduced static analysis debt.

---

## Phase 8 — Product Outcome Features (Day 17–23)

### Goals
- Increase retention and recovery success rate.

### Tasks
1. JITAI engine (risk-time intervention prompts).
2. Relapse protocol flow (post-slip recovery routine).
3. Habit replacement planner and progress streaks.
4. Accountability partner MVP.
5. Weekly recovery insight summary.

### Exit Criteria
- Product moves from tracking-only to active behavior-change assistance.

---

## Phase 9 — QA, Observability, and Staged Release (Day 23–25)

### Goals
- Release safely and measure impact.

### Tasks
1. Add monitoring and error reporting pipeline.
2. Regression tests for auth/rules/critical API endpoints.
3. Staging QA and phased rollout.
4. Post-release KPI monitoring dashboard.

### Exit Criteria
- Stable release with measurable technical + product improvements.

---

## 4) Top 10 Priorities (Impact vs Complexity)

1. Harden Firestore rules.
2. Server-authoritative entitlement and protected fields.
3. Role-based admin authorization.
4. API layer for critical mutations.
5. Unified dashboard snapshot endpoint.
6. Type safety and lint debt reduction.
7. Remove duplicate/dead component files.
8. Accessibility fixes (zoom, semantics, focus).
9. JITAI + relapse protocol.
10. Accountability partner MVP.

---

## 5) Definition of Done (Program-Level)

This remediation program is complete when:

- No sensitive business logic remains client-authoritative.
- Security rules block unauthorized field manipulation.
- Dashboard uses aggregated snapshot data efficiently.
- Lint/type quality reaches target threshold.
- Accessibility blockers are resolved.
- New recovery-focused engagement features are live and measured.

---

## 6) Next Action (Pending Your Confirmation)

After you approve this plan, implementation starts with **Phase 1: Critical Security Hardening**.
