import crypto from 'node:crypto';
import type { Express, NextFunction, Request, Response } from 'express';
import type { PublicEnquiry, UserAccount, UserRole } from '../src/types';
import type {
  StudyIqAccount,
  StudyIqAdminConfig,
  StudyIqExamConfig,
  StudyIqGeneratedPlan,
  StudyIqLeadRecord,
  StudyIqMockAttempt,
  StudyIqStudentInput,
  StudyIqTaskStatus,
  StudyIqTier,
} from '../src/types/studyIq';
import {
  DEFAULT_STUDY_IQ_ADMIN_CONFIG,
  DEFAULT_STUDY_IQ_EXAMS,
  findStudyIqExamByIdOrSlug,
} from '../src/data/studyIqExamCatalog.ts';
import {
  buildParentProgressView,
  buildStudyIqLeadDedupeKey,
  evaluateStudyIqEntitlement,
  generateStudyIqPlan,
  runAdaptiveReplanning,
} from '../src/utils/studyIqEngine.ts';
import type { DatabaseState } from './seedData.ts';
import { getDb, saveDb } from './store.ts';
import {
  createSlidingWindowRateLimiter,
  hashPassword,
  verifyPassword,
} from './security.ts';

interface AuthedRequest extends Request {
  user?: UserAccount;
  activeSchoolId?: string | null;
}

interface StudyIqAuthedRequest extends Request {
  studyIqAccount?: StudyIqAccount;
}

interface StudyIqSession {
  token: string;
  accountId: string;
  createdAt: number;
  expiresAt: number;
}

interface StudyIqRouteDeps {
  requireAuth: (req: AuthedRequest, res: Response, next: NextFunction) => void;
  requireRoles: (roles: UserRole[]) => (req: AuthedRequest, res: Response, next: NextFunction) => void;
  appendAuditLog: (params: {
    schoolId: string | null;
    actor: UserAccount;
    action: string;
    entityType: string;
    entityId: string;
    detail: string;
  }) => void;
}

const STUDY_IQ_SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const studyIqSessions = new Map<string, StudyIqSession>();

export function ensureStudyIqInitialized(db: DatabaseState): boolean {
  let mutated = false;
  if (!Array.isArray(db.studyIqExams) || db.studyIqExams.length === 0) {
    db.studyIqExams = structuredClone(DEFAULT_STUDY_IQ_EXAMS);
    mutated = true;
  }
  if (!db.studyIqConfig) {
    db.studyIqConfig = structuredClone(DEFAULT_STUDY_IQ_ADMIN_CONFIG);
    mutated = true;
  }
  if (!Array.isArray(db.studyIqAccounts)) {
    db.studyIqAccounts = [];
    mutated = true;
  }
  if (!Array.isArray(db.studyIqPlans)) {
    db.studyIqPlans = [];
    mutated = true;
  }
  if (!Array.isArray(db.studyIqLeads)) {
    db.studyIqLeads = [];
    mutated = true;
  }
  if (!db.studyIqAnalytics) {
    db.studyIqAnalytics = {
      totalPlansGenerated: 0,
      plansGeneratedByExam: {},
      lastGeneratedAt: null,
    };
    mutated = true;
  }
  return mutated;
}

function sanitizeAccountForClient(acc: StudyIqAccount) {
  const { passwordHash: _ph, ...safe } = acc;
  return safe;
}

function createStudyIqSessionToken(accountId: string): string {
  const token = `siq_${crypto.randomBytes(24).toString('hex')}`;
  const now = Date.now();
  studyIqSessions.set(token, {
    token,
    accountId,
    createdAt: now,
    expiresAt: now + STUDY_IQ_SESSION_TTL_MS,
  });
  return token;
}

function extractStudyIqToken(req: Request): string | null {
  const headerToken = req.headers['x-studyiq-token'];
  if (typeof headerToken === 'string' && headerToken.trim()) {
    return headerToken.trim();
  }
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.startsWith('Bearer siq_')) {
    return auth.slice('Bearer '.length).trim();
  }
  return null;
}

function requireStudyIqAuth(
  req: StudyIqAuthedRequest,
  res: Response,
  next: NextFunction,
): void {
  const token = extractStudyIqToken(req);
  if (!token) {
    res.status(401).json({ error: 'StudyIQ student sign-in required.' });
    return;
  }
  const sess = studyIqSessions.get(token);
  if (!sess || sess.expiresAt < Date.now()) {
    if (sess) studyIqSessions.delete(token);
    res.status(401).json({ error: 'StudyIQ session expired. Please sign in again.' });
    return;
  }
  const db = getDb();
  ensureStudyIqInitialized(db);
  const acc = (db.studyIqAccounts || []).find((a) => a.id === sess.accountId);
  if (!acc) {
    res.status(401).json({ error: 'StudyIQ account not found.' });
    return;
  }
  req.studyIqAccount = acc;
  next();
}

