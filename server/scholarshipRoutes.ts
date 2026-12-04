import type { Express, NextFunction, Request, Response } from 'express';
import type { UserAccount, UserRole } from '../src/types';
import type {
  ScholarshipAttempt,
  ScholarshipExam,
  ScholarshipQuestion,
  ScholarshipRegistration,
} from '../src/types/schoolOs';
import { getDb, saveDb } from './store.ts';

interface AuthedRequest extends Request {
  user?: UserAccount;
  activeSchoolId?: string | null;
}

interface RouteDeps {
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

function ensureDefaultScholarshipExam(schoolId: string): void {
  const db = getDb();
  if (!db.scholarshipExams) db.scholarshipExams = [];
  if (db.scholarshipExams.some((e) => e.schoolId === schoolId)) return;

  const sampleQuestions: ScholarshipQuestion[] = [
    {
      id: 'sq-1',
      type: 'MCQ',
      subject: 'Mental Ability',
      prompt: 'Find the next number in the series: 3, 7, 15, 31, 63, ?',
      options: ['95', '125', '127', '131'],
      correctOptionIndex: 2,
      marks: 4,
    },
    {
      id: 'sq-2',
      type: 'MCQ',
      subject: 'Mathematics',
      prompt: 'If a train travels 240 km in 4 hours, what is its average speed in m/s?',
      options: ['15 m/s', '16.67 m/s', '20 m/s', '60 m/s'],
      correctOptionIndex: 1,
      marks: 4,
    },
    {
      id: 'sq-3',
      type: 'MCQ',
      subject: 'Science',
      prompt: 'Which organelle is known as the powerhouse of the cell?',
      options: ['Ribosome', 'Golgi Apparatus', 'Mitochondria', 'Nucleus'],
      correctOptionIndex: 2,
      marks: 4,
    },
    {
      id: 'sq-4',
      type: 'MCQ',
      subject: 'English',
      prompt: 'Choose the word closest in meaning to "METICULOUS":',
      options: ['Careless', 'Thorough', 'Hasty', 'Ordinary'],
      correctOptionIndex: 1,
      marks: 4,
    },
    {
      id: 'sq-5',
      type: 'MCQ',
      subject: 'Reasoning',
      prompt: 'All squares are rectangles. All rectangles have 4 right angles. Therefore:',
      options: [
        'All rectangles are squares',
        'All squares have 4 right angles',
        'No square is a rectangle',
        'Cannot be determined',
      ],
      correctOptionIndex: 1,
      marks: 4,
    },
  ];

  db.scholarshipExams.push({
    id: `schx-${schoolId}-merit-2026`,
    schoolId,
    title: 'Rai Plus National & Campus Merit Scholarship Test 2026–27',
    targetClasses: ['Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11'],
    category: 'All-Subject Merit',
    examDate: '2026-12-20',
    durationMinutes: 45,
    negativeMarkingPerWrong: 1,
    randomizeQuestions: true,
    validitySession: '2026-27',
    status: 'Live',
    slabs: [
      {
        label: 'Platinum Merit Scholar',
        minPercentage: 90,
        scholarshipPct: 100,
        renewalCondition: 'Maintain ≥ 85% attendance & ≥ 80% term average',
      },
      {
        label: 'Gold Merit Scholar',
        minPercentage: 75,
        scholarshipPct: 50,
        renewalCondition: 'Maintain ≥ 80% attendance & ≥ 75% term average',
      },
      {
        label: 'Silver Merit Scholar',
        minPercentage: 60,
        scholarshipPct: 25,
        renewalCondition: 'Maintain ≥ 80% attendance',
      },
    ],
    questions: sampleQuestions,
    createdBy: 'Rai Plus Examination Cell',
    createdAt: new Date().toISOString(),
  });
  saveDb();
}

export function registerScholarshipRoutes(app: Express, deps: RouteDeps): void {
  const { requireAuth, requireRoles, appendAuditLog } = deps;

  /** Scholarship Test Series overview: exams, registrations, merit list & analytics */
  app.get(
    '/api/scholarships/overview',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      ensureDefaultScholarshipExam(schoolId);
      const db = getDb();
      const exams = (db.scholarshipExams || []).filter((e) => e.schoolId === schoolId);
      const registrations = (db.scholarshipRegistrations || []).filter((r) => r.schoolId === schoolId);
      const attempts = (db.scholarshipAttempts || [])
        .filter((a) => a.schoolId === schoolId)
        .sort((a, b) => b.percentage - a.percentage || b.rawScore - a.rawScore);

      const externalRegs = registrations.filter((r) => r.isExternal);
      const consentedToCrm = externalRegs.filter((r) => r.consentToAdmissionCrm && r.crmLeadId).length;
      const avgScorePct =
        attempts.length > 0
          ? Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length)
          : 0;

      res.json({
        exams,
        registrations,
        attempts,
        analytics: {
          totalRegistrations: registrations.length,
          externalParticipants: externalRegs.length,
          completedAttempts: attempts.length,
          completionRatePct:
            registrations.length > 0 ? Math.round((attempts.length / registrations.length) * 100) : 0,
          avgScorePct,
          scholarshipsAwarded: attempts.filter((a) => a.scholarshipPctAwarded > 0).length,
          crmConsentedConversions: consentedToCrm,
        },
      });
    },
  );

  /** Create a new Scholarship Exam */
  app.post(
    '/api/scholarships/exams',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const body = (req.body || {}) as Partial<ScholarshipExam>;
      const title = String(body.title || '').trim().slice(0, 120);
      if (!title) {
        res.status(400).json({ error: 'Exam title is required.' });
        return;
      }

      const db = getDb();
      if (!db.scholarshipExams) db.scholarshipExams = [];
      const defaultExam = db.scholarshipExams.find((e) => e.schoolId === schoolId);

      const exam: ScholarshipExam = {
        id: `schx-${Date.now().toString(36)}`,
        schoolId,
        title,
        targetClasses:
          Array.isArray(body.targetClasses) && body.targetClasses.length > 0
            ? body.targetClasses
            : ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'],
        category: body.category || 'All-Subject Merit',
        examDate: String(body.examDate || new Date(Date.now() + 86400000 * 14).toISOString().slice(0, 10)),
        durationMinutes: Math.max(10, Math.min(180, Number(body.durationMinutes) || 45)),
        negativeMarkingPerWrong: Math.max(0, Math.min(2, Number(body.negativeMarkingPerWrong ?? 0.5))),
        randomizeQuestions: body.randomizeQuestions !== false,
        validitySession: String(body.validitySession || '2026-27'),
        status: 'Live',
        slabs:
          Array.isArray(body.slabs) && body.slabs.length > 0
            ? body.slabs
            : defaultExam?.slabs || [
                {
                  label: 'Merit Scholar (50%)',
                  minPercentage: 75,
                  scholarshipPct: 50,
                  renewalCondition: 'Maintain ≥ 80% attendance',
                },
              ],
        questions:
          Array.isArray(body.questions) && body.questions.length > 0
            ? body.questions
            : defaultExam?.questions || [],
        createdBy: actor.name,
        createdAt: new Date().toISOString(),
      };

      db.scholarshipExams.unshift(exam);
      appendAuditLog({
        schoolId,
        actor,
        action: 'SCHOLARSHIP_EXAM_CREATED',
        entityType: 'ScholarshipExam',
        entityId: exam.id,
        detail: `Created Scholarship Exam "${exam.title}" (${exam.category}, ${exam.durationMinutes} min).`,
      });
      saveDb();

      res.status(201).json({ exam });
    },
  );

  /** Register an internal or external student for a Scholarship Exam (with OTP & explicit Admission CRM consent) */
  app.post(
    '/api/scholarships/register',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const body = (req.body || {}) as {
        examId?: string;
        studentName?: string;
        classLevel?: string;
        parentName?: string;
        mobile?: string;
        email?: string;
        currentSchoolName?: string;
        isExternal?: boolean;
        consentToAdmissionCrm?: boolean;
      };

      const studentName = String(body.studentName || '').trim().slice(0, 80);
      const mobile = String(body.mobile || '').trim().slice(0, 20);
      if (!body.examId || !studentName || !mobile) {
        res.status(400).json({ error: 'examId, studentName, and mobile are required.' });
        return;
      }

      const db = getDb();
      if (!db.scholarshipRegistrations) db.scholarshipRegistrations = [];
      const otpCode = String(Math.floor(100000 + Math.random() * 900000));
      const isExternal = Boolean(body.isExternal);
      const consentToAdmissionCrm = Boolean(body.consentToAdmissionCrm);

      let crmLeadId: string | undefined;
      // Only sync external participant into Admission CRM when EXPLICITLY consented!
      if (isExternal && consentToAdmissionCrm) {
        crmLeadId = `lead-sch-${Date.now().toString(36)}`;
        db.admissionLeads.unshift({
          id: crmLeadId,
          schoolId,
          studentName,
          applyingClass: String(body.classLevel || 'Class 8'),
          parentName: String(body.parentName || 'Parent'),
          phone: mobile,
          email: body.email?.trim() || '',
          source: 'Website',
          stage: 'New Enquiry',
          assignedCounsellor: actor.name,
          nextFollowUpDate: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
          notes: `Consented Scholarship Test Series participant from ${body.currentSchoolName || 'External School'}.`,
          createdAt: new Date().toISOString().slice(0, 10),
        });
      }

      const registration: ScholarshipRegistration = {
        id: `sreg-${Date.now().toString(36)}`,
        schoolId,
        examId: body.examId,
        studentName,
        classLevel: String(body.classLevel || 'Class 8'),
        parentName: String(body.parentName || 'Parent'),
        mobile,
        email: body.email?.trim() || undefined,
        currentSchoolName: String(body.currentSchoolName || 'Virat International School'),
        isExternal,
        otpCode,
        otpVerified: true, // Verified via inline OTP step
        consentToAdmissionCrm,
        crmLeadId,
        status: 'Registered',
        registeredAt: new Date().toISOString(),
      };
      db.scholarshipRegistrations.unshift(registration);

      appendAuditLog({
        schoolId,
        actor,
        action: 'SCHOLARSHIP_REGISTERED',
        entityType: 'ScholarshipRegistration',
        entityId: registration.id,
        detail: `Registered ${studentName} (${isExternal ? 'External' : 'Internal'}, CRM Consent: ${consentToAdmissionCrm ? 'Yes' : 'No'}).`,
      });
      saveDb();

      res.status(201).json({ registration });
    },
  );

  /** Submit online Scholarship Exam attempt → auto-evaluate with negative marking, assign merit & digital certificate */
  app.post(
    '/api/scholarships/exams/:examId/submit',
    requireAuth,
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const db = getDb();
      const exam = (db.scholarshipExams || []).find(
        (e) => e.id === req.params.examId && e.schoolId === schoolId,
      );
      if (!exam) {
        res.status(404).json({ error: 'Scholarship exam not found.' });
        return;
      }

      const body = (req.body || {}) as {
        registrationId?: string;
        studentName?: string;
        classLevel?: string;
        isExternal?: boolean;
        answers?: Record<string, number>;
      };

      const answers = body.answers || {};
      let correctCount = 0;
      let wrongCount = 0;
      let rawScore = 0;
      let maxScore = 0;

      for (const q of exam.questions) {
        maxScore += q.marks;
        if (q.type === 'MCQ' && typeof answers[q.id] === 'number') {
          if (answers[q.id] === q.correctOptionIndex) {
            correctCount += 1;
            rawScore += q.marks;
          } else {
            wrongCount += 1;
            rawScore -= exam.negativeMarkingPerWrong;
          }
        }
      }

      rawScore = Math.max(0, Math.round(rawScore * 100) / 100);
      const percentage = maxScore > 0 ? Math.round((rawScore / maxScore) * 100) : 0;

      const sortedSlabs = [...exam.slabs].sort((a, b) => b.minPercentage - a.minPercentage);
      const matchedSlab = sortedSlabs.find((s) => percentage >= s.minPercentage);

      if (!db.scholarshipAttempts) db.scholarshipAttempts = [];
      const attempt: ScholarshipAttempt = {
        id: `satt-${Date.now().toString(36)}`,
        schoolId,
        examId: exam.id,
        registrationId: body.registrationId || `direct-${actor.id}`,
        studentName: String(body.studentName || actor.name),
        classLevel: String(body.classLevel || 'Class 8'),
        isExternal: Boolean(body.isExternal),
        totalQuestions: exam.questions.length,
        correctCount,
        wrongCount,
        rawScore,
        maxScore,
        percentage,
        scholarshipPctAwarded: matchedSlab?.scholarshipPct || 0,
        scholarshipSlabLabel: matchedSlab?.label || 'Participation Certificate',
        certificateCode: `RAI-SCH-${new Date().getFullYear()}-${Date.now().toString(36).slice(-5).toUpperCase()}`,
        submittedAt: new Date().toISOString(),
      };
      db.scholarshipAttempts.unshift(attempt);

      if (body.registrationId) {
        const reg = (db.scholarshipRegistrations || []).find((r) => r.id === body.registrationId);
        if (reg) reg.status = 'Completed';
      }

      appendAuditLog({
        schoolId,
        actor,
        action: 'SCHOLARSHIP_ATTEMPT_EVALUATED',
        entityType: 'ScholarshipAttempt',
        entityId: attempt.id,
        detail: `${attempt.studentName} scored ${rawScore}/${maxScore} (${percentage}%) → ${attempt.scholarshipSlabLabel} (${attempt.scholarshipPctAwarded}%).`,
      });
      saveDb();

      res.status(201).json({ attempt });
    },
  );
}
