import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COUNSELLING_CATEGORIES,
  DEFAULT_N3C_INTERPRETATION_RULES,
  DEFAULT_N3C_QUESTIONS,
  N3C_COUNSELLING_SERVICES,
  N3C_ETHICAL_DISCLAIMER,
  N3C_FOUR_DIMENSIONS,
  N3C_ILLUSTRATIVE_SCENARIO,
  SUBSTANCE_SAFETY_NOTICE,
  buildHabitTransformationPlan,
  buildN3cDownloadableReportHtml,
  evaluateStressCheckIn,
  generateN3cRelationshipReport,
  makeDefaultNeedsProfile,
  recalculateHabitStreaks,
} from './personalCounsellingEngine';
import {
  BRAIN_GAMES_ETHICAL_NOTICE,
  DEFAULT_BRAIN_GAMES_CATALOG,
  DEFAULT_PROMO_COUPONS,
  DEFAULT_SERVICE_CATALOG,
  GROWTH_REPORT_ETHICAL_NOTICE,
  calculateAgeFromDob,
  calculateCheckoutPricing,
  canActorViewCounsellingRecord,
  canUserAccessGame,
  generateUnifiedPersonalGrowthReport,
  updateAchievementsAfterGame,
} from './studentHubEngine';
import type { N3cIndividualAssessment } from '../types/counsellingAndHub';

function makeN3cAssessment(overrides: Partial<N3cIndividualAssessment> = {}): N3cIndividualAssessment {
  return {
    id: 'n3c-a',
    userId: 'usr-a',
    personName: 'Person A',
    relationshipContext: 'Couple / Partner',
    pairInviteCode: 'N3C-TEST',
    partnerComparisonConsent: true,
    characteristics: {
      communicationStyle: 'Direct',
      attachmentPattern: 'Secure',
      coreValues: ['Trust', 'Respect'],
      temperament: 'Calm',
      emotionalNeeds: ['Clarity'],
      expectations: 'Mutual partnership',
    },
    capacity: {
      emotionalMaturity: 5,
      empathy: 5,
      activeListening: 4,
      conflictResolution: 4,
      patience: 4,
      responsibility: 5,
      willingnessToChange: 5,
    },
    circumstances: {
      familyInterference: 5,
      financialStress: 5,
      workPressure: 4,
      socialExpectations: 4,
      distanceOrTimeGap: 3,
      healthOrCaregivingLoad: 3,
      lifeStageNotes: 'High external financial & family pressure',
    },
    createdAt: '2026-11-29T00:00:00.000Z',
    updatedAt: '2026-11-29T00:00:00.000Z',
    ...overrides,
  };
}

test('N3C Model distinguishes High Capacity + External Circumstances from Characteristic conflict and never outputs automated pass/fail verdicts', () => {
  const personA = makeN3cAssessment();
  const personB = makeN3cAssessment({
    id: 'n3c-b',
    userId: 'usr-b',
    personName: 'Person B',
    characteristics: {
      ...personA.characteristics,
      communicationStyle: 'Reflective',
    },
  });

  const pairedReport = generateN3cRelationshipReport(personA, personB);
  assert.equal(pairedReport.isPairedReport, true);
  assert.equal(pairedReport.primaryFrictionSource, 'External Circumstances (High Capacity Present)');
  assert.equal(pairedReport.thirtyDayImprovementPlan.length, 4);
  assert.equal(pairedReport.ethicalDisclaimer, N3C_ETHICAL_DISCLAIMER);
  assert.ok(pairedReport.ethicalDisclaimer.toLowerCase().includes('not an automated compatibility verdict'));

  // Without mutual consent, partner profile is NOT merged
  const unconsentedPartner = makeN3cAssessment({ id: 'n3c-c', partnerComparisonConsent: false });
  const soloReport = generateN3cRelationshipReport(personA, unconsentedPartner);
  assert.equal(soloReport.isPairedReport, false);
  assert.equal(soloReport.individualB, undefined);

  // Consent withdrawal revokes partner comparison immediately
  const withdrawnPartner = makeN3cAssessment({
    id: 'n3c-w',
    partnerComparisonConsent: true,
    partnerConsentWithdrawnAt: '2026-11-29T05:00:00.000Z',
  });
  const afterWithdraw = generateN3cRelationshipReport(personA, withdrawnPartner);
  assert.equal(afterWithdraw.isPairedReport, false);
  assert.equal(afterWithdraw.individualB, undefined);
});