function upsertDeduplicatedStudyIqLead(
  db: DatabaseState,
  payload: {
    name: string;
    email: string;
    phone: string;
    city: string;
    examId: string;
    examName: string;
    targetYear: number;
    intent: StudyIqLeadRecord['intent'];
    consentAccepted: boolean;
    parentConsentConfirmed: boolean;
    notes: string;
  },
): { lead: StudyIqLeadRecord; created: boolean } {
  ensureStudyIqInitialized(db);
  const dedupeKey = buildStudyIqLeadDedupeKey(payload.email, payload.phone);
  const nowIso = new Date().toISOString();
  const leads = db.studyIqLeads!;

  const existing = leads.find((l) => l.dedupeKey === dedupeKey);
  if (existing) {
    existing.name = payload.name || existing.name;
    existing.email = payload.email || existing.email;
    existing.phone = payload.phone || existing.phone;
    existing.city = payload.city || existing.city;
    existing.examId = payload.examId || existing.examId;
    existing.examName = payload.examName || existing.examName;
    existing.targetYear = payload.targetYear || existing.targetYear;
    existing.intent = payload.intent;
    existing.consentAccepted = payload.consentAccepted || existing.consentAccepted;
    existing.parentConsentConfirmed =
      payload.parentConsentConfirmed || existing.parentConsentConfirmed;
    existing.notes = payload.notes
      ? `${existing.notes}${existing.notes ? ' | ' : ''}${payload.notes}`.slice(0, 600)
      : existing.notes;
    existing.updatedAt = nowIso;
    return { lead: existing, created: false };
  }

  const lead: StudyIqLeadRecord = {
    id: `siq-lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    dedupeKey,
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    city: payload.city || 'India',
    examId: payload.examId,
    examName: payload.examName,
    targetYear: payload.targetYear,
    intent: payload.intent,
    consentAccepted: payload.consentAccepted,
    parentConsentConfirmed: payload.parentConsentConfirmed,
    notes: payload.notes,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  leads.unshift(lead);

  // Also mirror cleanly into existing Rai Plus PublicEnquiries CRM queue (deduped by phone/email!)
  if (payload.consentAccepted) {
    const cleanPhone = (payload.phone || '').replace(/\D/g, '').slice(-10);
    const cleanEmail = (payload.email || '').trim().toLowerCase();
    const existingPublicEnquiry = (db.publicEnquiries || []).find((pe) => {
      const pPhone = (pe.phone || '').replace(/\D/g, '').slice(-10);
      const pEmail = (pe.email || '').trim().toLowerCase();
      return (
        (cleanPhone.length >= 10 && pPhone === cleanPhone) ||
        (cleanEmail.length > 3 && pEmail === cleanEmail)
      );
    });
    if (!existingPublicEnquiry) {
      const mirrored: PublicEnquiry = {
        id: `enq-siq-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        type: 'General Contact',
        schoolOrOrgName: `StudyIQ — ${payload.examName} (${payload.targetYear})`,
        contactName: payload.name,
        email: payload.email,
        phone: payload.phone,
        cityState: payload.city || 'India',
        board: payload.examName,
        message: `[StudyIQ Consented Lead · ${payload.intent}] ${payload.notes}`.slice(0, 500),
        createdAt: nowIso,
      };
      db.publicEnquiries.unshift(mirrored);
    }
  }

  return { lead, created: true };
}

function normalizeStudentInput(
  raw: Partial<StudyIqStudentInput>,
  exam: StudyIqExamConfig,
): StudyIqStudentInput {
  return {
    studentName: String(raw.studentName || 'Aspirant').trim().slice(0, 80) || 'Aspirant',
    classOrStage: String(raw.classOrStage || (exam.isGeneralRoutine ? 'Class 9' : 'Class 12')).trim().slice(0, 50),
    examId: exam.id,
    examSlug: exam.slug,
    targetYear: Number(raw.targetYear) || exam.examYear,
    studentDefinedTargetScore:
      typeof raw.studentDefinedTargetScore === 'number' && Number.isFinite(raw.studentDefinedTargetScore)
        ? raw.studentDefinedTargetScore
        : exam.isGeneralRoutine
          ? 90
          : Math.round(exam.maxScore * 0.82),
    targetRankOrGoal: String(raw.targetRankOrGoal || '').trim().slice(0, 80),
    currentPreparationLevel:
      raw.currentPreparationLevel === 'Beginner' ||
      raw.currentPreparationLevel === 'Intermediate' ||
      raw.currentPreparationLevel === 'Advanced'
        ? raw.currentPreparationLevel
        : 'Intermediate',
    lastMockScore:
      exam.isGeneralRoutine || raw.lastMockScore === null || raw.lastMockScore === undefined || raw.lastMockScore === ('' as unknown)
        ? null
        : Number.isFinite(Number(raw.lastMockScore))
          ? Number(raw.lastMockScore)
          : null,
    dailyAvailableHours: Math.max(1, Math.min(14, Number(raw.dailyAvailableHours) || (exam.isGeneralRoutine ? 2.5 : 5))),
    schoolOrCoachingStart: String(raw.schoolOrCoachingStart || '08:00').slice(0, 5),
    schoolOrCoachingEnd: String(raw.schoolOrCoachingEnd || '14:30').slice(0, 5),
    hasSchoolOrCoaching: raw.hasSchoolOrCoaching !== false,
    studyMode:
      raw.studyMode === 'Self-Study Only' ? 'Self-Study Only' : 'Coaching + Self-Study',
    weakSubjects: Array.isArray(raw.weakSubjects)
      ? raw.weakSubjects.map((s) => String(s).trim()).filter(Boolean).slice(0, 8)
      : [],
    strongSubjects: Array.isArray(raw.strongSubjects)
      ? raw.strongSubjects.map((s) => String(s).trim()).filter(Boolean).slice(0, 8)
      : [],
    backlogChapters: Array.isArray(raw.backlogChapters)
      ? raw.backlogChapters.map((s) => String(s).trim()).filter(Boolean).slice(0, 20)
      : [],
    sleepStart: String(raw.sleepStart || '22:30').slice(0, 5),
    sleepEnd: String(raw.sleepEnd || '06:00').slice(0, 5),
    weeklyHolidays: Array.isArray(raw.weeklyHolidays)
      ? raw.weeklyHolidays.map((s) => String(s).trim()).filter(Boolean).slice(0, 3)
      : ['Sunday'],
    preferredStudySlot:
      raw.preferredStudySlot === 'Early Morning' ||
      raw.preferredStudySlot === 'Afternoon' ||
      raw.preferredStudySlot === 'Evening' ||
      raw.preferredStudySlot === 'Late Night'
        ? raw.preferredStudySlot
        : 'Balanced',
    use1471530Revision: raw.use1471530Revision !== false,
    ndaPhysicalFitnessMinutes: exam.hasPhysicalSsbTrack
      ? Math.max(25, Math.min(90, Number(raw.ndaPhysicalFitnessMinutes) || 45))
      : undefined,
    ndaSsbMinutes: exam.hasPhysicalSsbTrack
      ? Math.max(15, Math.min(60, Number(raw.ndaSsbMinutes) || 30))
      : undefined,
    customGeneralSubjects: Array.isArray(raw.customGeneralSubjects)
      ? raw.customGeneralSubjects.map((s) => String(s).trim()).filter(Boolean).slice(0, 8)
      : undefined,
    city: raw.city ? String(raw.city).trim().slice(0, 60) : undefined,
  };
}

