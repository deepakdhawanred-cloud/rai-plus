// ============================================================================
// Rai Plus — Dynamic Career Intelligence & Exploration Database Schema
// Strictly separated from biometric images and dermatoglyphic measurements.
// ============================================================================

export interface CareerResearchSource {
  name: string;
  country: string;
  url: string;
  publicationDate: string;
  coverage: string;
  limitations: string;
}

export interface CareerIndiaMarket {
  demandLevel: 'High' | 'Growing' | 'Moderate' | 'Niche / Competitive';
  industryGrowthSummary: string;
  hiringTrends: string;
  govtOpportunities: string;
  privateOpportunities: string;
  entrySalaryInrRange: string;
  midCareerSalaryInrRange: string;
  experiencedSalaryInrRange: string;
  cityStateVariations: string;
  educationRequirements: string;
  entranceExams: Array<{
    name: string;
    authority: string;
    applicantsVsSeatsNote: string;
  }>;
  trainingCostEstimateInr: string;
  emergingOpportunities: string[];
  futureSkills: string[];
}

export interface CareerInternationalCountryData {
  country: 'USA' | 'UK' | 'Canada' | 'Australia' | 'Germany' | 'Singapore' | 'UAE' | string;
  demandLevel: 'High' | 'Growing' | 'Moderate' | 'Selective';
  salaryRangeLocal: string;
  qualificationEquivalence: string;
  licensingOrCertifications: string;
  visaConsiderations: string;
  languageRequirements: string;
  educationAndLivingNote: string;
  opportunityType: 'Local / Remote Possible' | 'Requires Migration / Foreign Licensing';
  longTermOutlook: string;
}

export interface CareerCompetitionAnalysis {
  educationCompetition: {
    level: 'Very High' | 'High' | 'Moderate' | 'Accessible';
    entranceExamsSummary: string;
    selectionRateNote: string;
    minimumQualification: string;
    barriersToEntry: string;
  };
  employmentCompetition: {
    level: 'Very High' | 'High' | 'Moderate' | 'Talent Shortage';
    supplyVsDemandSummary: string;
    hiringTrend: string;
    experienceRequired: string;
    skillShortages: string[];
    geographicConcentration: string;
    automationExposure: 'Low' | 'Moderate' | 'High';
  };
  evidenceLimitations: string;
}

export interface CareerFinancialIntelligence {
  courseDurationYears: number;
  estimatedTuitionInr: number;
  examAndCoachingInr: number;
  trainingAndCertInr: number;
  totalEducationExpenditureInr: number;
  startingGrossAnnualInr: number;
  experiencedGrossAnnualInr: number;
  estimatedTakeHomeRatioPct: number; // distinguishes gross from approximate take-home
  approximateRecoveryYears: number;
  earningProgressionSummary: string;
  assumptionsNote: string;
}

export interface CareerFutureIntelligence {
  emergingTechnologies: string[];
  aiAutomationImpact: string;
  newSpecializations: string[];
  risingSkills: string[];
  industryTrajectory: 'Expanding' | 'Transforming' | 'Stable' | 'Consolidating';
  alternativePathways: string[];
  recommendedCertifications: string[];
  uncertaintyNote: string;
}

export interface CareerResearchRecord {
  id: string;
  canonicalName: string;
  category: string;
  relatedOccupations: string[];
  specializations: string[];
  overview: string;
  indiaMarket: CareerIndiaMarket;
  internationalMarkets: CareerInternationalCountryData[];
  competition: CareerCompetitionAnalysis;
  financials: CareerFinancialIntelligence;
  futureOutlook: CareerFutureIntelligence;
  sources: CareerResearchSource[];
  researchedAt: string;
  researchMode: 'ai_assisted' | 'structured_reference';
  confidenceAndLimitations: string;
}

export interface StudentCareerRecommendation {
  careerName: string;
  category: string;
  whyWorthExploring: string;
  relevantStudentEvidence: string[];
  skillsRequired: string[];
  educationalPathway: string;
  strengthsAndDevAreas: string;
  alternativePathways: string[];
  recommendedNextAction: string;
  comparisonSnapshot: {
    indiaDemand: string;
    internationalDemand: string;
    educationDuration: string;
    estimatedCostInr: string;
    entrySalaryInr: string;
    experiencedSalaryInr: string;
    competition: string;
    futureOutlook: string;
    requiredSkills: string;
  };
}

export interface StudentCareerExploration {
  id: string;
  studentKey: string;
  careerId: string;
  careerName: string;
  marketFocus: 'India' | 'International' | 'Both';
  savedAt: string;
  savedBy: string;
  counsellorNotes?: string;
  customFinancialOverrides?: Partial<CareerFinancialIntelligence>;
}

export interface PersonalizedCareerActionPlan {
  studentKey: string;
  studentName: string;
  targetCareers: string[];
  recommendedSubjects: string[];
  academicRequirements: string;
  skillsToDevelop: string[];
  suggestedProjects: string[];
  relevantCompetitions: string[];
  coursesAndCertifications: string[];
  entranceExaminations: string[];
  practicalExposure: string;
  explorationActivities: string[];
  sixMonthMilestones: string[];
  twelveMonthMilestones: string[];
  counsellorObservations: string;
  updatedBy: string;
  updatedAt: string;
}

export interface CareerIntelligenceSchoolStore {
  researchCache: Record<string, CareerResearchRecord>;
  explorationsByStudent: Record<string, StudentCareerExploration[]>;
  actionPlansByStudent: Record<string, PersonalizedCareerActionPlan>;
}