test('4D N3C SSLD Framework: covers all 4 dimensions (32 areas), Need-vs-Capacity analysis, safeguarding escalation, and downloadable report', () => {
  // All 4 interconnected dimensions × 8 areas = 32 areas & 32 default questions
  assert.equal(N3C_FOUR_DIMENSIONS.length, 4);
  assert.deepEqual(
    N3C_FOUR_DIMENSIONS.map((d) => d.key),
    ['needs', 'circumstances', 'characteristics', 'capacity'],
  );
  for (const dim of N3C_FOUR_DIMENSIONS) {
    assert.equal(dim.areas.length, 8, `${dim.title} must measure all 8 assessment areas`);
  }
  assert.equal(DEFAULT_N3C_QUESTIONS.length, 32);
  assert.equal(N3C_COUNSELLING_SERVICES.length, 7);
  assert.equal(DEFAULT_N3C_INTERPRETATION_RULES.forbidCompatibilityPercentage, true);
  assert.equal(DEFAULT_N3C_INTERPRETATION_RULES.forbidClinicalDiagnosis, true);

  // Illustrative SSLD scenario: Partner A emotional communication vs Partner B personal space + work/family load
  const pA = makeN3cAssessment({
    id: 'n3c-ex-a',
    personName: N3C_ILLUSTRATIVE_SCENARIO.partnerA.personName,
    needs: N3C_ILLUSTRATIVE_SCENARIO.partnerA.needs,
    circumstances: N3C_ILLUSTRATIVE_SCENARIO.partnerA.circumstances,
    characteristics: N3C_ILLUSTRATIVE_SCENARIO.partnerA.characteristics,
    capacity: N3C_ILLUSTRATIVE_SCENARIO.partnerA.capacity,
  });
  const pB = makeN3cAssessment({
    id: 'n3c-ex-b',
    personName: N3C_ILLUSTRATIVE_SCENARIO.partnerB.personName,
    needs: N3C_ILLUSTRATIVE_SCENARIO.partnerB.needs,
    circumstances: N3C_ILLUSTRATIVE_SCENARIO.partnerB.circumstances,
    characteristics: N3C_ILLUSTRATIVE_SCENARIO.partnerB.characteristics,
    capacity: N3C_ILLUSTRATIVE_SCENARIO.partnerB.capacity,
  });
  const dynamicsReport = generateN3cRelationshipReport(pA, pB);
  assert.equal(dynamicsReport.isPairedReport, true);
  assert.ok(dynamicsReport.needsComparison.conflictingNeeds.some((c) => /Personal Space/i.test(c)));
  assert.ok(dynamicsReport.needsComparison.unmetNeeds.length >= 1);
  assert.ok(dynamicsReport.needsComparison.needVsCapacityInsight.includes('NOT automatically a lack of love'));
  assert.ok(dynamicsReport.conflictTriggers.length >= 1);
  assert.ok(dynamicsReport.followUpAssessmentSchedule.length >= 3);
  assert.ok(dynamicsReport.frameworkAttribution.includes('Ka-Tat Tsang'));

  // Downloadable HTML report builds cleanly with zero compatibility percentage
  const html = buildN3cDownloadableReportHtml(dynamicsReport);
  assert.ok(html.includes('N3C RELATIONSHIP DYNAMICS REPORT'));
  assert.ok(html.includes('Partner A (Aarav)'));
  assert.ok(html.includes('Partner B (Meera)'));

  // Safeguarding & domestic abuse escalation pauses joint sessions
  const unsafeAssessment = makeN3cAssessment({
    id: 'n3c-safe-1',
    needs: makeDefaultNeedsProfile(),
    safeguarding: {
      feelsSafeInRelationship: false,
      coercionOrAbuseConcern: true,
      escalationTriggered: true,
    },
  });
  const safeReport = generateN3cRelationshipReport(unsafeAssessment, pB);
  assert.equal(safeReport.safeguardingEscalation.triggered, true);
  assert.equal(safeReport.safeguardingEscalation.jointSessionPaused, true);
  assert.equal(safeReport.primaryFrictionSource, 'Safeguarding Priority — Individual Safety First');
});

