import type { Express, NextFunction, Request, Response } from 'express';
import type { UserAccount, UserRole } from '../src/types';
import {
  CONTINUATION_STAGES,
  FINANCIAL_YEAR_MONTHS,
  type AdmissionTargetPlan,
  type ContinuationStage,
  type FinancialMonthKey,
  type RetentionInterventionTask,
  type StudentContinuationRecord,
} from '../src/types/schoolOs.ts';
import { getDb, saveDb } from './store.ts';
import {
  computeContinuationSummary,
  computeTeacherIntelligence,
} from './raiIntelligenceEngine.ts';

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

function buildDefaultTargetPlan(schoolId: string, annualTarget = 250): AdmissionTargetPlan {
  // Realistic Indian academic admission seasonality weights (peak Jan–Apr)
  const weights: Record<FinancialMonthKey, number> = {
    April: 0.18,
    May: 0.08,
    June: 0.05,
    July: 0.06,
    August: 0.04,
    September: 0.03,
    October: 0.04,
    November: 0.06,
    December: 0.08,
    January: 0.12,
    February: 0.13,
    March: 0.13,
  };
  const monthlyTargets = {} as Record<FinancialMonthKey, number>;
  let allocated = 0;
  FINANCIAL_YEAR_MONTHS.forEach((m, idx) => {
    if (idx === FINANCIAL_YEAR_MONTHS.length - 1) {
      monthlyTargets[m] = Math.max(0, annualTarget - allocated);
    } else {
      const val = Math.round(annualTarget * weights[m]);
      monthlyTargets[m] = val;
      allocated += val;
    }
  });

  return {
    schoolId,
    academicSession: '2026-27',
    annualTarget,
    monthlyTargets,
    classTargets: {
      Nursery: 30,
      LKG: 20,
      UKG: 20,
      '1-A': 20,
      '6-A': 25,
      '7-A': 25,
      '9-A': 35,
      '11-Science': 40,
      '11-Commerce': 35,
    },
    routeTargets: {},
    enquiryToLeadRate: 0.68,
    leadToVisitRate: 0.56,
    visitToAdmissionRate: 0.48,
    costPerEnquiryInr: 420,
    maxStudentsPerSection: 40,
    updatedBy: 'System Default (Configurable)',
    updatedAt: new Date().toISOString(),
  };
}

