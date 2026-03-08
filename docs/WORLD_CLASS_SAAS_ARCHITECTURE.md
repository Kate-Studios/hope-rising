# HopeRising — World-Class SaaS Architecture Blueprint

_Version 1.0 · Based on the full technical + product audit_

---

## 1) Architecture Vision

HopeRising should evolve from a client-heavy Firebase app into a **secure, modular, event-driven SaaS platform** optimized for:

- addiction recovery outcomes,
- high daily engagement,
- predictable billing/security,
- and scale to 10K+ active users without major rewrites.

### Core Principles

1. **Server-authoritative business logic** for streaks, points, entitlement, analytics aggregates.
2. **Domain-based module boundaries** (recovery, journal, analytics, billing, accountability, interventions).
3. **API-first backend contracts** with strict validation and typed responses.
4. **Event-driven async workflows** for insights, notifications, and heavy analytics.
5. **Security by default** (RBAC, immutable fields, least privilege).
6. **Performance by design** (aggregated reads, caching, lazy hydration, background jobs).

---

## 2) Improved Folder Structure (Production-Grade)

> This structure keeps Next.js App Router, but introduces clear backend + domain layers.

```txt
hope-rising/
├─ app/
│  ├─ (marketing)/
│  │  ├─ page.tsx
│  │  ├─ pricing/page.tsx
│  │  └─ ...
│  ├─ (auth)/
│  │  ├─ login/page.tsx
│  │  ├─ signup/page.tsx
│  │  └─ onboarding/page.tsx
│  ├─ (dashboard)/
│  │  ├─ dashboard/page.tsx
│  │  ├─ analytics/page.tsx
│  │  ├─ journal/page.tsx
│  │  ├─ program/page.tsx
│  │  ├─ accountability/page.tsx
│  │  └─ settings/page.tsx
│  ├─ admin/
│  │  └─ page.tsx
│  ├─ api/
│  │  └─ v1/
│  │     ├─ recovery/
│  │     │  ├─ urge-logs/route.ts
│  │     │  ├─ streak/route.ts
│  │     │  └─ intervention/route.ts
│  │     ├─ journal/
│  │     │  └─ entries/route.ts
│  │     ├─ analytics/
│  │     │  └─ dashboard-snapshot/route.ts
│  │     ├─ billing/
│  │     │  ├─ checkout/route.ts
│  │     │  └─ portal/route.ts
│  │     └─ webhooks/
│  │        └─ stripe/route.ts
│  └─ layout.tsx
│
├─ modules/
│  ├─ recovery/
│  │  ├─ ui/
│  │  ├─ application/
│  │  │  ├─ commands/
│  │  │  ├─ queries/
│  │  │  └─ services/
│  │  ├─ domain/
│  │  │  ├─ entities/
│  │  │  ├─ value-objects/
│  │  │  └─ rules/
│  │  └─ infrastructure/
│  │     ├─ repositories/
│  │     └─ mappers/
│  ├─ journal/
│  ├─ analytics/
│  ├─ interventions/
│  ├─ accountability/
│  ├─ billing/
│  └─ admin/
│
├─ server/
│  ├─ auth/
│  │  ├─ require-user.ts
│  │  └─ require-role.ts
│  ├─ db/
│  │  ├─ firebase-admin.ts
│  │  └─ transactions/
│  ├─ jobs/
│  │  ├─ nightly-aggregates.ts
│  │  ├─ risk-window-scoring.ts
│  │  └─ notification-dispatch.ts
│  ├─ events/
│  │  ├─ event-bus.ts
│  │  └─ handlers/
│  ├─ validation/
│  │  ├─ recovery.schema.ts
│  │  ├─ journal.schema.ts
│  │  └─ billing.schema.ts
│  └─ observability/
│     ├─ logger.ts
│     ├─ metrics.ts
│     └─ tracing.ts
│
├─ components/
│  ├─ ui/                # design-system primitives
│  ├─ shared/            # reusable app-agnostic components
│  └─ feature/           # thin view wrappers around modules/* UI
│
├─ lib/
│  ├─ env.ts
│  ├─ constants.ts
│  ├─ firebase/
│  │  ├─ client.ts
│  │  └─ app-check.ts
│  └─ utils/
│
├─ types/
│  ├─ api.ts
│  ├─ domain.ts
│  └─ firestore.ts
│
├─ tests/
│  ├─ unit/
│  ├─ integration/
│  └─ e2e/
│
├─ infra/
│  ├─ firestore.rules
│  ├─ firestore.indexes.json
│  ├─ cloud-functions/
│  └─ terraform-or-gcp-config/
│
└─ docs/
   ├─ ARCHITECTURE.md
   ├─ DATA_MODEL.md
   ├─ API_CONTRACTS.md
   └─ SECURITY_MODEL.md
```

---

## 3) Database Schema (Firestore + Aggregation Design)

## 3.1 Core Collections