test('Break the Loop Habit Engine enforces medical withdrawal warnings for Alcohol/Smoking and tracks streaks', () => {
  assert.equal(COUNSELLING_CATEGORIES.length, 6);

  const alcoholPlan = buildHabitTransformationPlan({
    userId: 'usr-1',
    personName: 'Client A',
    habitType: 'Alcohol',
    frequencyPerWeek: 6,
    dailyDurationOrQuantity: 'Daily evening',
    readinessScore: 8,
    triggers: ['Work stress', 'Social gatherings'],
    consequencesNoted: ['Sleep disruption'],
  });

  assert.equal(alcoholPlan.dependenceRiskLevel, 'High — Medical/Specialist Screening Recommended');
  assert.equal(alcoholPlan.medicalSafetyWarning, SUBSTANCE_SAFETY_NOTICE);
  assert.ok(alcoholPlan.medicalSafetyWarning!.toLowerCase().includes('alcohol withdrawal can be medically dangerous'));

  const streaks = recalculateHabitStreaks([
    { id: '1', programmeId: 'p', userId: 'u', date: '2026-11-26', targetMet: true, urgeIntensity: 4, triggerEncountered: '', copingActionUsed: '', reflectionNote: '', createdAt: '' },
    { id: '2', programmeId: 'p', userId: 'u', date: '2026-11-27', targetMet: true, urgeIntensity: 3, triggerEncountered: '', copingActionUsed: '', reflectionNote: '', createdAt: '' },
    { id: '3', programmeId: 'p', userId: 'u', date: '2026-11-28', targetMet: false, urgeIntensity: 7, triggerEncountered: '', copingActionUsed: '', reflectionNote: '', createdAt: '' },
    { id: '4', programmeId: 'p', userId: 'u', date: '2026-11-29', targetMet: true, urgeIntensity: 3, triggerEncountered: '', copingActionUsed: '', reflectionNote: '', createdAt: '' },
  ]);
  assert.equal(streaks.bestStreakDays, 2);
  assert.equal(streaks.currentStreakDays, 1);
});

test('Stress Wellbeing check-in triggers escalation guidance on high stress or crisis keywords without diagnosing', () => {
  const highStress = evaluateStressCheckIn({
    userId: 'usr-1',
    mood: 'Overwhelmed',
    stressScore: 9,
    sleepHours: 5,
    primaryStressors: ['Board exams'],
    journalEntry: 'Feeling overwhelmed and exhausted.',
    breathingExerciseCompleted: false,
  });
  assert.equal(highStress.escalationGuidanceTriggered, true);
  assert.ok(highStress.weeklyPlanSuggestions.some((s) => s.includes('14416')));
});

test('Student Hub provides all 10 Brain Games, enforces Free vs Pro entitlement, updates achievements & calculates coupons + GST', () => {
  assert.equal(DEFAULT_BRAIN_GAMES_CATALOG.length, 10);
  assert.ok(BRAIN_GAMES_ETHICAL_NOTICE.toLowerCase().includes('never equated with iq'));

  const memoryMatrix = DEFAULT_BRAIN_GAMES_CATALOG.find((g) => g.id === 'memory_matrix')!;
  const logicMaster = DEFAULT_BRAIN_GAMES_CATALOG.find((g) => g.id === 'logic_master')!;
  assert.equal(canUserAccessGame(memoryMatrix, ['brain_games_basic']), true);
  assert.equal(canUserAccessGame(logicMaster, ['brain_games_basic']), false);
  assert.equal(canUserAccessGame(logicMaster, ['brain_games_basic', 'brain_games_premium']), true);

  const ach = updateAchievementsAfterGame(
    { userId: 'u1', totalPoints: 0, level: 1, streakDays: 0, lastActiveDate: null, badges: [] },
    { id: 'a1', userId: 'u1', gameId: 'memory_matrix', gameName: 'Memory Matrix', difficulty: 1, score: 90, accuracyPct: 90, durationSeconds: 25, playedAt: '2026-11-29' },
    '2026-11-29',
  );
  assert.ok(ach.totalPoints >= 80);
  assert.equal(ach.streakDays, 1);
  assert.ok(ach.badges.some((b) => b.id === 'sharp-focus'));

  // Subscription checkout with Annual discount + RAIPLUS20 coupon + 18% GST
  const compExam = DEFAULT_SERVICE_CATALOG.find((s) => s.id === 'svc-competitive-exam')!;
  const pricing = calculateCheckoutPricing({
    service: compExam,
    billingCycle: 'Monthly',
    couponCode: 'RAIPLUS20',
    coupons: DEFAULT_PROMO_COUPONS,
  });
  assert.equal(pricing.baseAmountInr, 199);
  assert.equal(pricing.discountInr, 40);
  assert.equal(pricing.appliedCoupon, 'RAIPLUS20');
  assert.equal(pricing.gstAmountInr, Math.round((199 - 40) * 0.18));
  assert.equal(pricing.totalPayableInr, 159 + pricing.gstAmountInr);
});