export function registerAdmissionStrategistRoutes(app: Express, deps: RouteDeps): void {
  const { requireAuth, requireRoles, appendAuditLog } = deps;

  /** Unified AI Admission Strategist + Retention Intelligence + Capacity Planning + Management Recommendations */
  app.get(
    '/api/ai-strategist/overview',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator', 'counsellor', 'accountant']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const db = getDb();
      const students = (db.students || []).filter((s) => s.schoolId === schoolId);
      const leads = (db.admissionLeads || []).filter((l) => l.schoolId === schoolId);
      const feeAccounts = (db.feeAccounts || []).filter((f) => f.schoolId === schoolId);
      const complaints = (db.parentComplaints || []).filter((c) => c.schoolId === schoolId);
      const busRoutes = (db.busRoutes || []).filter((r) => r.schoolId === schoolId);
      const transportAllocs = (db.studentTransportAllocations || []).filter((a) => a.schoolId === schoolId);
      const staffProfiles = (db.staffProfiles || []).filter((p) => p.schoolId === schoolId);
      const timetable = (db.timetable || []).filter((t) => t.schoolId === schoolId);
      const scholarshipAttempts = (db.scholarshipAttempts || []).filter((a) => a.schoolId === schoolId);
      const retentionTasks = (db.retentionInterventionTasks || []).filter((t) => t.schoolId === schoolId);
      const decisions = (db.aiRecommendationDecisions || []).filter((d) => d.schoolId === schoolId);
      const attendanceSupport = (db.attendanceSupportRecords || []).filter((a) => a.schoolId === schoolId);
      const overdueFeeReminders = (db.feeReminders || []).filter(
        (r) => r.schoolId === schoolId && r.status !== 'Paid' && r.dueDate < new Date().toISOString().slice(0, 10),
      );
      const teacherIntel = computeTeacherIntelligence(db, schoolId);
      const continuationSummary = computeContinuationSummary(db, schoolId);
      const dataFreshnessIso = new Date().toISOString();

      const plan: AdmissionTargetPlan =
        db.admissionTargetPlans?.[schoolId] || buildDefaultTargetPlan(schoolId, 250);

      // 1. Target-Based Admission Funnel (uses historical conversion when >= 10 leads exist, else configured assumptions)
      const confirmedLeads = leads.filter((l) => l.stage === 'Confirmed').length;
      const visitLeads = leads.filter((l) =>
        ['Campus Visit', 'Document Verification', 'Confirmed'].includes(l.stage),
      ).length;
      const qualifiedLeads = leads.filter((l) => l.stage !== 'New Enquiry').length;

      const usesHistoricalRates = leads.length >= 10 && confirmedLeads >= 2;
      const enquiryToLeadRate = usesHistoricalRates
        ? Math.max(0.25, Math.min(0.95, qualifiedLeads / Math.max(1, leads.length)))
        : plan.enquiryToLeadRate;
      const leadToVisitRate = usesHistoricalRates
        ? Math.max(0.2, Math.min(0.95, visitLeads / Math.max(1, qualifiedLeads)))
        : plan.leadToVisitRate;
      const visitToAdmissionRate = usesHistoricalRates
        ? Math.max(0.15, Math.min(0.95, confirmedLeads / Math.max(1, visitLeads)))
        : plan.visitToAdmissionRate;

      const remainingTarget = Math.max(0, plan.annualTarget - confirmedLeads);
      const overallConversionRate = enquiryToLeadRate * leadToVisitRate * visitToAdmissionRate;
      const visitsRequired = Math.ceil(remainingTarget / Math.max(0.1, visitToAdmissionRate));
      const counsellingRequired = Math.ceil(visitsRequired * 1.15);
      const demoClassesRequired = Math.ceil(visitsRequired * 0.75);
      const qualifiedLeadsRequired = Math.ceil(visitsRequired / Math.max(0.1, leadToVisitRate));
      const enquiriesRequired = Math.ceil(qualifiedLeadsRequired / Math.max(0.1, enquiryToLeadRate));
      const estimatedMarketingBudgetInr = enquiriesRequired * plan.costPerEnquiryInr;

      const funnel = {
        annualTarget: plan.annualTarget,
        admissionsCompleted: confirmedLeads,
        admissionsRemaining: remainingTarget,
        usesHistoricalRates,
        conversionBasis: usesHistoricalRates
          ? `Derived from ${leads.length} historical CRM enquiries`
          : 'Configurable planning assumptions (insufficient historical sample)',
        enquiryToLeadPct: Math.round(enquiryToLeadRate * 100),
        leadToVisitPct: Math.round(leadToVisitRate * 100),
        visitToAdmissionPct: Math.round(visitToAdmissionRate * 100),
        overallConversionPct: Math.round(overallConversionRate * 100),
        enquiriesRequired,
        qualifiedLeadsRequired,
        counsellingRequired,
        campusVisitsRequired: visitsRequired,
        demoClassesRequired,
        estimatedMarketingBudgetInr,
        stageCounts: {
          totalEnquiries: leads.length,
          newEnquiry: leads.filter((l) => l.stage === 'New Enquiry').length,
          followUpScheduled: leads.filter((l) => l.stage === 'Follow-up Scheduled').length,
          campusVisit: leads.filter((l) => l.stage === 'Campus Visit').length,
          documentVerification: leads.filter((l) => l.stage === 'Document Verification').length,
          confirmed: confirmedLeads,
        },
      };

      // 2. Explainable AI Admission Probability per Lead (clearly marked as Estimate)
      const stageBaseProb: Record<string, number> = {
        'New Enquiry': 28,
        'Follow-up Scheduled': 46,
        'Campus Visit': 70,
        'Document Verification': 86,
        Confirmed: 100,
      };
      const leadPredictions = leads.map((lead) => {
        const reasons: string[] = [];
        const barriers: string[] = [];
        let score = stageBaseProb[lead.stage] ?? 35;

        if (lead.source === 'Referral' || lead.source === 'Walk-in') {
          score += 12;
          reasons.push(`High-intent source (${lead.source})`);
        } else {
          reasons.push(`Enquiry source: ${lead.source}`);
        }

        if (lead.stage === 'Campus Visit' || lead.stage === 'Document Verification') {
          reasons.push('Parent has already progressed to campus visit / verification');
        } else if (lead.stage !== 'Confirmed') {
          barriers.push('Campus visit not yet completed');
        }

        if (lead.notes?.toLowerCase().includes('fee') || lead.notes?.toLowerCase().includes('discount')) {
          score -= 8;
          barriers.push('Fee affordability / installment discussion pending');
        }
        if (lead.notes?.toLowerCase().includes('bus') || lead.notes?.toLowerCase().includes('transport')) {
          barriers.push('Transport route pickup confirmation needed');
        }

        const probabilityPct = lead.stage === 'Confirmed' ? 100 : Math.max(12, Math.min(95, score));
        const quality =
          probabilityPct >= 75
            ? 'High Potential'
            : probabilityPct >= 50
              ? 'Warm Prospect'
              : 'Needs Nurturing';
        const recommendedAction =
          lead.stage === 'Confirmed'
            ? 'Complete student onboarding & section allotment'
            : lead.stage === 'Document Verification'
              ? 'Finalize admission fee receipt & issue welcome kit'
              : lead.stage === 'Campus Visit'
                ? 'Schedule 1-on-1 Principal/Counsellor closing call within 48 hrs'
                : 'Arrange parent counselling & guided campus tour';

        const enDraft = `Dear ${lead.parentName}, thank you for enquiring for ${lead.studentName} (${lead.applyingClass}). We would love to welcome you for a personalized campus visit & counselling session this week.`;
        const hiDraft = `नमस्ते ${lead.parentName} जी, ${lead.studentName} (${lead.applyingClass}) के प्रवेश हेतु आपकी पूछताछ के लिए धन्यवाद। कृपया इस सप्ताह स्कूल कैंपस विज़िट और काउंसलिंग के लिए समय निर्धारित करें।`;

        return {
          leadId: lead.id,
          studentName: lead.studentName,
          applyingClass: lead.applyingClass,
          parentName: lead.parentName,
          phone: lead.phone,
          source: lead.source,
          stage: lead.stage,
          assignedCounsellor: lead.assignedCounsellor,
          probabilityPct,
          isEstimate: true,
          quality,
          reasons,
          barriers,
          recommendedAction,
          suggestedFollowUpDate: lead.nextFollowUpDate || new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
          communicationDrafts: { english: enDraft, hindi: hiDraft },
        };
      });

      // 3. Explainable AI Student Retention Intelligence (with human-review safeguard)
      const feeByStudent = new Map(feeAccounts.filter((f) => f.studentId).map((f) => [f.studentId!, f]));
      const retentionAlerts = students
        .map((stu) => {
          let riskScore = 8;
          const indicators: string[] = [];

          if ((stu.attendancePct || 0) < 75) {
            riskScore += 36;
            indicators.push(`Low attendance (${stu.attendancePct}%)`);
          } else if ((stu.attendancePct || 0) < 82) {
            riskScore += 18;
            indicators.push(`Declining attendance (${stu.attendancePct}%)`);
          }

          const feeAcc = feeByStudent.get(stu.id);
          const due = feeAcc?.balanceFeesInr ?? stu.feeBalanceInr ?? 0;
          if (due > 18000) {
            riskScore += 28;
            indicators.push(`Substantial pending fee balance (₹${Math.round(due).toLocaleString('en-IN')})`);
          } else if (due > 8000) {
            riskScore += 14;
            indicators.push(`Pending fee installment (₹${Math.round(due).toLocaleString('en-IN')})`);
          }

          const stuComplaints = complaints.filter((c) => c.studentId === stu.id && c.status !== 'Resolved');
          if (stuComplaints.length > 0) {
            riskScore += 26;
            indicators.push(`${stuComplaints.length} unresolved parent grievance(s)`);
          }

          const hasAttSupport = attendanceSupport.some((a) => a.studentId === stu.id);
          if (hasAttSupport) {
            riskScore += 12;
            indicators.push('Flagged in Attendance Support pattern tracker');
          }

          const hasOverdueCommitment = overdueFeeReminders.some((r) => (r.studentIds || []).includes(stu.id));
          if (hasOverdueCommitment) {
            riskScore += 14;
            indicators.push('Missed / overdue Expected Fee Commitment date');
          }

          const capped = Math.min(96, riskScore);
          const riskCategory: RetentionInterventionTask['riskCategory'] =
            capped >= 70
              ? 'Critical Risk'
              : capped >= 48
                ? 'High Risk'
                : capped >= 26
                  ? 'Moderate Risk'
                  : 'Low Risk';

          const primaryReason = indicators[0] || 'Stable engagement & attendance';
          const recommendedIntervention =
            stuComplaints.length > 0
              ? 'Schedule immediate Principal / Coordinator grievance resolution meeting'
              : due > 15000
                ? 'Offer authorized installment / Expected Fee Commitment plan'
                : (stu.attendancePct || 0) < 75
                  ? 'Arrange parent counselling call + remedial / Bridge Class academic support'
                  : 'Routine positive parent check-in';

          return {
            studentId: stu.id,
            studentName: stu.name,
            classSection: stu.classSection,
            guardianName: stu.guardianName,
            guardianPhone: stu.guardianPhone,
            riskScore: capped,
            riskCategory,
            isEstimate: true,
            humanReviewRequired: true,
            primaryReason,
            indicators,
            recommendedIntervention,
            englishDraft: `Dear ${stu.guardianName}, we noticed ${primaryReason.toLowerCase()} for ${stu.name} (Class ${stu.classSection}). Let us connect this week to support ${stu.name} together.`,
            hindiDraft: `नमस्ते ${stu.guardianName} जी, ${stu.name} (कक्षा ${stu.classSection}) के संबंध में हम आपसे संवाद करना चाहते हैं ताकि छात्र की पढ़ाई और उपस्थिति में पूरा सहयोग मिल सके।`,
            existingTask: retentionTasks.find((t) => t.studentId === stu.id && t.status !== 'Closed') || null,
          };
        })
        .sort((a, b) => b.riskScore - a.riskScore);

      // 4. Class-Wise, Section-Wise & Route-Wise Capacity Intelligence
      const classGroups = new Map<string, { sections: Set<string>; enrolled: number }>();
      for (const s of students) {
        const baseClass = s.classSection.split('-')[0].trim();
        const cur = classGroups.get(baseClass) || { sections: new Set<string>(), enrolled: 0 };
        cur.sections.add(s.classSection);
        cur.enrolled += 1;
        classGroups.set(baseClass, cur);
      }

      const maxPerSection = plan.maxStudentsPerSection || 40;
      const classCapacity = Array.from(classGroups.entries()).map(([grade, info]) => {
        const enquiries = leads.filter((l) =>
          l.applyingClass.toLowerCase().includes(grade.toLowerCase()),
        ).length;
        const expectedAdmissions = Math.max(
          Math.round(enquiries * visitToAdmissionRate),
          plan.classTargets[grade] || plan.classTargets[`${grade}-A`] || 0,
        );
        const expectedWithdrawals = continuationSummary.withdrawalsByGrade.get(grade) || 0;
        const currentSections = Math.max(1, info.sections.size);
        const totalCapacity = currentSections * maxPerSection;
        const projectedStrength = Math.max(0, info.enrolled - expectedWithdrawals + expectedAdmissions);
        const availableSeats = totalCapacity - projectedStrength;
        const needsNewSection = projectedStrength > totalCapacity;

        return {
          grade,
          sections: Array.from(info.sections),
          currentSections,
          currentEnrolled: info.enrolled,
          studentsPerSection: Math.round(info.enrolled / currentSections),
          maxCapacityPerSection: maxPerSection,
          totalCapacity,
          enquiries,
          expectedAdmissions,
          expectedWithdrawals,
          projectedStrength,
          availableSeats,
          needsNewSection,
          recommendation: needsNewSection
            ? `Evaluate opening 1 additional section in Class ${grade} (+${Math.abs(availableSeats)} seats above ${maxPerSection}/section cap; ${teacherIntel.additionalSectionsAbsorbableByExistingStaff > 0 ? 'existing teachers have free periods to absorb partial load' : 'additional subject teacher hiring needed'}).`
            : `Sufficient capacity (${availableSeats} seats remaining).`,
        };
      });

      const routeCapacity = busRoutes.map((route) => {
        const assignedCount = transportAllocs.filter((a) => a.routeId === route.id).length;
        const expectedNew = Math.round(remainingTarget * 0.08);
        const cap = route.capacity || 40;
        const projected = assignedCount + expectedNew;
        const utilizationPct = Math.round((assignedCount / Math.max(1, cap)) * 100);
        return {
          routeId: route.id,
          routeCode: route.routeCode,
          routeName: route.routeName,
          vehicleNo: route.busNumber,
          seatCapacity: cap,
          currentStudents: assignedCount,
          expectedNewTransportStudents: expectedNew,
          availableSeats: Math.max(0, cap - assignedCount),
          utilizationPct,
          status:
            projected > cap
              ? 'Overloaded Risk'
              : utilizationPct < 50
                ? 'Underutilized'
                : 'Optimal',
          recommendation:
            projected > cap
              ? `Route ${route.routeCode} projected to exceed ${cap} seats — evaluate feeder shuttle or split pickup.`
              : utilizationPct < 50
                ? `Route ${route.routeCode} is ${utilizationPct}% utilized — good candidate for locality admission campaign.`
                : 'Balanced route utilization.',
        };
      });

      const newSectionsNeeded = classCapacity.filter((c) => c.needsNewSection).length;
      const newBusesNeeded = routeCapacity.filter((r) => r.status === 'Overloaded Risk').length;
      const sectionsAbsorbedByExistingTeachers = Math.min(
        newSectionsNeeded,
        teacherIntel.additionalSectionsAbsorbableByExistingStaff,
      );
      const additionalTeachersNeeded = Math.max(
        0,
        Math.ceil((newSectionsNeeded - sectionsAbsorbedByExistingTeachers) * 1.5),
      );
      const resourceForecast = {
        newSectionsNeeded,
        newClassroomsNeeded: newSectionsNeeded,
        totalFreeTeachingPeriods: teacherIntel.totalFreeTeachingPeriods,
        sectionsAbsorbedByExistingTeachers,
        additionalTeachersNeeded,
        teacherCapacityVerdict:
          newSectionsNeeded === 0
            ? 'Existing sections & teachers are sufficient for current projections.'
            : additionalTeachersNeeded === 0
              ? `Existing teachers have ${teacherIntel.totalFreeTeachingPeriods} free periods/wk — can absorb ${newSectionsNeeded} new section(s) without immediate hiring.`
              : `Existing teachers can absorb ${sectionsAbsorbedByExistingTeachers} section(s); hire ${additionalTeachersNeeded} additional subject teacher(s) for remaining load.`,
        furnitureSetsNeeded: newSectionsNeeded * maxPerSection,
        digitalPanelsNeeded: newSectionsNeeded,
        newBusesNeeded,
        estimatedAnnualStaffCostInr: additionalTeachersNeeded * 360000,
        estimatedInfraSetupCostInr: newSectionsNeeded * 280000 + newBusesNeeded * 2200000,
        estimatedAdditionalRevenueInr: remainingTarget * 38000,
      };

      // 5. Smart Campaigns & Unified AI Management Recommendations
      const smartCampaigns = [
        {
          id: 'camp-referral',
          title: 'Parent Referral Ambassador Programme',
          channel: 'Existing Parents',
          budgetInr: 25000,
          expectedLeads: 65,
          expectedAdmissions: 28,
          rationale: 'Referral enquiries historically convert 2.1× faster than cold walk-ins.',
        },
        {
          id: 'camp-scholarship',
          title: 'Rai Plus District Merit Scholarship Test Series',
          channel: 'External Schools & Coaching',
          budgetInr: 45000,
          expectedLeads: 180,
          expectedAdmissions: 42,
          rationale: `${scholarshipAttempts.length} attempt(s) tracked; scholarship toppers yield strong Class 6–11 admissions.`,
        },
        {
          id: 'camp-route-locality',
          title: 'Underutilized Bus Route Locality Drive',
          channel: 'Door-to-Door + WhatsApp Geo-Campaign',
          budgetInr: 35000,
          expectedLeads: 95,
          expectedAdmissions: 24,
          rationale: 'Fills existing empty bus seats without purchasing new vehicles.',
        },
      ];

      // Check teacher overload (> 36 periods/wk)
      const teacherLoad = new Map<string, number>();
      timetable.forEach((s) => teacherLoad.set(s.teacherName, (teacherLoad.get(s.teacherName) || 0) + 1));
      const overloadedTeachers = Array.from(teacherLoad.entries()).filter(([, c]) => c > 36);

      const decisionMap = new Map(decisions.map((d) => [d.recommendationId, d]));
      const recommendations = [
        ...classCapacity
          .filter((c) => c.needsNewSection)
          .slice(0, 2)
          .map((c) => ({
            id: `rec-sec-${c.grade}`,
            category: 'Capacity Planning',
            priority: 'High' as const,
            title: `Class ${c.grade} may require an additional section`,
            reason: `Projected strength (${c.projectedStrength}) exceeds configured capacity (${c.totalCapacity}) across ${c.currentSections} section(s).`,
            expectedBenefit: `Prevents overcrowding and unlocks ${maxPerSection} additional seats.`,
            estimatedCostInr: 280000,
            recommendedAction: `Approve new section ${c.grade}-${String.fromCharCode(65 + c.currentSections)} in Class Management.`,
            approvalRequired: 'Principal / School Admin',
            decision: decisionMap.get(`rec-sec-${c.grade}`) || null,
          })),
        {
          id: 'rec-retention-urgent',
          category: 'Student Retention',
          priority: 'High' as const,
          title: `${retentionAlerts.filter((r) => r.riskCategory === 'High Risk' || r.riskCategory === 'Critical Risk').length} student(s) require immediate retention follow-up`,
          reason: 'Flagged by attendance < 75%, pending fees, or open parent grievances.',
          expectedBenefit: 'Protects student retention & ~₹3.8L+ annual tuition continuity.',
          estimatedCostInr: 0,
          recommendedAction: 'Assign counsellor & class teacher follow-up calls within 72 hours.',
          approvalRequired: 'Principal / Coordinator',
          decision: decisionMap.get('rec-retention-urgent') || null,
        },
        ...(overloadedTeachers.length > 0
          ? [
              {
                id: 'rec-teacher-overload',
                category: 'Staff Workload',
                priority: 'Medium' as const,
                title: `${overloadedTeachers.length} teacher(s) exceed 36 periods/week limit`,
                reason: overloadedTeachers.map(([n, c]) => `${n} (${c}P/wk)`).join(', '),
                expectedBenefit: 'Improves teaching quality & reduces burnout.',
                estimatedCostInr: 0,
                recommendedAction: 'Run Real-Time Workload Optimizer in Teacher–Class Matrix.',
                approvalRequired: 'Principal',
                decision: decisionMap.get('rec-teacher-overload') || null,
              },
            ]
          : []),
        {
          id: 'rec-scholarship-funnel',
          category: 'Admissions Growth',
          priority: 'Medium' as const,
          title: 'Launch Mega Scholarship Test Series for Classes 6–11',
          reason: `Remaining annual admission target: ${remainingTarget} students (${enquiriesRequired} enquiries required).`,
          expectedBenefit: 'High-merit external student pipeline with transparent consent-based CRM sync.',
          estimatedCostInr: 45000,
          recommendedAction: 'Publish new exam in Scholarship Test Series tab.',
          approvalRequired: 'COO / Principal',
          decision: decisionMap.get('rec-scholarship-funnel') || null,
        },
      ];

      // 6. Unified Executive KPIs
      const totalFeeCollected = feeAccounts.reduce((s, a) => s + (a.paidAmountInr || 0), 0);
      const totalFeeOutstanding = feeAccounts.reduce((s, a) => s + (a.balanceFeesInr || 0), 0);
      const monthlyPayrollInr = staffProfiles.reduce((s, p) => s + (p.baseMonthlySalaryInr || 0), 0);

      res.json({
        dataFreshnessIso,
        targetPlan: plan,
        funnel,
        leadPredictions,
        retentionAlerts: retentionAlerts.slice(0, 40),
        retentionSummary: {
          totalStudents: students.length,
          criticalCount: retentionAlerts.filter((r) => r.riskCategory === 'Critical Risk').length,
          highCount: retentionAlerts.filter((r) => r.riskCategory === 'High Risk').length,
          moderateCount: retentionAlerts.filter((r) => r.riskCategory === 'Moderate Risk').length,
          lowCount: retentionAlerts.filter((r) => r.riskCategory === 'Low Risk').length,
          openTasksCount: retentionTasks.filter((t) => t.status === 'Open' || t.status === 'In Progress').length,
          retainedCount: retentionTasks.filter((t) => t.status === 'Retained').length,
        },
        continuationSummary: {
          totalStudents: continuationSummary.totalStudents,
          confirmedContinuing: continuationSummary.confirmedContinuing,
          expectedWithdrawals: continuationSummary.expectedWithdrawals,
          pendingConfirmations: continuationSummary.pendingConfirmations,
          continuationRatePct: continuationSummary.continuationRatePct,
          withdrawalRatePct: continuationSummary.withdrawalRatePct,
          stageCounts: continuationSummary.stageCounts,
        },
        teacherIntelligenceSummary: {
          overloadedTeachers: teacherIntel.overloadedTeachers,
          underutilizedTeachers: teacherIntel.underutilizedTeachers,
          successionRiskSubjects: teacherIntel.successionRiskSubjects,
          totalFreeTeachingPeriods: teacherIntel.totalFreeTeachingPeriods,
          additionalSectionsAbsorbableByExistingStaff:
            teacherIntel.additionalSectionsAbsorbableByExistingStaff,
        },
        retentionTasks,
        classCapacity,
        routeCapacity,
        resourceForecast,
        smartCampaigns,
        recommendations: recommendations.map((r) => ({
          ...r,
          confidence: usesHistoricalRates ? 'High' : 'Estimate',
          dataFreshnessIso,
          targetTab:
            r.category === 'Capacity Planning'
              ? 'class_management'
              : r.category === 'Student Retention'
                ? 'ai_admission_strategist'
                : r.category === 'Staff Workload'
                  ? 'staff_management_os'
                  : 'scholarship_series',
        })),
        actionHistory: decisions.slice(0, 25),
        executiveKpis: {
          totalStudents: students.length,
          totalStaff: staffProfiles.length,
          activeBuses: busRoutes.length,
          totalFeeCollectedInr: totalFeeCollected,
          totalFeeOutstandingInr: totalFeeOutstanding,
          monthlyPayrollInr,
          annualPayrollProjectedInr: monthlyPayrollInr * 12,
          avgAttendancePct:
            students.length > 0
              ? Math.round(students.reduce((s, st) => s + (st.attendancePct || 0), 0) / students.length)
              : 0,
        },
      });
    },
  );

  /** Update / override Admission Target Plan (Super Admin / COO / Principal / School Admin) */
  app.put(
    '/api/ai-strategist/targets',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const body = (req.body || {}) as Partial<AdmissionTargetPlan>;
      const db = getDb();
      if (!db.admissionTargetPlans) db.admissionTargetPlans = {};
      const current = db.admissionTargetPlans[schoolId] || buildDefaultTargetPlan(schoolId, 250);
      const nextAnnual = Math.max(10, Math.min(5000, Math.round(Number(body.annualTarget ?? current.annualTarget))));

      const nextPlan: AdmissionTargetPlan = {
        ...buildDefaultTargetPlan(schoolId, nextAnnual),
        ...current,
        ...body,
        schoolId,
        annualTarget: nextAnnual,
        monthlyTargets:
          body.monthlyTargets || buildDefaultTargetPlan(schoolId, nextAnnual).monthlyTargets,
        maxStudentsPerSection: Math.max(
          15,
          Math.min(60, Math.round(Number(body.maxStudentsPerSection ?? current.maxStudentsPerSection))),
        ),
        updatedBy: actor.name,
        updatedAt: new Date().toISOString(),
      };
      db.admissionTargetPlans[schoolId] = nextPlan;

      appendAuditLog({
        schoolId,
        actor,
        action: 'ADMISSION_TARGET_UPDATED',
        entityType: 'AdmissionTargetPlan',
        entityId: schoolId,
        detail: `Updated annual admission target to ${nextAnnual} (section cap ${nextPlan.maxStudentsPerSection}).`,
      });
      saveDb();

      res.json({ targetPlan: nextPlan });
    },
  );

  /** Create a Retention Intervention Task */
  app.post(
    '/api/ai-strategist/retention-tasks',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator', 'counsellor']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const body = (req.body || {}) as Partial<RetentionInterventionTask>;
      if (!body.studentId || !body.studentName) {
        res.status(400).json({ error: 'studentId and studentName are required.' });
        return;
      }

      const db = getDb();
      if (!db.retentionInterventionTasks) db.retentionInterventionTasks = [];
      const now = new Date().toISOString();
      const task: RetentionInterventionTask = {
        id: `ret-${Date.now().toString(36)}`,
        schoolId,
        studentId: body.studentId,
        studentName: body.studentName,
        classSection: body.classSection || '',
        riskScore: Number(body.riskScore || 50),
        riskCategory: body.riskCategory || 'High Risk',
        primaryReason: body.primaryReason || 'Retention risk indicator flagged',
        indicators: Array.isArray(body.indicators) ? body.indicators : [],
        recommendedIntervention: body.recommendedIntervention || 'Parent counselling call',
        responsibleStaff: body.responsibleStaff || actor.name,
        followUpDeadline: body.followUpDeadline || new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
        status: 'Open',
        createdBy: actor.name,
        createdAt: now,
        updatedAt: now,
      };
      db.retentionInterventionTasks.unshift(task);
      saveDb();

      res.status(201).json({ task });
    },
  );

  /** Update Retention Task status / outcome */
  app.patch(
    '/api/ai-strategist/retention-tasks/:id',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator', 'counsellor']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const db = getDb();
      const task = (db.retentionInterventionTasks || []).find((t) => t.id === req.params.id);
      if (!task) {
        res.status(404).json({ error: 'Retention task not found.' });
        return;
      }
      if (req.body?.status) task.status = req.body.status;
      if (typeof req.body?.outcomeNote === 'string') task.outcomeNote = req.body.outcomeNote.trim().slice(0, 300);
      task.updatedAt = new Date().toISOString();
      appendAuditLog({
        schoolId: task.schoolId,
        actor,
        action: 'RETENTION_TASK_UPDATED',
        entityType: 'RetentionInterventionTask',
        entityId: task.id,
        detail: `Retention task for ${task.studentName} marked ${task.status}.`,
      });
      saveDb();
      res.json({ task });
    },
  );

  /** Approve, Reject, Defer, or Assign an AI Management Recommendation (with full Action History) */
  app.post(
    '/api/ai-strategist/recommendations/:id/action',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }
      const rawStatus = String(req.body?.status || 'Approved');
      const allowedStatuses = new Set(['Approved', 'Rejected', 'Deferred', 'Assigned', 'Dismissed']);
      const status = (allowedStatuses.has(rawStatus) ? rawStatus : 'Approved') as
        | 'Approved'
        | 'Rejected'
        | 'Deferred'
        | 'Assigned'
        | 'Dismissed';
      const assignedTo =
        typeof req.body?.assignedTo === 'string' && req.body.assignedTo.trim()
          ? req.body.assignedTo.trim().slice(0, 80)
          : undefined;

      const db = getDb();
      if (!db.aiRecommendationDecisions) db.aiRecommendationDecisions = [];
      const decision = {
        recommendationId: String(req.params.id),
        schoolId,
        status,
        assignedTo,
        decidedBy: actor.name,
        decidedByRole: actor.role,
        decidedAt: new Date().toISOString(),
        note: typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 200) : undefined,
      };
      db.aiRecommendationDecisions.unshift(decision);
      appendAuditLog({
        schoolId,
        actor,
        action: `AI_RECOMMENDATION_${status.toUpperCase()}`,
        entityType: 'AiRecommendationDecision',
        entityId: decision.recommendationId,
        detail: `${status} AI recommendation ${decision.recommendationId}${assignedTo ? ` (Assigned to ${assignedTo})` : ''}.`,
      });
      saveDb();
      res.json({ decision });
    },
  );

  /** 10-Stage Annual Student Continuation & Renewal Confirmation Overview */
  app.get(
    '/api/continuation/overview',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator', 'counsellor', 'teacher']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const db = getDb();
      const students = (db.students || []).filter((s) => s.schoolId === schoolId);
      const records = (db.studentContinuations || []).filter((c) => c.schoolId === schoolId);
      const byStudent = new Map(records.map((r) => [r.studentId, r]));
      const summary = computeContinuationSummary(db, schoolId);

      const rows = students.map((stu) => {
        const existing = byStudent.get(stu.id);
        return (
          existing || {
            id: `cont-default-${stu.id}`,
            schoolId,
            academicSession: '2026-27',
            studentId: stu.id,
            studentName: stu.name,
            classSection: stu.classSection,
            stage: 'Continuation intention not collected' as ContinuationStage,
            renewalFormReceived: false,
            feeClearanceVerified: (stu.feeBalanceInr || 0) === 0,
            updatedBy: 'System',
            updatedAt: new Date().toISOString(),
          }
        );
      });

      res.json({
        stages: CONTINUATION_STAGES,
        summary: {
          totalStudents: summary.totalStudents,
          confirmedContinuing: summary.confirmedContinuing,
          expectedWithdrawals: summary.expectedWithdrawals,
          pendingConfirmations: summary.pendingConfirmations,
          continuationRatePct: summary.continuationRatePct,
          withdrawalRatePct: summary.withdrawalRatePct,
          stageCounts: summary.stageCounts,
        },
        rows,
      });
    },
  );

  /** Update a student's 10-Stage Annual Continuation status (enforces confirmation criteria before Confirmed continuing) */
  app.put(
    '/api/continuation/:studentId',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator', 'counsellor', 'teacher']),
    (req: AuthedRequest, res: Response) => {
      const actor = req.user!;
      const schoolId = req.activeSchoolId || actor.schoolId;
      if (!schoolId) {
        res.status(400).json({ error: 'Active school context required.' });
        return;
      }

      const db = getDb();
      const student = (db.students || []).find(
        (s) => s.id === req.params.studentId && (actor.role === 'super_admin' || s.schoolId === schoolId),
      );
      if (!student) {
        res.status(404).json({ error: 'Student not found.' });
        return;
      }

      const body = (req.body || {}) as {
        stage?: ContinuationStage;
        renewalFormReceived?: boolean;
        feeClearanceVerified?: boolean;
        parentNotes?: string;
      };

      const stage = body.stage;
      if (!stage || !CONTINUATION_STAGES.includes(stage)) {
        res.status(400).json({ error: 'Valid 10-stage continuation status is required.' });
        return;
      }

      const renewalFormReceived = Boolean(body.renewalFormReceived);
      const feeClearanceVerified = Boolean(body.feeClearanceVerified);

      // Strict governance: Only mark "Confirmed continuing" when configured confirmation criteria are satisfied
      if (stage === 'Confirmed continuing' && (!renewalFormReceived || !feeClearanceVerified)) {
        res.status(400).json({
          error:
            'Confirmation criteria not satisfied: Both Renewal Documentation and Fee / Re-enrolment Formalities must be verified before marking "Confirmed continuing".',
        });
        return;
      }

      if (!db.studentContinuations) db.studentContinuations = [];
      const existingIdx = db.studentContinuations.findIndex(
        (c) => c.schoolId === student.schoolId && c.studentId === student.id,
      );
      const now = new Date().toISOString();
      const nextRecord: StudentContinuationRecord = {
        id: existingIdx >= 0 ? db.studentContinuations[existingIdx].id : `cont-${Date.now().toString(36)}`,
        schoolId: student.schoolId,
        academicSession: '2026-27',
        studentId: student.id,
        studentName: student.name,
        classSection: student.classSection,
        stage,
        renewalFormReceived,
        feeClearanceVerified,
        parentNotes: typeof body.parentNotes === 'string' ? body.parentNotes.trim().slice(0, 260) : undefined,
        confirmedAt: stage === 'Confirmed continuing' ? now : undefined,
        confirmedBy: stage === 'Confirmed continuing' ? actor.name : undefined,
        updatedBy: actor.name,
        updatedAt: now,
      };

      if (existingIdx >= 0) {
        db.studentContinuations[existingIdx] = nextRecord;
      } else {
        db.studentContinuations.unshift(nextRecord);
      }

      appendAuditLog({
        schoolId: student.schoolId,
        actor,
        action: 'STUDENT_CONTINUATION_UPDATED',
        entityType: 'StudentContinuationRecord',
        entityId: nextRecord.id,
        detail: `${student.name} (${student.classSection}) continuation stage → ${stage}.`,
      });
      saveDb();

      res.json({ record: nextRecord });
    },
  );

  // ==================== AUTOMATED RAI PLUS ADMISSION STRATEGIST CONTROL ROOM ====================
  const STANDARD_GRADES: Array<{ c: string; defaultTarget: number; defaultNow: number; defaultSec: number }> = [
    { c: 'Nursery', defaultTarget: 60, defaultNow: 36, defaultSec: 1 },
    { c: 'LKG', defaultTarget: 20, defaultNow: 41, defaultSec: 1 },
    { c: 'UKG', defaultTarget: 15, defaultNow: 34, defaultSec: 1 },
    { c: '1', defaultTarget: 15, defaultNow: 35, defaultSec: 1 },
    { c: '2', defaultTarget: 10, defaultNow: 42, defaultSec: 1 },
    { c: '3', defaultTarget: 8, defaultNow: 55, defaultSec: 2 },
    { c: '4', defaultTarget: 6, defaultNow: 46, defaultSec: 1 },
    { c: '5', defaultTarget: 10, defaultNow: 35, defaultSec: 1 },
    { c: '6', defaultTarget: 30, defaultNow: 37, defaultSec: 1 },
    { c: '7', defaultTarget: 12, defaultNow: 33, defaultSec: 1 },
    { c: '8', defaultTarget: 10, defaultNow: 30, defaultSec: 1 },
    { c: '9', defaultTarget: 22, defaultNow: 40, defaultSec: 1 },
    { c: '10', defaultTarget: 4, defaultNow: 30, defaultSec: 1 },
    { c: '11', defaultTarget: 70, defaultNow: 29, defaultSec: 3 },
    { c: '12', defaultTarget: 8, defaultNow: 15, defaultSec: 2 },
  ];

  function extractGradeKey(classSection: string): string {
    const clean = (classSection || '').trim();
    const upper = clean.toUpperCase();
    if (upper.startsWith('NUR')) return 'Nursery';
    if (upper.startsWith('LKG')) return 'LKG';
    if (upper.startsWith('UKG')) return 'UKG';
    const numMatch = clean.match(/\d+/);
    if (numMatch) return numMatch[0];
    return clean.split('-')[0] || clean;
  }

  function buildAutomatedControlRoomSnapshot(schoolId: string) {
    const db = getDb();
    const school = db.schools.find((s) => s.id === schoolId);
    const students = db.students.filter((s) => s.schoolId === schoolId);
    const leads = db.admissionLeads.filter((l) => l.schoolId === schoolId);
    const complaints = db.parentComplaints.filter(
      (c) => c.schoolId === schoolId && c.status !== 'Resolved',
    );
    const continuations = (db.studentContinuations || []).filter((c) => c.schoolId === schoolId);
    const busRoutes = (db.busRoutes || []).filter((r) => r.schoolId === schoolId);
    const transportAllocs = (db.studentTransportAllocations || []).filter(
      (a) => a.schoolId === schoolId,
    );
    const existingPlan = db.admissionTargetPlans?.[schoolId] || buildDefaultTargetPlan(schoolId);
    const contSummary = computeContinuationSummary(db, schoolId);
    const teacherIntel = computeTeacherIntelligence(db, schoolId);

    const openPipeline = leads.filter((l) => l.stage !== 'Confirmed').length;
    const totalHomeVisits = db.homeVisitRecords.filter((h) => h.schoolId === schoolId).length;
    const schoolAvgFee =
      students.length > 0
        ? Math.round(
            students.reduce((s, st) => s + (Number(st.totalFeeAnnualInr) || 42000), 0) /
              students.length,
          )
        : 42000;

    // Identify per-student retention risk directly from live ERP signals (attendance, fee dues, open complaints, continuation stage)
    const atRiskStudentIds = new Set<string>();
    const withdrawingStudentIds = new Set<string>();
    for (const st of students) {
      const cont = continuations.find((c) => c.studentId === st.id);
      if (cont && (cont.stage === 'Withdrawal requested' || cont.stage === 'Not continuing')) {
        withdrawingStudentIds.add(st.id);
        atRiskStudentIds.add(st.id);
        continue;
      }
      const lowAtt = (st.attendancePct ?? 100) < 75;
      const highDue =
        (st.totalFeeAnnualInr || 0) > 0 && (st.feeBalanceInr || 0) / st.totalFeeAnnualInr >= 0.4;
      const hasOpenComplaint = complaints.some((c) => c.studentId === st.id);
      if (lowAtt || (highDue && hasOpenComplaint) || (lowAtt && highDue)) {
        atRiskStudentIds.add(st.id);
      }
    }

    // Live per-grade counts, sections, retention %, at-risk count, avg annual fee & confirmed admissions
    const classes = STANDARD_GRADES.map((g) => {
      const gradeStudents = students.filter((s) => extractGradeKey(s.classSection) === g.c);
      const distinctSections = new Set(gradeStudents.map((s) => s.classSection));
      const confirmedAdm = leads.filter(
        (l) => l.stage === 'Confirmed' && extractGradeKey(l.applyingClass) === g.c,
      ).length;
      const atRiskCount = gradeStudents.filter((s) => atRiskStudentIds.has(s.id)).length;
      const withdrawingCount = gradeStudents.filter((s) => withdrawingStudentIds.has(s.id)).length;
      const defaultRetPct = g.c === '10' ? 80 : 95;
      const liveRetentionPct =
        gradeStudents.length > 0
          ? Math.max(
              50,
              Math.min(
                100,
                Math.round(
                  ((gradeStudents.length - withdrawingCount - atRiskCount * 0.35) /
                    gradeStudents.length) *
                    100,
                ),
              ),
            )
          : defaultRetPct;
      const avgFeeInr =
        gradeStudents.length > 0
          ? Math.round(
              gradeStudents.reduce(
                (sum, st) => sum + (Number(st.totalFeeAnnualInr) || schoolAvgFee),
                0,
              ) / gradeStudents.length,
            )
          : schoolAvgFee;

      return {
        c: g.c,
        now: gradeStudents.length > 0 ? gradeStudents.length : g.defaultNow,
        target: g.defaultTarget,
        adm: confirmedAdm,
        sec: distinctSections.size > 0 ? distinctSections.size : g.defaultSec,
        atRisk: atRiskCount,
        retentionPct: liveRetentionPct,
        avgFeeInr,
      };
    });

    const overallLiveRetentionPct =
      students.length > 0
        ? Math.max(
            50,
            Math.min(
              100,
              Math.round(
                ((students.length - withdrawingStudentIds.size - atRiskStudentIds.size * 0.35) /
                  students.length) *
                  100,
              ),
            ),
          )
        : 95;

    // Live routes from Transport module (or VIS defaults)
    const routes =
      busRoutes.length > 0
        ? busRoutes.map((r, idx) => {
            const riders = transportAllocs.filter((a) => a.routeId === r.id).length;
            const villages =
              r.stops && r.stops.length > 0
                ? r.stops
                    .slice(0, 4)
                    .map((st) => st.name)
                    .join(', ')
                : r.routeName;
            return {
              name: r.routeCode || r.routeName || `Route ${idx + 1}`,
              villages,
              riders,
              buses: 1,
              seats: r.capacity || 45,
              share: Math.max(5, Math.round(100 / busRoutes.length)),
            };
          })
        : [
            { name: 'Route 1', villages: 'Kapriwas, Masani', riders: 90, buses: 2, seats: 45, share: 30 },
            { name: 'Route 2', villages: 'Dharuhera, Kharkhara', riders: 80, buses: 2, seats: 45, share: 25 },
            { name: 'Route 3', villages: 'Nikhri, Jaunawas', riders: 70, buses: 2, seats: 40, share: 25 },
            { name: 'Route 4', villages: 'Rewari road villages', riders: 40, buses: 1, seats: 45, share: 20 },
          ];

    // Live bad-debt estimate from overdue fee balance (realistic baseline 2–8%, default 3.5%)
    const totalAnnualFeePool = students.reduce((s, st) => s + (Number(st.totalFeeAnnualInr) || 0), 0);
    const totalOverduePool = students.reduce((s, st) => s + (Number(st.feeBalanceInr) || 0), 0);
    const estimatedBadDebtPct =
      totalAnnualFeePool > 0
        ? Number(Math.max(1.5, Math.min(8, (totalOverduePool / totalAnnualFeePool) * 18)).toFixed(1))
        : 3.5;

    // Live pool of school teachers / coordinators / counsellors who can be added to the Admission Team
    const staffByKey = new Map<
      string,
      { id: string; name: string; designation: string; department: string; classTeacherOf?: string }
    >();
    for (const u of db.users) {
      if (
        u.schoolId === schoolId &&
        ['teacher', 'coordinator', 'counsellor'].includes(u.role)
      ) {
        staffByKey.set(u.id, {
          id: u.id,
          name: u.name,
          designation: u.designation || (u.role === 'counsellor' ? 'Counsellor' : 'Teacher'),
          department: u.subjectSpecialty || 'Academics',
          classTeacherOf: u.classTeacherOf,
        });
      }
    }
    for (const sp of db.staffProfiles || []) {
      if (sp.schoolId === schoolId && !staffByKey.has(sp.id)) {
        const dupByName = Array.from(staffByKey.values()).some(
          (x) => x.name.toLowerCase() === sp.name.toLowerCase(),
        );
        if (!dupByName) {
          staffByKey.set(sp.id, {
            id: sp.id,
            name: sp.name,
            designation: sp.designation || 'Teacher',
            department: sp.department || 'Academics',
          });
        }
      }
    }
    const availableTeachers = Array.from(staffByKey.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );

    const defaultTeamRoles = [
      'Route & Field Outreach Lead',
      'Parent Referral Coordinator',
      'Scholarship & Feeder School Lead',
      'Campus Counsellor & Demo Lead',
    ];
    const defaultAdmissionTeam = availableTeachers.slice(0, 4).map((t, idx) => ({
      teacherId: t.id,
      teacherName: t.name,
      designation: t.designation,
      role: defaultTeamRoles[idx % defaultTeamRoles.length],
      assignedFocus: routes[idx % routes.length]?.name || t.classTeacherOf || 'All Classes',
      admissionTarget: Math.max(10, Math.round(300 / Math.max(1, Math.min(4, availableTeachers.length)))),
      weeklyHvQuota: 15,
      weeklyCallsQuota: 35,
    }));

    return {
      school: school?.name || 'Virat International School',
      session: '2027–28',
      planDate: '',
      seasonEnd: '2027-07-31',
      earlyBird: '2027-02-28',
      costPerEnquiryInr: existingPlan.costPerEnquiryInr || 420,
      avgAnnualFeeInr: schoolAvgFee,
      annualFeeIncrementPct: 8,
      badDebtPct: estimatedBadDebtPct,
      targetsConfirmed: false,
      targetsConfirmedAt: undefined as string | undefined,
      targetsConfirmedBy: undefined as string | undefined,
      admissionTeam: defaultAdmissionTeam,
      availableTeachers,
      rates: {
        inqVisit: 50,
        visitReg: 60,
        regAdm: 67,
        fieldShare: 40,
        hvInq: 12,
        moveUp: overallLiveRetentionPct,
        c10to11: 80,
        transport: 70,
      },
      cap: existingPlan.maxStudentsPerSection || 45,
      seniorMin: 3,
      openPipeline,
      teams: Math.max(1, defaultAdmissionTeam.length || 4),
      contacts: 15,
      fieldDays: 5,
      openHouse: 25,
      weights: { '1': 20, '2': 30, '3': 80, '4': 100, '5': 45, '6': 10, '7': 5, '12': 10 },
      classes,
      routes,
      liveStats: {
        totalEnrolledStudents: students.length,
        totalOpenLeads: openPipeline,
        totalConfirmedLeads: leads.filter((l) => l.stage === 'Confirmed').length,
        totalHomeVisitsLogged: totalHomeVisits,
        totalActiveBusRoutes: busRoutes.length,
        totalAtRiskStudents: atRiskStudentIds.size,
        expectedWithdrawals: withdrawingStudentIds.size,
        liveRetentionPct: overallLiveRetentionPct,
        confirmedContinuing: contSummary.confirmedContinuing,
        pendingConfirmations: contSummary.pendingConfirmations,
        totalFreeTeachingPeriods: teacherIntel.totalFreeTeachingPeriods,
        sectionsAbsorbedByExistingTeachers: Math.floor(
          (teacherIntel.totalFreeTeachingPeriods || 0) / 30,
        ),
        estimatedBadDebtPct,
        syncedAt: new Date().toISOString(),
      },
    };
  }

  app.get(
    '/api/admission-strategist/control-room',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator', 'counsellor']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const schoolId = req.activeSchoolId!;
      const liveSnapshot = buildAutomatedControlRoomSnapshot(schoolId);
      const saved = db.admissionControlRoomConfigs?.[schoolId] || null;
      // Merge saved user targets/settings while keeping fresh liveStats & per-class risk metrics
      const mergedClasses = Array.isArray((saved as { classes?: unknown[] } | null)?.classes)
        ? ((saved as { classes: Array<Record<string, unknown>> }).classes).map((sc) => {
            const liveCls = liveSnapshot.classes.find((lc) => lc.c === sc.c);
            return {
              ...liveCls,
              ...sc,
              atRisk: liveCls?.atRisk ?? Number(sc.atRisk || 0),
              avgFeeInr: Number(sc.avgFeeInr || liveCls?.avgFeeInr || liveSnapshot.avgAnnualFeeInr),
              retentionPct: Number(sc.retentionPct ?? liveCls?.retentionPct ?? 95),
            };
          })
        : liveSnapshot.classes;

      res.json({
        config: saved
          ? {
              ...liveSnapshot,
              ...saved,
              classes: mergedClasses,
              availableTeachers: liveSnapshot.availableTeachers,
              liveStats: liveSnapshot.liveStats,
            }
          : liveSnapshot,
        liveSnapshot,
        hasSavedOverrides: Boolean(saved),
      });
    },
  );

  app.post(
    '/api/admission-strategist/control-room',
    requireAuth,
    requireRoles(['super_admin', 'school_admin', 'principal', 'coordinator', 'counsellor']),
    (req: AuthedRequest, res: Response) => {
      const db = getDb();
      const schoolId = req.activeSchoolId!;
      const body = req.body as Record<string, unknown>;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ error: 'Valid control room configuration payload is required.' });
        return;
      }
      if (!db.admissionControlRoomConfigs) db.admissionControlRoomConfigs = {};
      db.admissionControlRoomConfigs[schoolId] = {
        ...body,
        updatedBy: req.user!.name,
        updatedAt: new Date().toISOString(),
      };

      // Automatically sync unified Control Room targets into canonical db.admissionTargetPlans so all ERP modules stay aligned
      if (!db.admissionTargetPlans) db.admissionTargetPlans = {};
      const existingPlan = db.admissionTargetPlans[schoolId] || buildDefaultTargetPlan(schoolId);
      const bodyClasses = Array.isArray(body.classes)
        ? (body.classes as Array<{ c: string; target?: number }>)
        : [];
      const annualTarget = bodyClasses.reduce((s, c) => s + (Number(c.target) || 0), 0);
      const classTargets: Record<string, number> = {};
      for (const c of bodyClasses) {
        if (c.c) classTargets[c.c] = Number(c.target) || 0;
      }
      const bodyRates = (body.rates || {}) as Record<string, number>;
      const updatedPlan: AdmissionTargetPlan = {
        ...existingPlan,
        schoolId,
        academicSession: String(body.session || existingPlan.academicSession || '2027–28'),
        annualTarget: annualTarget > 0 ? annualTarget : existingPlan.annualTarget,
        classTargets: Object.keys(classTargets).length > 0 ? classTargets : existingPlan.classTargets,
        maxStudentsPerSection: Math.max(
          15,
          Math.min(70, Number(body.cap) || existingPlan.maxStudentsPerSection || 45),
        ),
        costPerEnquiryInr: Math.max(
          50,
          Number(body.costPerEnquiryInr) || existingPlan.costPerEnquiryInr || 420,
        ),
        leadToVisitRate: Number(bodyRates.inqVisit)
          ? Number(bodyRates.inqVisit) / 100
          : existingPlan.leadToVisitRate,
        visitToAdmissionRate:
          Number(bodyRates.visitReg) && Number(bodyRates.regAdm)
            ? (Number(bodyRates.visitReg) / 100) * (Number(bodyRates.regAdm) / 100)
            : existingPlan.visitToAdmissionRate,
        updatedBy: req.user!.name,
        updatedAt: new Date().toISOString(),
      };
      db.admissionTargetPlans[schoolId] = updatedPlan;

      appendAuditLog({
        schoolId,
        actor: req.user!,
        action: 'SAVED_ADMISSION_STRATEGIST_CONTROL_ROOM',
        entityType: 'AdmissionControlRoomConfig',
        entityId: schoolId,
        detail: `Updated unified Admission Strategist & Target Plan (Target: ${updatedPlan.annualTarget}, Cap: ${updatedPlan.maxStudentsPerSection}, Session ${updatedPlan.academicSession}).`,
      });
      saveDb();
      res.json({
        ok: true,
        config: db.admissionControlRoomConfigs[schoolId],
        targetPlan: updatedPlan,
      });
    },
  );
}