### `users/{uid}` (public-safe profile)
```ts
{
  uid: string,
  email: string,
  displayName: string,
  timezone: string,
  onboardingCompleted: boolean,
  currentPlan: "free" | "pro" | "elite",
  createdAt: Timestamp,
  updatedAt: Timestamp,
}
```

### `user_private/{uid}` (sensitive/private)
```ts
{
  recoveryStage: "early" | "stabilizing" | "momentum" | "resilient",
  riskLevel: "low" | "medium" | "high",
  triggerTags: string[],
  emergencyContacts: Array<{ name: string; channel: "sms" | "email" | "inapp" }>,
  notificationPrefs: {
    morningPlan: boolean,
    riskWindowAlerts: boolean,
    eveningReflection: boolean,
  },
  updatedAt: Timestamp,
}
```

### `users/{uid}/urge_logs/{urgeId}`
```ts
{
  createdAt: Timestamp,
  intensity: number,        // 1-10
  triggerType: string,      // lonely, stress, boredom, late-night, social-media
  context: string,
  actionTaken: string,      // breathing, walk, prayer, call, block-site
  outcome: "resolved" | "relapsed" | "ongoing",
  durationMinutes?: number,
  source: "manual" | "prompt",
}
```

### `users/{uid}/journal_entries/{entryId}`
```ts
{
  createdAt: Timestamp,
  mood: number,             // 1-10
  energy: number,           // 1-10
  gratitude: string,
  reflection: string,
  tags: string[],
  linkedUrgeId?: string,
}
```

### `users/{uid}/daily_metrics/{yyyy-mm-dd}` (materialized aggregates)
```ts
{
  date: string,
  urgesCount: number,
  urgesResolved: number,
  relapses: number,
  journalCount: number,
  actionTasksCompleted: number,
  sleepHours?: number,
  recoveryScore: number,    // 0-100
  streakDayAtClose: number,
  updatedAt: Timestamp,
}
```

### `users/{uid}/program_progress/{programId}`
```ts
{
  programId: string,
  startedAt: Timestamp,
  currentWeek: number,
  currentDay: number,
  completionPercent: number,
  status: "active" | "paused" | "completed",
  checkpoints: Array<{ stepId: string; completedAt: Timestamp }>,
}
```

### `entitlements/{uid}` (server-managed)
```ts
{
  plan: "free" | "pro" | "elite",
  status: "active" | "trialing" | "past_due" | "canceled",
  source: "stripe",
  currentPeriodEnd: Timestamp,
  features: {
    aiCoach: boolean,
    advancedAnalytics: boolean,
    accountability: boolean,
  },
  updatedAt: Timestamp,
}
```

### `accountability_pairs/{pairId}`
```ts
{
  userA: string,
  userB: string,
  status: "invited" | "active" | "paused" | "ended",
  privacyLevel: "summary" | "alerts-only" | "full",
  createdAt: Timestamp,
  updatedAt: Timestamp,
}
```

### `users/{uid}/intervention_events/{eventId}`
```ts
{
  createdAt: Timestamp,
  triggerReason: "risk-window" | "high-intensity-urge" | "inactivity",
  interventionType: "breathing" | "grounding" | "accountability-ping" | "lock-mode",
  acknowledged: boolean,
  resolved: boolean,
  effectivenessScore?: number,
}
```

---

## 3.2 Firestore Rule Strategy (High-Level)

1. User can read/write only within own namespace: `users/{uid}/...` where `request.auth.uid == uid`.
2. `entitlements/{uid}` is **read-only for user** and **write-only for server/webhook**.
3. Immutable fields: ownership IDs, createdAt, billing source.
4. Admin routes use custom claims (`role: admin`).
5. Validate basic shape and types in rules + full schema validation server-side.

---

## 3.3 Required Indexes

- `urge_logs`: by `createdAt desc`, by `triggerType + createdAt`, by `outcome + createdAt`.
- `journal_entries`: by `createdAt desc`, by `tags array-contains + createdAt`.
- `daily_metrics`: by date range queries.
- `intervention_events`: by `triggerReason + createdAt`.

---

## 4) Feature Architecture (Domain Modules)

## 4.1 Bounded Contexts

1. **Identity & Access**
   - Auth, onboarding status, role claims, session policy.

2. **Recovery Core**
   - Streak engine, urge logs, relapse handling, coping actions.

3. **Intervention Engine (JITAI)**
   - Rule-based risk scoring, just-in-time prompts, emergency workflows.

4. **Journaling & Reflection**
   - Daily prompts, structured post-urge and post-relapse reflection.

5. **Programs & Habit Replacement**
   - Structured recovery curriculum, daily habit loops, replacements.

6. **Analytics & Insights**
   - Daily metrics, trend analysis, trigger pattern detection.

7. **Accountability**
   - Partner invite, check-ins, SOS protocol, privacy settings.

8. **Billing & Entitlements**
   - Stripe checkout/portal/webhooks, feature gating.

9. **Admin & Operations**
   - Risk dashboards, abuse moderation, cohort outcomes.

---

## 4.2 Command/Query Pattern

