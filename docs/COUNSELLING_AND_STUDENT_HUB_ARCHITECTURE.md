# Architecture Impact Report & Master Roadmap
## The Counsellor AI — Personal Counselling Centre & Rai Plus Student Hub

**Date:** 2026-11-29  
**Architecture Principle:** 100% Additive · Zero Duplicate Auth/Payment Systems · Strict Multi-Tenant & Clinical Privacy Isolation

---

## 1. Existing Architecture Audit & Reuse Map

| Existing Subsystem | Location | Reuse Strategy (Zero Duplication) | Conflict Assessment |
|---|---|---|---|
| **Unified Authentication & Sessions** | `server.ts`, `server/security.ts`, `src/types.ts` | Extend `UserRole` additively with `'independent_student'`, `'counselling_client'`, `'counselling_manager'` with `schoolId: null`. Reuse scrypt `hashPassword` / `verifyPassword`, HttpOnly cookie sessions (`createSessionForUser`), `requireAuth`, and `requireRoles`. | **None** — standalone roles are explicitly excluded from School ERP `/api/workspace` (HTTP `403`). |
| **Public Routing & Brand Shell** | `src/App.tsx`, `src/components/PublicPortal.tsx` | Add top-level public routes `/counselling`, `/counselling/:section`, `/student-hub`, `/student-hub/:section` alongside `/study-planner/*` and `/school/:slug`. Reset `document.title` cleanly across route switches. | **None** — all existing `/school/:slug`, `/study-planner/*`, `/products/*`, `/pricing` routes preserved verbatim. |
| **AI Personalised Study Planner** | `src/utils/studyIqEngine.ts`, `src/data/studyIqExamCatalog.ts` | Integrate directly into the Student Hub `Study Planner` tab so independent students reuse the verified 16-exam catalog, 4-level roadmap, and 1-4-7-15-30 revision engine. | **None** — single source of truth for study plans. |
| **SSB Preparation Academy** | `server/flagshipProductsRoutes.ts`, `src/utils/ssbAcademyEngine.ts` | Surface SSB Academy enrolment & quick launch directly inside Student Hub (`Competitive & SSB` category). | **None**. |
| **Commercial Pricing & Receipts** | `src/utils/commercialPricingRegistry.ts`, `server/store.ts` | Add configurable `personalServiceCatalog`, `coupons`, `hubSubscriptions`, and `hubPaymentTransactions` managed by Super Admin / Counselling Manager without code changes. | **None** — school ERP fee ledger (`feeAccounts`, `feeTransactions`) remains strictly isolated. |
| **Persistence & Supabase RLS** | `server/store.ts`, `server/seedData.ts`, `supabase/schema.sql` | Bump `CURRENT_DB_SCHEMA_VERSION` from `20261132` → `20261133`. Append additive SQL tables + `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` in `supabase/schema.sql`. | **None** — existing school tenants & VIS data remain untouched. |

---

## 2. Privacy, Safeguarding & Ethical Governance Matrix

1. **Tenant & Clinical Separation:** Private counselling records (`counsellingAppointments`, `n3cProfiles`, `counsellingNotes`, `habitProgrammes`, `stressCheckIns`) live in dedicated non-school collections (`schoolId: null`) and are **never** queried by School ERP dashboards, admission predictions, or marketing modules.
2. **Assigned-Counsellor Scoping:** Counsellors can read/write clinical notes and client profiles **only** for clients explicitly assigned to their `userId`. Cross-client access returns HTTP `403`.
3. **Minor vs Adult Privacy Rules:**
   - Minors (`age < 18`) require a `guardian_relationship` record and explicit guardian consent before activation.
   - **Adult counselling records (`age >= 18`) are strictly private and can NEVER be viewed by parents/guardians.**
4. **Ethical Guardrails Built Into Engines:**
   - **N3C Framework:** Generates structured **Characteristics / Capacity / Circumstances** analysis and a 30-day action plan; **never** outputs an automated "compatibility %" or "stay/leave" verdict.
   - **Habit Transformation (Alcohol/Nicotine):** Flags high-dependence indicators, explicitly warns against abrupt unsupervised alcohol withdrawal, and displays qualified medical/addiction referral guidance.
   - **Stress & Wellbeing:** Non-diagnostic self-check with immediate Indian crisis helpline escalation (Tele-MANAS `14416`, KIRAN `1800-599-0019`) when distress scores cross high-risk thresholds.
   - **Brain Games & Growth Profile:** Reports task-specific progress and coaching insights — never equates game scores with IQ or issues automated psychological diagnoses.
5. **DPDP Rights:** Every independent user has self-service **JSON Data Export**, **Deletion Request**, and auditable access logs (`counsellingAccessLogs`).

---

## 3. Controlled Execution Roadmap (4 Stages)

- **Milestone 1 (Engines & Data Models):** Types, N3C Assessment & Paired Comparison Engine, Habit Transformation + Withdrawal Safety Engine, Stress Wellbeing + Escalation Engine, 10 Brain Games Scoring & Age-Benchmark Engine, Subscription/Coupon/Tax Receipt Calculator, and Unified Personal Growth Report Generator.
- **Milestone 2 (Unified Backend, DB Migration & Security):** `server/counsellingAndHubRoutes.ts`, `CURRENT_DB_SCHEMA_VERSION = 20261133`, `supabase/schema.sql` RLS tables, rate-limited public endpoints, strict minor/adult & assigned-counsellor RBAC, data export/deletion workflows.
- **Milestone 3 (Public Experience & Independent Student Hub):**
  - `PersonalCounsellingPage.tsx` (6 services, N3C individual & paired consent flow + 30-day report, Break the Loop habit tracker, Stress mood/breathing/journal, appointment booking).
  - `StudentHubPublicPage.tsx` + `StudentHubWorkspace.tsx` + `BrainGamesArcade.tsx` (5-step independent registration, payment & receipt checkout, all 10 playable Brain Games, 11-section Student Dashboard, StudyIQ integration, Unified Personal Growth Report).
- **Milestone 4 (ERP Management Portal, Counsellor Desk & Automated Verification):**
  - `CounsellingAndHubAdminModule.tsx` inside `ErpWorkspace.tsx` (Service & Pricing Config, Coupons, Appointment Allocation, Assigned Counsellor Desk, Student Hub Analytics, Role Permissions Matrix).
  - Comprehensive automated test suite covering N3C, Habit safety, Stress escalation, 10 Brain Games, Subscription/Coupons, Minor vs Adult isolation, Assigned-Counsellor scoping, and School ERP isolation.