test('Unified Personal Growth Report generates non-diagnostic coaching insights', () => {
  const report = generateUnifiedPersonalGrowthReport({
    userId: 'u1',
    studentName: 'Ananya',
    consentActive: true,
    gameAttempts: [
      { id: '1', userId: 'u1', gameId: 'memory_matrix', gameName: 'Memory Matrix', difficulty: 1, score: 88, accuracyPct: 88, durationSeconds: 25, playedAt: '2026-11-29' },
    ],
    goals: [
      { id: 'g1', userId: 'u1', title: 'Finish Kinematics', category: 'Exam', targetDate: '2027-01-10', progressPct: 65, status: 'Active', createdAt: '2026-11-29' },
    ],
    studyTasksCompletedPct: 60,
    stressCheckIns: [
      evaluateStressCheckIn({
        userId: 'u1',
        mood: 'Stressed',
        stressScore: 7,
        sleepHours: 6,
        primaryStressors: ['Exams'],
        journalEntry: '',
        breathingExerciseCompleted: true,
      }),
    ],
    habitProgrammes: [],
  });
  assert.equal(report.ethicalGovernanceNote, GROWTH_REPORT_ETHICAL_NOTICE);
  assert.ok(report.insights.length >= 4);
  assert.equal(report.summaryMetrics.avgGameAccuracyPct, 88);
});

test('CRITICAL SECURITY: Enforces Minor vs Adult privacy, Assigned-Counsellor scoping, and School ERP isolation', () => {
  // 1. Minor detection from DOB
  assert.equal(calculateAgeFromDob('2012-01-01', new Date('2026-11-29')) < 18, true);
  assert.equal(calculateAgeFromDob('2000-01-01', new Date('2026-11-29')) >= 18, true);

  // 2. Adult counselling records MUST NEVER be visible to parents/guardians
  const adultGuardianAttempt = canActorViewCounsellingRecord({
    actorUserId: 'usr-parent-1',
    actorRole: 'parent',
    targetUserId: 'usr-adult-client',
    targetIsMinor: false,
    assignedCounsellorId: 'usr-coun-1',
    isVerifiedGuardianOfTarget: true,
    isClinicalNote: false,
  });
  assert.equal(adultGuardianAttempt.allowed, false);

  // 3. Verified guardian CAN view minor safeguarding summary (non-clinical-note)
  const minorGuardianSummary = canActorViewCounsellingRecord({
    actorUserId: 'usr-parent-1',
    actorRole: 'parent',
    targetUserId: 'usr-minor-client',
    targetIsMinor: true,
    assignedCounsellorId: 'usr-coun-1',
    isVerifiedGuardianOfTarget: true,
    isClinicalNote: false,
  });
  assert.equal(minorGuardianSummary.allowed, true);

  // 4. Assigned counsellor CAN access assigned clinical notes; unassigned counsellor is DENIED
  const assignedAccess = canActorViewCounsellingRecord({
    actorUserId: 'usr-coun-1',
    actorRole: 'counsellor',
    targetUserId: 'usr-adult-client',
    targetIsMinor: false,
    assignedCounsellorId: 'usr-coun-1',
    isVerifiedGuardianOfTarget: false,
    isClinicalNote: true,
  });
  assert.equal(assignedAccess.allowed, true);

  const unassignedAccess = canActorViewCounsellingRecord({
    actorUserId: 'usr-coun-other',
    actorRole: 'counsellor',
    targetUserId: 'usr-adult-client',
    targetIsMinor: false,
    assignedCounsellorId: 'usr-coun-1',
    isVerifiedGuardianOfTarget: false,
    isClinicalNote: true,
  });
  assert.equal(unassignedAccess.allowed, false);

  // 5. School ERP Principal / Teacher / Admin is STRICTLY DENIED private counselling records
  for (const schoolRole of ['principal', 'school_admin', 'teacher', 'student']) {
    const schoolAttempt = canActorViewCounsellingRecord({
      actorUserId: `usr-${schoolRole}`,
      actorRole: schoolRole,
      targetUserId: 'usr-adult-client',
      targetIsMinor: false,
      assignedCounsellorId: 'usr-coun-1',
      isVerifiedGuardianOfTarget: false,
      isClinicalNote: false,
    });
    assert.equal(schoolAttempt.allowed, false, `Role ${schoolRole} must NEVER read private counselling records`);
  }
});