- **Commands (write):** via API routes + server transactions.
- **Queries (read):** aggregated snapshots for dashboard + cursor pagination for logs.

Example flow:

1. Client posts `POST /api/v1/recovery/urge-logs`
2. Server validates input (Zod)
3. Transaction writes urge + updates daily metric
4. Emits domain event: `urge.logged`
5. Async handler may trigger intervention and notification

---

## 4.3 Event Catalog (for scale)

- `urge.logged`
- `urge.resolved`
- `relapse.recorded`
- `journal.entry.created`
- `streak.recomputed`
- `risk.window.high`
- `accountability.sos.sent`
- `billing.subscription.updated`

These events power background jobs and decouple heavy workflows from request latency.

---

## 5) Dashboard Layout (World-Class UX Information Architecture)

## 5.1 Layout Goals

- Reduce overwhelm.
- Prioritize “what should I do right now?”.
- Turn data into recovery actions.

## 5.2 Recommended Layout (Desktop)

### Row 1 — Recovery Command Center
1. **Recovery Score + Streak Hero**
2. **Current Risk Level & Window**
3. **Primary CTA**: “Start 2-Min Intervention” / “Log Urge” / “Daily Check-in”

### Row 2 — Today Action Loop
1. **Daily Plan (3 micro commitments)**
2. **Urgent Interventions card** (only if medium/high risk)
3. **Habit Replacement tracker**

### Row 3 — Insight Strip
1. 7-day urges trend
2. Trigger pattern heatmap
3. Journal consistency + mood trend

### Row 4 — Accountability + Reflection
1. Accountability check-in status
2. Evening reflection prompt
3. Weekly review and next-step recommendation

## 5.3 Mobile Order

1. Hero (score/streak/risk)
2. Primary action button
3. Urgent intervention card
4. Daily plan checklist
5. Trends (collapsed)
6. Accountability + reflection

## 5.4 UX Rules

- Max 1 primary CTA visible at a time.
- Progressive disclosure for analytics (expand on demand).
- High-risk state switches UI into intervention-first mode.
- Every metric should map to an actionable next step.

---

## 6) Scalable Backend Design

## 6.1 Service Topology

### Synchronous Layer (user-facing)
- Next.js Route Handlers (`app/api/v1/*`) as BFF/API gateway.
- Firebase Auth token verification.
- Firebase Admin SDK for privileged writes.

### Asynchronous Layer (background)
- Cloud Functions / Cloud Run jobs for:
  - nightly aggregate materialization,
  - risk scoring,
  - notification dispatch,
  - streak correction and anomaly detection.
- Optional queue: Pub/Sub or Cloud Tasks for retries and delayed jobs.

### Data Layer
- Firestore (OLTP user data)
- BigQuery (optional OLAP/product analytics)
- Redis/Upstash (rate limits + short TTL cache)

---

## 6.2 API Design Standards

- Versioning: `/api/v1/...`
- Idempotency key for critical writes (urge log create, payment status sync).
- Response contract:

```ts
type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string; details?: unknown } };
```

- Uniform error codes (`AUTH_REQUIRED`, `FORBIDDEN`, `VALIDATION_ERROR`, `RATE_LIMITED`, `CONFLICT`).

---

## 6.3 Security Model

1. Firebase Auth + App Check.
2. RBAC via custom claims (`user`, `coach`, `admin`).
3. Firestore rules enforce ownership and immutable fields.
4. Sensitive writes only via server/Admin SDK.
5. Stripe webhooks update `entitlements/{uid}` as source-of-truth.
6. Rate limiting on write-heavy endpoints.
7. Audit logging for entitlement/admin actions.

---

## 6.4 Reliability + Observability

- Sentry for API and client runtime errors.
- Structured logs with request IDs.
- Metrics: API latency p95, error rate, queue retries, write conflicts.
- Alerting for webhook failures, rule rejections spike, login anomalies.

---

## 6.5 Performance Targets

- Dashboard initial payload: < 150KB critical JSON.
- P95 API response: < 300ms for standard reads.
- Dashboard first meaningful paint: < 2.5s on mid-tier mobile.
- Firestore read count per dashboard load reduced by 60–80% via snapshot aggregation.

---

## 7) Suggested Rollout Plan (Architecture Migration)

1. **Week 1:** Security rules + entitlement hardening + admin RBAC.
2. **Week 2:** API v1 for recovery/journal writes + validation + error contracts.
3. **Week 3:** Aggregated dashboard snapshot + caching.
4. **Week 4:** Intervention engine + accountability foundations.
5. **Week 5+:** Analytics warehouse + advanced prediction models.

---

## 8) Executive Summary

This architecture transforms HopeRising into a **secure, scalable, behavior-change SaaS platform**:

- Modular domain architecture,
- robust Firestore schema with server-authoritative writes,
- event-driven backend,
- action-first dashboard UX,
- and clear path to advanced recovery intelligence.

If implemented in phases, you will significantly improve:

1. security and revenue integrity,
2. performance and maintainability,
3. daily engagement and long-term recovery outcomes.