export function registerStudyIqRoutes(app: Express, deps: StudyIqRouteDeps): void {
  const { requireAuth, requireRoles, appendAuditLog } = deps;

  const publicPreviewLimiter = createSlidingWindowRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 45,
    message: 'Too many StudyIQ plan previews from this device. Please wait a few minutes and try again.',
  });

  const publicAuthLeadLimiter = createSlidingWindowRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 25,
    message: 'Too many StudyIQ registration or enquiry requests. Please retry shortly.',
  });

  // 1. Public Catalog + Freemium Matrix + Public Aggregate Stats (No login needed)
  app.get('/api/public/study-iq/catalog', (_req, res) => {
    const db = getDb();
    if (ensureStudyIqInitialized(db)) {
      saveDb(db);
    }
    const activeExams = (db.studyIqExams || []).filter((e) => e.active);
    res.json({
      exams: activeExams,
      config: db.studyIqConfig,
      stats: {
        totalPlansGenerated: db.studyIqAnalytics?.totalPlansGenerated ?? 0,
        registeredStudentsCount: (db.studyIqAccounts || []).length,
        activeExamsCount: activeExams.length,
      },
    });
  });

  // 2. Public Free Preview Plan Generator (ZERO forced registration!)
  app.post('/api/public/study-iq/preview', publicPreviewLimiter, (req, res) => {
    const db = getDb();
    ensureStudyIqInitialized(db);
    const body = (req.body || {}) as Partial<StudyIqStudentInput>;
    const examKey = String(body.examId || body.examSlug || 'jee');
    const exam =
      findStudyIqExamByIdOrSlug(
        (db.studyIqExams || []).filter((e) => e.active),
        examKey,
      ) || (db.studyIqExams || []).find((e) => e.active);

    if (!exam) {
      res.status(404).json({ error: 'Selected examination is currently unavailable.' });
      return;
    }

    const input = normalizeStudentInput(body, exam);
    const plan = generateStudyIqPlan(input, exam);

    // Track anonymous public usage analytics
    db.studyIqAnalytics!.totalPlansGenerated += 1;
    db.studyIqAnalytics!.plansGeneratedByExam[exam.id] =
      (db.studyIqAnalytics!.plansGeneratedByExam[exam.id] || 0) + 1;
    db.studyIqAnalytics!.lastGeneratedAt = new Date().toISOString();
    saveDb(db);

    res.json({
      plan,
      exam,
      config: db.studyIqConfig,
    });
  });

  // 3. Public Consented Registration & Save Plan (Standalone StudyIQ account — isolated from ERP)
  app.post('/api/public/study-iq/register-save', publicAuthLeadLimiter, (req, res) => {
    const db = getDb();
    ensureStudyIqInitialized(db);
    const body = req.body || {};

    const name = String(body.name || body.studentName || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const password = String(body.password || '');
    const classOrStage = String(body.classOrStage || 'Class 12').trim();
    const city = String(body.city || 'India').trim();
    const isUnder18 = body.isUnder18 !== false;
    const parentEmailOrPhone = String(body.parentEmailOrPhone || '').trim();
    const consentAccepted = Boolean(body.consentAccepted);
    const parentConsentConfirmed = Boolean(body.parentConsentConfirmed);

    if (!name || name.length < 2) {
      res.status(400).json({ error: 'Please enter the student name.' });
      return;
    }
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!password || password.length < 6) {
      res.status(400).json({ error: 'Please choose a password with at least 6 characters.' });
      return;
    }
    if (!consentAccepted) {
      res.status(400).json({ error: 'Explicit privacy consent is required before creating a StudyIQ account.' });
      return;
    }
    if (isUnder18 && !parentConsentConfirmed) {
      res.status(400).json({
        error: 'Parental / guardian awareness confirmation is required for students under 18.',
      });
      return;
    }

    const accounts = db.studyIqAccounts!;
    let account = accounts.find((a) => a.email.toLowerCase() === email);
    const nowIso = new Date().toISOString();

    if (account) {
      if (!verifyPassword(password, account.passwordHash)) {
        res.status(409).json({
          error: 'An account with this email already exists. Please use Sign In with your StudyIQ password.',
        });
        return;
      }
      account.lastLoginAt = nowIso;
    } else {
      account = {
        id: `siq-acc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        email,
        phone,
        passwordHash: hashPassword(password),
        classOrStage,
        city,
        tier: 'free',
        isUnder18,
        parentEmailOrPhone: parentEmailOrPhone || undefined,
        consentAcceptedAt: nowIso,
        parentConsentConfirmed,
        createdAt: nowIso,
        lastLoginAt: nowIso,
      };
      accounts.push(account);
    }

    // Save the submitted preview plan or regenerate from input
    let savedPlan: StudyIqGeneratedPlan | null = null;
    const submittedInput = body.planInput as Partial<StudyIqStudentInput> | undefined;
    if (submittedInput) {
      const exam =
        findStudyIqExamByIdOrSlug(
          (db.studyIqExams || []).filter((e) => e.active),
          String(submittedInput.examId || submittedInput.examSlug || 'jee'),
        ) || (db.studyIqExams || [])[0];
      if (exam) {
        const normalized = normalizeStudentInput(
          { ...submittedInput, studentName: name, classOrStage, city },
          exam,
        );
        const generated = generateStudyIqPlan(normalized, exam, {
          ownerAccountId: account.id,
        });
        // Check freemium saved plan cap — replace oldest if at free cap on re-save
        const existingOwned = (db.studyIqPlans || []).filter(
          (p) => p.ownerAccountId === account!.id,
        );
        const entitlement = evaluateStudyIqEntitlement(
          account.tier,
          { savedPlansCount: existingOwned.length, replanCountUsed: 0 },
          db.studyIqConfig!,
        );
        if (!entitlement.canCreateAnotherPlan && existingOwned.length > 0) {
          const oldestId = existingOwned[existingOwned.length - 1].id;
          db.studyIqPlans = db.studyIqPlans!.filter((p) => p.id !== oldestId);
        }
        db.studyIqPlans!.unshift(generated);
        savedPlan = generated;

        // Record deduplicated consented lead
        upsertDeduplicatedStudyIqLead(db, {
          name,
          email,
          phone,
          city,
          examId: exam.id,
          examName: exam.name,
          targetYear: normalized.targetYear,
          intent: 'Study Plan Registration',
          consentAccepted,
          parentConsentConfirmed,
          notes: `Target: ${normalized.studentDefinedTargetScore} ${exam.scoreUnit} (${normalized.dailyAvailableHours}h/day)`,
        });
      }
    }

    saveDb(db);
    const token = createStudyIqSessionToken(account.id);
    const myPlans = (db.studyIqPlans || []).filter((p) => p.ownerAccountId === account!.id);
    const activePlan = savedPlan || myPlans[0] || null;
    const entitlement = evaluateStudyIqEntitlement(
      account.tier,
      {
        savedPlansCount: myPlans.length,
        replanCountUsed: activePlan?.replanCountUsed ?? 0,
      },
      db.studyIqConfig!,
    );

    res.status(201).json({
      token,
      account: sanitizeAccountForClient(account),
      plans: myPlans,
      activePlan,
      entitlement,
    });
  });

  // 4. Standalone StudyIQ Student Login
  app.post('/api/public/study-iq/login', publicAuthLeadLimiter, (req, res) => {
    const db = getDb();
    ensureStudyIqInitialized(db);
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const account = (db.studyIqAccounts || []).find((a) => a.email.toLowerCase() === email);
    if (!account || !verifyPassword(password, account.passwordHash)) {
      res.status(401).json({ error: 'Invalid StudyIQ email or password.' });
      return;
    }
    account.lastLoginAt = new Date().toISOString();
    saveDb(db);

    const token = createStudyIqSessionToken(account.id);
    const myPlans = (db.studyIqPlans || []).filter((p) => p.ownerAccountId === account.id);
    const entitlement = evaluateStudyIqEntitlement(
      account.tier,
      {
        savedPlansCount: myPlans.length,
        replanCountUsed: myPlans[0]?.replanCountUsed ?? 0,
      },
      db.studyIqConfig!,
    );

    res.json({
      token,
      account: sanitizeAccountForClient(account),
      plans: myPlans,
      entitlement,
    });
  });

  // 5. Public Consented Counselling / Premium Upgrade Enquiry (Deduplicated!)
  app.post('/api/public/study-iq/enquiry', publicAuthLeadLimiter, (req, res) => {
    const db = getDb();
    ensureStudyIqInitialized(db);
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const city = String(body.city || 'India').trim();
    const examId = String(body.examId || 'exam-jee');
    const intent =
      body.intent === 'Premium Upgrade Enquiry' ||
      body.intent === 'School Partnership'
        ? body.intent
        : 'Counselling Request';
    const consentAccepted = Boolean(body.consentAccepted);
    const parentConsentConfirmed = Boolean(body.parentConsentConfirmed);
    const notes = String(body.notes || '').trim().slice(0, 350);

    if (!name || (!email && !phone)) {
      res.status(400).json({ error: 'Please provide your name and phone or email.' });
      return;
    }
    if (!consentAccepted) {
      res.status(400).json({ error: 'Please confirm privacy consent before submitting.' });
      return;
    }
    const exam = findStudyIqExamByIdOrSlug(db.studyIqExams || [], examId);
    const { lead, created } = upsertDeduplicatedStudyIqLead(db, {
      name,
      email,
      phone,
      city,
      examId: exam?.id || examId,
      examName: exam?.name || 'StudyIQ General',
      targetYear: Number(body.targetYear) || exam?.examYear || 2027,
      intent,
      consentAccepted,
      parentConsentConfirmed,
      notes: notes || `${intent} submitted from Rai Plus StudyIQ`,
    });
    saveDb(db);
    res.status(created ? 201 : 200).json({
      ok: true,
      deduplicated: !created,
      lead,
      message: created
        ? 'Thank you! Our academic counsellor team has received your request.'
        : 'Your existing StudyIQ counselling profile has been updated cleanly without duplicates.',
    });
  });

  // 6. Permission-Based Parent Progress View (Protected by explicit parentAccessEnabled toggle + shareCode)
  app.get('/api/public/study-iq/parent-view/:shareCode', (req, res) => {
    const db = getDb();
    ensureStudyIqInitialized(db);
    const code = String(req.params.shareCode || '').trim().toUpperCase();
    if (!code) {
      res.status(400).json({ error: 'Parent share code is required.' });
      return;
    }
    const plan = (db.studyIqPlans || []).find(
      (p) => p.parentShareCode.toUpperCase() === code,
    );
    if (!plan) {
      res.status(404).json({ error: 'No StudyIQ plan matches this parent share code.' });
      return;
    }
    if (!plan.parentAccessEnabled) {
      res.status(403).json({
        error:
          'Parent progress sharing is currently turned OFF by the student for this plan. Ask the student to enable Parent Access in their StudyIQ dashboard.',
      });
      return;
    }
    res.json({ parentView: buildParentProgressView(plan) });
  });

  // ---------------- AUTHENTICATED STUDYIQ STUDENT DASHBOARD ROUTES ----------------

  app.get('/api/study-iq/me', requireStudyIqAuth, (req: StudyIqAuthedRequest, res) => {
    const db = getDb();
    const account = req.studyIqAccount!;
    const plans = (db.studyIqPlans || []).filter((p) => p.ownerAccountId === account.id);
    const entitlement = evaluateStudyIqEntitlement(
      account.tier,
      {
        savedPlansCount: plans.length,
        replanCountUsed: plans[0]?.replanCountUsed ?? 0,
      },
      db.studyIqConfig!,
    );
    res.json({
      account: sanitizeAccountForClient(account),
      plans,
      entitlement,
      config: db.studyIqConfig,
    });
  });

  // Create & Save Another Study Plan (enforces Free vs Premium limit)
  app.post('/api/study-iq/plans', requireStudyIqAuth, (req: StudyIqAuthedRequest, res) => {
    const db = getDb();
    ensureStudyIqInitialized(db);
    const account = req.studyIqAccount!;
    const existing = (db.studyIqPlans || []).filter((p) => p.ownerAccountId === account.id);
    const entitlement = evaluateStudyIqEntitlement(
      account.tier,
      { savedPlansCount: existing.length, replanCountUsed: 0 },
      db.studyIqConfig!,
    );
    if (!entitlement.canCreateAnotherPlan) {
      res.status(403).json({
        error: entitlement.upgradeReason || 'Saved study plan limit reached for your tier.',
        upgradeRequired: true,
      });
      return;
    }
    const body = (req.body || {}) as Partial<StudyIqStudentInput>;
    const exam = findStudyIqExamByIdOrSlug(
      (db.studyIqExams || []).filter((e) => e.active),
      String(body.examId || body.examSlug || 'jee'),
    );
    if (!exam) {
      res.status(404).json({ error: 'Examination not found.' });
      return;
    }
    const normalized = normalizeStudentInput(
      { ...body, studentName: body.studentName || account.name, classOrStage: body.classOrStage || account.classOrStage },
      exam,
    );
    const plan = generateStudyIqPlan(normalized, exam, { ownerAccountId: account.id });
    db.studyIqPlans!.unshift(plan);
    db.studyIqAnalytics!.totalPlansGenerated += 1;
    db.studyIqAnalytics!.plansGeneratedByExam[exam.id] =
      (db.studyIqAnalytics!.plansGeneratedByExam[exam.id] || 0) + 1;
    saveDb(db);
    res.status(201).json({ plan });
  });

  // Update Daily Task Status (Completed / Partially Completed / Missed / Pending) -> gentle adaptive balance
  app.patch(
    '/api/study-iq/plans/:planId/tasks/:taskId',
    requireStudyIqAuth,
    (req: StudyIqAuthedRequest, res) => {
      const db = getDb();
      const account = req.studyIqAccount!;
      const planIdx = (db.studyIqPlans || []).findIndex(
        (p) => p.id === req.params.planId && p.ownerAccountId === account.id,
      );
      if (planIdx < 0) {
        res.status(404).json({ error: 'Study plan not found.' });
        return;
      }
      const plan = db.studyIqPlans![planIdx];
      const task = plan.tasks.find((t) => t.id === req.params.taskId);
      if (!task) {
        res.status(404).json({ error: 'Study task not found.' });
        return;
      }
      const nextStatus = String(req.body?.status || '') as StudyIqTaskStatus;
      if (!['Pending', 'Completed', 'Partially Completed', 'Missed'].includes(nextStatus)) {
        res.status(400).json({ error: 'Invalid task status.' });
        return;
      }
      task.status = nextStatus;
      task.updatedAt = new Date().toISOString();
      plan.updatedAt = task.updatedAt;

      let adjustment = null;
      if (nextStatus === 'Missed' || nextStatus === 'Partially Completed') {
        const result = runAdaptiveReplanning(plan, 'task_update', {
          maxExtraDailyMinutes: db.studyIqConfig?.antiBurnoutMaxExtraMinutes ?? 30,
        });
        // Task-triggered gentle redistribution does not burn the user's manual replan quota
        result.updatedPlan.replanCountUsed = plan.replanCountUsed;
        db.studyIqPlans![planIdx] = result.updatedPlan;
        adjustment = result.adjustment;
      }

      saveDb(db);
      res.json({ plan: db.studyIqPlans![planIdx], adjustment });
    },
  );

  // Log Mock Test & Trigger Adaptive AI Replanning
  app.post(
    '/api/study-iq/plans/:planId/mock-tests',
    requireStudyIqAuth,
    (req: StudyIqAuthedRequest, res) => {
      const db = getDb();
      const account = req.studyIqAccount!;
      const planIdx = (db.studyIqPlans || []).findIndex(
        (p) => p.id === req.params.planId && p.ownerAccountId === account.id,
      );
      if (planIdx < 0) {
        res.status(404).json({ error: 'Study plan not found.' });
        return;
      }
      const plan = db.studyIqPlans![planIdx];
      const body = req.body || {};
      const score = Number(body.score);
      const maxScore = Math.max(1, Number(body.maxScore) || plan.targetAchievement.maxScore);
      const accuracyPct = Math.max(0, Math.min(100, Number(body.accuracyPct) || 75));
      const speedPct = Math.max(0, Math.min(100, Number(body.speedPct) || 80));
      if (!Number.isFinite(score) || score < 0 || score > maxScore) {
        res.status(400).json({ error: `Mock score must be between 0 and ${maxScore}.` });
        return;
      }

      const attempt: StudyIqMockAttempt = {
        id: `mock-att-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        date: String(body.date || new Date().toISOString().slice(0, 10)).slice(0, 10),
        testName: String(body.testName || `Mock Test #${plan.mockAttempts.length + 1}`).trim().slice(0, 80),
        score,
        maxScore,
        accuracyPct,
        speedPct,
        weakTopics: Array.isArray(body.weakTopics)
          ? body.weakTopics.map((w: unknown) => String(w).trim()).filter(Boolean).slice(0, 6)
          : String(body.weakTopics || '')
              .split(',')
              .map((w) => w.trim())
              .filter(Boolean)
              .slice(0, 6),
        notes: body.notes ? String(body.notes).trim().slice(0, 240) : undefined,
      };

      plan.mockAttempts.push(attempt);
      const { updatedPlan, adjustment } = runAdaptiveReplanning(plan, 'mock_test', {
        maxExtraDailyMinutes: db.studyIqConfig?.antiBurnoutMaxExtraMinutes ?? 30,
      });
      db.studyIqPlans![planIdx] = updatedPlan;
      saveDb(db);

      const entitlement = evaluateStudyIqEntitlement(
        account.tier,
        {
          savedPlansCount: (db.studyIqPlans || []).filter((p) => p.ownerAccountId === account.id).length,
          replanCountUsed: updatedPlan.replanCountUsed,
        },
        db.studyIqConfig!,
      );
      res.status(201).json({ plan: updatedPlan, attempt, adjustment, entitlement });
    },
  );

  // Trigger Manual Adaptive AI Replanning (respects Free vs Premium limit)
  app.post(
    '/api/study-iq/plans/:planId/replan',
    requireStudyIqAuth,
    (req: StudyIqAuthedRequest, res) => {
      const db = getDb();
      const account = req.studyIqAccount!;
      const planIdx = (db.studyIqPlans || []).findIndex(
        (p) => p.id === req.params.planId && p.ownerAccountId === account.id,
      );
      if (planIdx < 0) {
        res.status(404).json({ error: 'Study plan not found.' });
        return;
      }
      const plan = db.studyIqPlans![planIdx];
      const ownedCount = (db.studyIqPlans || []).filter((p) => p.ownerAccountId === account.id).length;
      const entitlement = evaluateStudyIqEntitlement(
        account.tier,
        { savedPlansCount: ownedCount, replanCountUsed: plan.replanCountUsed },
        db.studyIqConfig!,
      );
      if (!entitlement.canRunAdaptiveReplan) {
        res.status(403).json({
          error: entitlement.upgradeReason || 'Monthly adaptive replan limit reached on Free tier.',
          upgradeRequired: true,
        });
        return;
      }
      const { updatedPlan, adjustment } = runAdaptiveReplanning(plan, 'manual_replan', {
        maxExtraDailyMinutes: db.studyIqConfig?.antiBurnoutMaxExtraMinutes ?? 30,
      });
      db.studyIqPlans![planIdx] = updatedPlan;
      saveDb(db);
      res.json({
        plan: updatedPlan,
        adjustment,
        entitlement: evaluateStudyIqEntitlement(
          account.tier,
          { savedPlansCount: ownedCount, replanCountUsed: updatedPlan.replanCountUsed },
          db.studyIqConfig!,
        ),
      });
    },
  );

  // Toggle 1-4-7-15-30 Revision Checkpoint
  app.patch(
    '/api/study-iq/plans/:planId/revision/:revId',
    requireStudyIqAuth,
    (req: StudyIqAuthedRequest, res) => {
      const db = getDb();
      const account = req.studyIqAccount!;
      const plan = (db.studyIqPlans || []).find(
        (p) => p.id === req.params.planId && p.ownerAccountId === account.id,
      );
      if (!plan) {
        res.status(404).json({ error: 'Study plan not found.' });
        return;
      }
      const rev = plan.revisionSchedule.find((r) => r.id === req.params.revId);
      if (!rev) {
        res.status(404).json({ error: 'Revision item not found.' });
        return;
      }
      const step = Number(req.body?.step);
      if (![1, 4, 7, 15, 30].includes(step)) {
        res.status(400).json({ error: 'Revision step must be 1, 4, 7, 15, or 30.' });
        return;
      }
      if (rev.completedSteps.includes(step)) {
        rev.completedSteps = rev.completedSteps.filter((s) => s !== step);
      } else {
        rev.completedSteps = [...rev.completedSteps, step].sort((a, b) => a - b);
      }
      plan.updatedAt = new Date().toISOString();
      saveDb(db);
      res.json({ plan });
    },
  );

  // Manage Backlog Items
  app.patch(
    '/api/study-iq/plans/:planId/backlog',
    requireStudyIqAuth,
    (req: StudyIqAuthedRequest, res) => {
      const db = getDb();
      const account = req.studyIqAccount!;
      const planIdx = (db.studyIqPlans || []).findIndex(
        (p) => p.id === req.params.planId && p.ownerAccountId === account.id,
      );
      if (planIdx < 0) {
        res.status(404).json({ error: 'Study plan not found.' });
        return;
      }
      const plan = db.studyIqPlans![planIdx];
      const { action, backlogId, subject, chapter, status } = req.body || {};

      if (action === 'add' && String(chapter || '').trim()) {
        plan.backlogItems.push({
          id: `bk-${Date.now()}`,
          subject: String(subject || plan.subjectStrategies[0]?.subject || 'Core').trim(),
          chapter: String(chapter).trim().slice(0, 90),
          targetClearanceDate: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
          weeklyMinutesAllocated: 120,
          status: 'Queued',
        });
      } else if (backlogId && ['Queued', 'In Progress', 'Cleared'].includes(String(status))) {
        const item = plan.backlogItems.find((b) => b.id === backlogId);
        if (item) {
          item.status = status;
        }
      }

      if (plan.backlogItems.filter((b) => b.status !== 'Cleared').length >= 3) {
        const { updatedPlan } = runAdaptiveReplanning(plan, 'backlog_update', {
          maxExtraDailyMinutes: db.studyIqConfig?.antiBurnoutMaxExtraMinutes ?? 30,
        });
        updatedPlan.replanCountUsed = plan.replanCountUsed;
        db.studyIqPlans![planIdx] = updatedPlan;
      } else {
        plan.updatedAt = new Date().toISOString();
      }
      saveDb(db);
      res.json({ plan: db.studyIqPlans![planIdx] });
    },
  );

  // Toggle Permission-Based Parent Dashboard Access (Explicit Student Consent)
  app.patch(
    '/api/study-iq/plans/:planId/parent-access',
    requireStudyIqAuth,
    (req: StudyIqAuthedRequest, res) => {
      const db = getDb();
      const account = req.studyIqAccount!;
      const plan = (db.studyIqPlans || []).find(
        (p) => p.id === req.params.planId && p.ownerAccountId === account.id,
      );
      if (!plan) {
        res.status(404).json({ error: 'Study plan not found.' });
        return;
      }
      const enabled = Boolean(req.body?.enabled);
      const entitlement = evaluateStudyIqEntitlement(
        account.tier,
        {
          savedPlansCount: (db.studyIqPlans || []).filter((p) => p.ownerAccountId === account.id).length,
          replanCountUsed: plan.replanCountUsed,
        },
        db.studyIqConfig!,
      );
      if (enabled && !entitlement.canUseParentDashboard) {
        res.status(403).json({
          error:
            'Permission-Based Parent Dashboard is a StudyIQ Pro feature (or can be enabled for Free users by your administrator).',
          upgradeRequired: true,
        });
        return;
      }
      plan.parentAccessEnabled = enabled;
      plan.updatedAt = new Date().toISOString();
      saveDb(db);
      res.json({
        plan,
        parentShareCode: plan.parentShareCode,
        parentAccessEnabled: plan.parentAccessEnabled,
      });
    },
  );

  // ---------------- ADMIN MANAGEMENT PORTAL ROUTES (Existing Rai Plus ERP) ----------------

  const adminRoles: UserRole[] = ['super_admin', 'school_admin', 'principal', 'coordinator'];

  app.get(
    '/api/admin/study-iq/overview',
    requireAuth,
    requireRoles(adminRoles),
    (_req: AuthedRequest, res) => {
      const db = getDb();
      ensureStudyIqInitialized(db);
      const exams = db.studyIqExams!;
      const accounts = (db.studyIqAccounts || []).map(sanitizeAccountForClient);
      const leads = db.studyIqLeads || [];
      const plans = db.studyIqPlans || [];
      const analytics = db.studyIqAnalytics!;

      const popularExams = exams
        .map((e) => ({
          examId: e.id,
          examName: e.name,
          slug: e.slug,
          category: e.category,
          plansGenerated: analytics.plansGeneratedByExam[e.id] || 0,
          savedPlans: plans.filter((p) => p.examId === e.id).length,
          active: e.active,
        }))
        .sort((a, b) => b.plansGenerated - a.plansGenerated || b.savedPlans - a.savedPlans);

      res.json({
        exams,
        config: db.studyIqConfig,
        analytics: {
          totalPlansGenerated: analytics.totalPlansGenerated,
          totalSavedPlans: plans.length,
          totalRegisteredStudents: accounts.length,
          premiumStudentsCount: accounts.filter((a) => a.tier === 'premium').length,
          totalConsentedLeads: leads.length,
          lastGeneratedAt: analytics.lastGeneratedAt,
          popularExams,
        },
        accounts: accounts.slice(0, 100),
        leads: leads.slice(0, 100),
      });
    },
  );

  // Admin: Add New Examination Dynamically (No code changes!)
  app.post(
    '/api/admin/study-iq/exams',
    requireAuth,
    requireRoles(adminRoles),
    (req: AuthedRequest, res) => {
      const db = getDb();
      ensureStudyIqInitialized(db);
      const body = req.body || {};
      const name = String(body.name || '').trim();
      if (!name) {
        res.status(400).json({ error: 'Examination name is required.' });
        return;
      }
      const slug =
        String(body.slug || name)
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || `exam-${Date.now()}`;

      if (db.studyIqExams!.some((e) => e.slug === slug)) {
        res.status(409).json({ error: `An examination with slug "${slug}" already exists.` });
        return;
      }

      const rawSubjects = Array.isArray(body.subjects) ? body.subjects : [];
      const subjects =
        rawSubjects.length > 0
          ? rawSubjects.map((s: Record<string, unknown>, idx: number) => ({
              id: String(s.id || `${slug}-sub-${idx + 1}`),
              name: String(s.name || `Subject ${idx + 1}`).trim(),
              weightagePct: Math.max(5, Math.min(100, Number(s.weightagePct) || Math.round(100 / rawSubjects.length))),
              recommendedDailySharePct: Math.max(
                5,
                Math.min(100, Number(s.recommendedDailySharePct) || Math.round(100 / rawSubjects.length)),
              ),
              focusStyle: String(s.focusStyle || 'Concept mastery, practice sets & spaced revision').trim(),
              chapters: Array.isArray(s.chapters) && s.chapters.length > 0
                ? (s.chapters as Array<Record<string, unknown>>).map((ch, cIdx) => ({
                    id: String(ch.id || `${slug}-ch-${idx + 1}-${cIdx + 1}`),
                    name: String(ch.name || `Unit ${cIdx + 1}`).trim(),
                    difficulty: (['Foundation', 'Moderate', 'High-Yield', 'Advanced'].includes(String(ch.difficulty))
                      ? ch.difficulty
                      : 'Moderate') as StudyIqExamConfig['subjects'][0]['chapters'][0]['difficulty'],
                    weightagePct: Number(ch.weightagePct) || 20,
                    estimatedHours: Number(ch.estimatedHours) || 12,
                    highYield: Boolean(ch.highYield),
                  }))
                : [
                    {
                      id: `${slug}-ch-${idx + 1}-1`,
                      name: `${String(s.name || `Subject ${idx + 1}`)} Core Foundation & High-Yield Units`,
                      difficulty: 'High-Yield' as const,
                      weightagePct: 60,
                      estimatedHours: 16,
                      highYield: true,
                    },
                    {
                      id: `${slug}-ch-${idx + 1}-2`,
                      name: `${String(s.name || `Subject ${idx + 1}`)} Applied Practice & PYQs`,
                      difficulty: 'Moderate' as const,
                      weightagePct: 40,
                      estimatedHours: 14,
                    },
                  ],
            }))
          : [
              {
                id: `${slug}-sub-1`,
                name: 'Core Subject I',
                weightagePct: 50,
                recommendedDailySharePct: 50,
                focusStyle: 'Concept clarity + verified syllabus practice',
                chapters: [
                  {
                    id: `${slug}-ch-1`,
                    name: 'Core Foundation Units',
                    difficulty: 'High-Yield' as const,
                    weightagePct: 100,
                    estimatedHours: 18,
                    highYield: true,
                  },
                ],
              },
              {
                id: `${slug}-sub-2`,
                name: 'Core Subject II',
                weightagePct: 50,
                recommendedDailySharePct: 50,
                focusStyle: 'Timed practice & spaced revision',
                chapters: [
                  {
                    id: `${slug}-ch-2`,
                    name: 'Applied Problem Solving & Revision',
                    difficulty: 'Moderate' as const,
                    weightagePct: 100,
                    estimatedHours: 16,
                    highYield: true,
                  },
                ],
              },
            ];

      const newExam: StudyIqExamConfig = {
        id: `exam-${slug}`,
        slug,
        name,
        shortName: String(body.shortName || name.slice(0, 18)).trim(),
        category: body.category || 'Government & Civil Services',
        examYear: Number(body.examYear) || 2027,
        officialAuthority: String(body.officialAuthority || 'Official Examination Authority').trim(),
        syllabusVersion: String(body.syllabusVersion || `${Number(body.examYear) || 2027}-v1`).trim(),
        examDate: String(body.examDate || '2027-04-15').slice(0, 10),
        maxScore: Math.max(10, Number(body.maxScore) || 100),
        scoreUnit: String(body.scoreUnit || 'Marks').trim(),
        tagline: String(
          body.tagline || `AI-personalised study roadmap and daily timetable for ${name}.`,
        ).trim(),
        seoDescription: String(
          body.seoDescription || `Create a verified, adaptive ${name} study plan with Rai Plus StudyIQ.`,
        ).trim(),
        planningPriorities: Array.isArray(body.planningPriorities) && body.planningPriorities.length > 0
          ? body.planningPriorities.map((p: unknown) => String(p).trim()).filter(Boolean)
          : ['Verified syllabus mastery', 'Daily timed practice & PYQs', '1-4-7-15-30 spaced revision'],
        hasPhysicalSsbTrack: Boolean(body.hasPhysicalSsbTrack),
        isGeneralRoutine: Boolean(body.isGeneralRoutine),
        supportsRankGoal: body.supportsRankGoal !== false,
        active: body.active !== false,
        subjects,
        updatedAt: new Date().toISOString(),
      };

      db.studyIqExams!.push(newExam);
      appendAuditLog({
        schoolId: req.activeSchoolId ?? null,
        actor: req.user!,
        action: 'STUDY_IQ_EXAM_CREATED',
        entityType: 'study_iq_exam',
        entityId: newExam.id,
        detail: `Added StudyIQ exam "${newExam.name}" (${newExam.examYear}, ${newExam.syllabusVersion})`,
      });
      saveDb(db);
      res.status(201).json({ exam: newExam });
    },
  );

  // Admin: Update Examination, Version Syllabus, Chapters, Exam Dates or Activate/Deactivate
  app.patch(
    '/api/admin/study-iq/exams/:examId',
    requireAuth,
    requireRoles(adminRoles),
    (req: AuthedRequest, res) => {
      const db = getDb();
      ensureStudyIqInitialized(db);
      const exam = db.studyIqExams!.find(
        (e) => e.id === req.params.examId || e.slug === req.params.examId,
      );
      if (!exam) {
        res.status(404).json({ error: 'Examination not found.' });
        return;
      }
      const b = req.body || {};
      if (typeof b.name === 'string' && b.name.trim()) exam.name = b.name.trim();
      if (typeof b.shortName === 'string' && b.shortName.trim()) exam.shortName = b.shortName.trim();
      if (typeof b.officialAuthority === 'string') exam.officialAuthority = b.officialAuthority.trim();
      if (typeof b.syllabusVersion === 'string' && b.syllabusVersion.trim()) {
        exam.syllabusVersion = b.syllabusVersion.trim();
      }
      if (typeof b.examYear === 'number' && Number.isFinite(b.examYear)) exam.examYear = b.examYear;
      if (typeof b.examDate === 'string' && /^\d{4}-\d{2}-\d{2}/.test(b.examDate)) {
        exam.examDate = b.examDate.slice(0, 10);
      }
      if (typeof b.maxScore === 'number' && b.maxScore > 0) exam.maxScore = b.maxScore;
      if (typeof b.tagline === 'string') exam.tagline = b.tagline.trim();
      if (typeof b.active === 'boolean') exam.active = b.active;
      if (Array.isArray(b.planningPriorities)) {
        exam.planningPriorities = b.planningPriorities.map((p: unknown) => String(p).trim()).filter(Boolean);
      }
      if (Array.isArray(b.subjects) && b.subjects.length > 0) {
        exam.subjects = b.subjects;
      }
      exam.updatedAt = new Date().toISOString();

      appendAuditLog({
        schoolId: req.activeSchoolId ?? null,
        actor: req.user!,
        action: 'STUDY_IQ_EXAM_UPDATED',
        entityType: 'study_iq_exam',
        entityId: exam.id,
        detail: `Updated StudyIQ exam "${exam.name}" (active=${exam.active}, syllabus=${exam.syllabusVersion}, date=${exam.examDate})`,
      });
      saveDb(db);
      res.json({ exam });
    },
  );

  // Admin: Update Freemium Feature Limits, Configurable Offer Label & AI Prompt Instructions
  app.patch(
    '/api/admin/study-iq/config',
    requireAuth,
    requireRoles(adminRoles),
    (req: AuthedRequest, res) => {
      const db = getDb();
      ensureStudyIqInitialized(db);
      const cfg = db.studyIqConfig!;
      const b = req.body as Partial<StudyIqAdminConfig>;

      if (typeof b.productName === 'string' && b.productName.trim()) cfg.productName = b.productName.trim();
      if (typeof b.tagline === 'string' && b.tagline.trim()) cfg.tagline = b.tagline.trim();
      if (b.freeTierLimits) {
        cfg.freeTierLimits = { ...cfg.freeTierLimits, ...b.freeTierLimits };
      }
      if (b.premiumTierLimits) {
        cfg.premiumTierLimits = { ...cfg.premiumTierLimits, ...b.premiumTierLimits };
      }
      if (typeof b.premiumOfferLabel === 'string') cfg.premiumOfferLabel = b.premiumOfferLabel.trim();
      if (typeof b.premiumOfferSubtext === 'string') cfg.premiumOfferSubtext = b.premiumOfferSubtext.trim();
      if (typeof b.counsellingCtaLabel === 'string') cfg.counsellingCtaLabel = b.counsellingCtaLabel.trim();
      if (typeof b.promptVersion === 'string' && b.promptVersion.trim()) cfg.promptVersion = b.promptVersion.trim();
      if (typeof b.aiPromptSystemInstructions === 'string' && b.aiPromptSystemInstructions.trim()) {
        cfg.aiPromptSystemInstructions = b.aiPromptSystemInstructions.trim();
      }
      if (typeof b.antiBurnoutMaxExtraMinutes === 'number') {
        cfg.antiBurnoutMaxExtraMinutes = Math.max(15, Math.min(45, b.antiBurnoutMaxExtraMinutes));
      }
      if (typeof b.default1471530Enabled === 'boolean') {
        cfg.default1471530Enabled = b.default1471530Enabled;
      }
      cfg.updatedAt = new Date().toISOString();
      cfg.updatedBy = req.user?.name || 'Administrator';

      appendAuditLog({
        schoolId: req.activeSchoolId ?? null,
        actor: req.user!,
        action: 'STUDY_IQ_CONFIG_UPDATED',
        entityType: 'study_iq_config',
        entityId: 'global',
        detail: `Updated StudyIQ limits & AI prompt (${cfg.promptVersion})`,
      });
      saveDb(db);
      res.json({ config: cfg });
    },
  );

  // Admin: Switch a StudyIQ Student Account Tier (Free <-> Premium)
  app.patch(
    '/api/admin/study-iq/accounts/:accountId/tier',
    requireAuth,
    requireRoles(adminRoles),
    (req: AuthedRequest, res) => {
      const db = getDb();
      ensureStudyIqInitialized(db);
      const acc = (db.studyIqAccounts || []).find((a) => a.id === req.params.accountId);
      if (!acc) {
        res.status(404).json({ error: 'StudyIQ student account not found.' });
        return;
      }
      const nextTier: StudyIqTier = req.body?.tier === 'premium' ? 'premium' : 'free';
      acc.tier = nextTier;
      appendAuditLog({
        schoolId: req.activeSchoolId ?? null,
        actor: req.user!,
        action: 'STUDY_IQ_TIER_UPDATED',
        entityType: 'study_iq_account',
        entityId: acc.id,
        detail: `Updated StudyIQ account ${acc.email} tier to ${nextTier}`,
      });
      saveDb(db);
      res.json({ account: sanitizeAccountForClient(acc) });
    },
  );
}
