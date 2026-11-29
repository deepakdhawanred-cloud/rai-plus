import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  HeartHandshake,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import type { UserAccount } from '../../types';
import type {
  N3cAssessmentMode,
  N3cDimensionKey,
  N3cIndividualAssessment,
  N3cNeedsProfile,
  N3cRelationshipReport,
  N3cRelationshipServiceType,
} from '../../types/counsellingAndHub';
import {
  N3C_COUNSELLING_SERVICES,
  N3C_ETHICAL_DISCLAIMER,
  N3C_FOUR_DIMENSIONS,
  N3C_FRAMEWORK_ATTRIBUTION,
  N3C_ILLUSTRATIVE_SCENARIO,
  N3C_WHO_SHOULD_USE,
  buildN3cDownloadableReportHtml,
  makeDefaultNeedsProfile,
} from '../../utils/personalCounsellingEngine';
import { apiRequest } from '../../utils/api';

interface N3cPublicExperienceProps {
  currentUser?: UserAccount | null;
  token?: string | null;
  onBookService: (serviceType: N3cRelationshipServiceType) => void;
}

interface PersonFormState {
  personName: string;
  needs: N3cNeedsProfile;
  circumstances: {
    familyInterference: number;
    financialStress: number;
    workPressure: number;
    socialExpectations: number;
    distanceOrTimeGap: number;
    healthOrCaregivingLoad: number;
    lifeTransitions: number;
    externalStressors: number;
    livingArrangementType: 'Nuclear' | 'Joint Family' | 'Long Distance' | 'Living Independently' | 'Other';
    lifeStageNotes: string;
  };
  characteristics: {
    temperament: string;
    personality: 'Introverted' | 'Extroverted' | 'Ambivert' | 'Structured / Analytical' | 'Spontaneous / Intuitive';
    coreValuesText: string;
    communicationStyle: 'Direct' | 'Passive' | 'Assertive' | 'Reflective' | 'Expressive' | 'Avoidant under Stress';
    emotionalExpression: 'Open & Expressive' | 'Measured & Reflective' | 'Reserved / Internalising' | 'Reactive under Pressure';
    conflictBehaviour: 'Calm Compromise' | 'Direct Confrontation' | 'Withdrawal / Silence' | 'Appeasing / Avoiding';
    habitsSummary: string;
    attachmentPattern: 'Secure' | 'Anxious / Reassurance-Seeking' | 'Independent / Space-Seeking' | 'Mixed';
    expectations: string;
  };
  capacity: {
    emotionalMaturity: number;
    empathy: number;
    activeListening: number;
    adaptability: number;
    conflictResolution: number;
    timeAvailability: number;
    financialCapacity: number;
    patience: number;
    responsibility: number;
    willingnessToChange: number;
  };
  partnerComparisonConsent: boolean;
  feelsSafe: boolean;
  coercionConcern: boolean;
}

function makeInitialPerson(defaultName: string): PersonFormState {
  return {
    personName: defaultName,
    needs: makeDefaultNeedsProfile(),
    circumstances: {
      familyInterference: 3,
      financialStress: 3,
      workPressure: 4,
      socialExpectations: 3,
      distanceOrTimeGap: 3,
      healthOrCaregivingLoad: 2,
      lifeTransitions: 2,
      externalStressors: 2,
      livingArrangementType: 'Nuclear',
      lifeStageNotes: '',
    },
    characteristics: {
      temperament: 'Calm and reflective',
      personality: 'Ambivert',
      coreValuesText: 'Honesty, Trust, Family, Respect',
      communicationStyle: 'Reflective',
      emotionalExpression: 'Measured & Reflective',
      conflictBehaviour: 'Calm Compromise',
      habitsSummary: 'Busy weekday routine, quiet weekends',
      attachmentPattern: 'Secure',
      expectations: 'Mutual respect, open listening, and shared effort',
    },
    capacity: {
      emotionalMaturity: 4,
      empathy: 4,
      activeListening: 3,
      adaptability: 4,
      conflictResolution: 3,
      timeAvailability: 3,
      financialCapacity: 4,
      patience: 3,
      responsibility: 4,
      willingnessToChange: 4,
    },
    partnerComparisonConsent: true,
    feelsSafe: true,
    coercionConcern: false,
  };
}

function toPayload(
  p: PersonFormState,
  mode: N3cAssessmentMode,
  context: N3cIndividualAssessment['relationshipContext'],
  joinCode?: string,
) {
  return {
    personName: p.personName.trim() || 'Individual',
    assessmentMode: mode,
    relationshipContext: context,
    joinPairInviteCode: joinCode?.trim() || undefined,
    partnerComparisonConsent: p.partnerComparisonConsent,
    needs: p.needs,
    circumstances: p.circumstances,
    characteristics: {
      temperament: p.characteristics.temperament,
      personality: p.characteristics.personality,
      coreValues: p.characteristics.coreValuesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      communicationStyle: p.characteristics.communicationStyle,
      emotionalExpression: p.characteristics.emotionalExpression,
      conflictBehaviour: p.characteristics.conflictBehaviour,
      habitsSummary: p.characteristics.habitsSummary,
      attachmentPattern: p.characteristics.attachmentPattern,
      expectations: p.characteristics.expectations,
    },
    capacity: p.capacity,
    safeguarding: {
      feelsSafeInRelationship: p.feelsSafe,
      coercionOrAbuseConcern: p.coercionConcern,
    },
  };
}

export const N3cPublicExperience: React.FC<N3cPublicExperienceProps> = ({
  currentUser,
  token,
  onBookService,
}) => {
  const [selectedDimCard, setSelectedDimCard] = useState<N3cDimensionKey>('needs');
  const [mode, setMode] = useState<N3cAssessmentMode>('individual');
  const [context, setContext] =
    useState<N3cIndividualAssessment['relationshipContext']>('Couple / Partner');
  const [joinPairCode, setJoinPairCode] = useState('');
  const [editingPartner, setEditingPartner] = useState<'A' | 'B'>('A');
  const [activeDimTab, setActiveDimTab] = useState<N3cDimensionKey>('needs');

  const [personA, setPersonA] = useState<PersonFormState>(() =>
    makeInitialPerson(currentUser?.name || 'Partner A'),
  );
  const [personB, setPersonB] = useState<PersonFormState>(() => makeInitialPerson('Partner B'));

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [result, setResult] = useState<{
    assessment: N3cIndividualAssessment;
    report: N3cRelationshipReport;
  } | null>(null);

  const activePerson = editingPartner === 'A' ? personA : personB;
  const setActivePerson = editingPartner === 'A' ? setPersonA : setPersonB;

  function loadIllustrativeScenario() {
    setMode('couple');
    setContext('Married Couple');
    const a = N3C_ILLUSTRATIVE_SCENARIO.partnerA;
    const b = N3C_ILLUSTRATIVE_SCENARIO.partnerB;
    setPersonA({
      personName: a.personName,
      needs: { ...a.needs },
      circumstances: { ...a.circumstances },
      characteristics: {
        temperament: a.characteristics.temperament,
        personality: a.characteristics.personality,
        coreValuesText: a.characteristics.coreValues.join(', '),
        communicationStyle: a.characteristics.communicationStyle,
        emotionalExpression: a.characteristics.emotionalExpression,
        conflictBehaviour: a.characteristics.conflictBehaviour,
        habitsSummary: a.characteristics.habitsSummary,
        attachmentPattern: a.characteristics.attachmentPattern,
        expectations: a.characteristics.expectations,
      },
      capacity: { ...a.capacity },
      partnerComparisonConsent: true,
      feelsSafe: true,
      coercionConcern: false,
    });
    setPersonB({
      personName: b.personName,
      needs: { ...b.needs },
      circumstances: { ...b.circumstances },
      characteristics: {
        temperament: b.characteristics.temperament,
        personality: b.characteristics.personality,
        coreValuesText: b.characteristics.coreValues.join(', '),
        communicationStyle: b.characteristics.communicationStyle,
        emotionalExpression: b.characteristics.emotionalExpression,
        conflictBehaviour: b.characteristics.conflictBehaviour,
        habitsSummary: b.characteristics.habitsSummary,
        attachmentPattern: b.characteristics.attachmentPattern,
        expectations: b.characteristics.expectations,
      },
      capacity: { ...b.capacity },
      partnerComparisonConsent: true,
      feelsSafe: true,
      coercionConcern: false,
    });
    setNotice(
      'Loaded illustrative Couple N3C scenario (Partner A emotional communication vs. Partner B personal space under heavy work & family circumstances). Click "Generate 4D N3C Relationship Dynamics Report" below!',
    );
    document.getElementById('n3c-assessment-workspace')?.scrollIntoView({ behavior: 'smooth' });
  }

  async function handleGenerateReport(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const payloadA = toPayload(personA, mode, context, joinPairCode);
      const endpoint =
        currentUser && token && mode === 'individual'
          ? '/api/hub/n3c/assessments'
          : '/api/public/counselling-hub/n3c-preview';
      const body =
        mode === 'couple'
          ? { ...payloadA, partner: toPayload(personB, 'couple', context) }
          : payloadA;
      const res = await apiRequest<{
        assessment: N3cIndividualAssessment;
        report: N3cRelationshipReport;
      }>(
        endpoint,
        { method: 'POST', body: JSON.stringify(body) },
        endpoint.startsWith('/api/hub/') ? token || undefined : undefined,
      );
      setResult(res);
      setNotice(
        res.report.isPairedReport
          ? '4-Dimensional N3C Relationship Dynamics Report generated with mutual consent across Needs, Circumstances, Characteristics & Capacity.'
          : '4-Dimensional Individual N3C Profile & Dynamics Report generated cleanly.',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate N3C report.');
    } finally {
      setBusy(false);
    }
  }

  async function handleWithdrawConsent() {
    if (!result || !token) return;
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{
        assessment: N3cIndividualAssessment;
        report: N3cRelationshipReport;
      }>(
        `/api/hub/n3c/${result.assessment.id}/consent`,
        { method: 'POST', body: JSON.stringify({ partnerComparisonConsent: false }) },
        token,
      );
      setResult(res);
      setNotice('Partner sharing consent withdrawn immediately — your N3C profile is strictly private again.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update consent.');
    } finally {
      setBusy(false);
    }
  }

  function handleDownloadReport() {
    if (!result) return;
    const html = buildN3cDownloadableReportHtml(result.report);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.report.reportId}-relationship-dynamics-report.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  const activeDimensionMeta =
    N3C_FOUR_DIMENSIONS.find((d) => d.key === selectedDimCard) || N3C_FOUR_DIMENSIONS[0];

  return (
    <div className="space-y-8">
      {/* SECTION 1 — HERO */}
      <section className="rounded-3xl bg-gradient-to-br from-[#142B46] via-[#1C3B61] to-[#0E2036] p-7 sm:p-9 text-white shadow-lg space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D6B66D]/20 border border-[#D6B66D]/40 px-3 py-1 text-[11px] font-extrabold text-[#F5D88A]">
            <Sparkles className="h-3.5 w-3.5" /> Signature Relationship Service · The Counsellor
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-slate-200">
            4-Dimensional SSLD-Aligned N3C Framework
          </span>
        </div>
        <div className="max-w-3xl space-y-2.5">
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Understand Your Relationship Beyond Arguments and Expectations.
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            <strong>Understand Your Relationship. Understand Each Other.</strong> A deeper, non-judgemental approach to understanding individuals and couples through <strong>Needs, Circumstances, Characteristics, and Capacity</strong> — associated with Professor Ka-Tat Tsang’s Strategies and Skills Learning and Development (SSLD) framework.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              setMode('individual');
              setEditingPartner('A');
              document.getElementById('n3c-assessment-workspace')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#D6B66D] px-4 py-2.5 text-xs font-extrabold text-[#142B46] hover:bg-[#E7CA82]"
          >
            Start Individual Assessment <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('couple');
              setEditingPartner('A');
              document.getElementById('n3c-assessment-workspace')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 border border-white/25 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/25"
          >
            <Users className="h-3.5 w-3.5" /> Couple Assessment (Mutual Consent)
          </button>
          <button
            type="button"
            onClick={loadIllustrativeScenario}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 border border-emerald-300/40 px-4 py-2.5 text-xs font-bold text-emerald-100 hover:bg-emerald-500/30"
          >
            Try Illustrative Couple Case
          </button>
          <button
            type="button"
            onClick={() => onBookService('Couple Counselling')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 px-4 py-2.5 text-xs font-bold text-slate-100 hover:bg-white/10"
          >
            <Calendar className="h-3.5 w-3.5" /> Book Professional Counselling
          </button>
        </div>
      </section>

      {/* SECTION 2 — THE FOUR INTERCONNECTED DIMENSIONS OF N3C */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-800">
              Section 2 · The 4-Dimensional N3C Relationship Framework
            </p>
            <h3 className="font-display text-xl font-extrabold text-[#142B46]">
              Four Interconnected Dimensions — Understood Together, Never as a Simple Score
            </h3>
          </div>
          <p className="text-xs text-slate-500">Click any dimension to explore its 8 structured assessment areas</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {N3C_FOUR_DIMENSIONS.map((dim) => {
            const active = selectedDimCard === dim.key;
            return (
              <button
                key={dim.key}
                type="button"
                onClick={() => setSelectedDimCard(dim.key)}
                className={`rounded-2xl border p-5 text-left transition-all space-y-2 ${
                  active
                    ? 'border-2 border-[#142B46] bg-[#142B46] text-white shadow-md'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-indigo-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-xl font-display text-lg font-extrabold ${
                      active ? 'bg-[#D6B66D] text-[#142B46]' : 'bg-slate-100 text-[#142B46]'
                    }`}
                  >
                    {dim.letter}
                  </span>
                  <span className={`text-[10px] font-bold uppercase ${active ? 'text-[#F5D88A]' : 'text-slate-400'}`}>
                    8 Assessment Areas
                  </span>
                </div>
                <h4 className="font-display text-base font-extrabold">{dim.title}</h4>
                <p className={`text-xs leading-relaxed ${active ? 'text-slate-200' : 'text-slate-600'}`}>
                  {dim.coreQuestion}
                </p>
              </button>
            );
          })}
        </div>

        {/* Expanded 8 Assessment Areas for Selected Dimension */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h4 className="font-display text-base font-extrabold text-[#142B46]">
                {activeDimensionMeta.letter} – {activeDimensionMeta.title}: 8 Core Assessment Areas
              </h4>
              <p className="text-xs text-slate-600">{activeDimensionMeta.summary}</p>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-900">
              No simplistic compatibility %
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {activeDimensionMeta.areas.map((area) => (
              <div key={area.key} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs space-y-1">
                <p className="font-extrabold text-[#142B46]">{area.label}</p>
                <p className="text-slate-600 leading-snug">{area.understand}</p>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-950 flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 text-amber-800 shrink-0 mt-0.5" />
            <p>
              <strong>Crucial SSLD Distinction:</strong> Someone may genuinely need emotional support yet currently lack the capacity (time, energy, or emotional bandwidth) to provide the same level of support to their partner. This is <strong>not automatically a lack of love or commitment</strong> — circumstances and available resources must be understood alongside needs.
            </p>
          </div>
        </div>
      </section>

      {/* SECTIONS 3 & 4 — WHO SHOULD USE IT & HOW IT WORKS */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-800">Section 3 · Who Should Use It</p>
          <h3 className="font-display text-lg font-extrabold text-[#142B46]">Designed for Real Relationship Complexity</h3>
          <ul className="space-y-2 text-xs text-slate-700">
            {N3C_WHO_SHOULD_USE.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-800">Section 4 · How the N3C Process Works</p>
          <h3 className="font-display text-lg font-extrabold text-[#142B46]">Assessment → 4D Profiles → Consented Comparison → Counselling → Follow-Up</h3>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs">
            {[
              { step: '1', title: 'Individual Profile', desc: 'Person A completes all 4 N3C dimensions privately.' },
              { step: '2', title: 'Partner Consent', desc: 'Person B joins independently only if both consent.' },
              { step: '3', title: '4D Dynamics Map', desc: 'Compare Needs, Circumstances, Characteristics & Capacity.' },
              { step: '4', title: 'Counsellor Review', desc: 'Human counsellor adds clinical insight & plan.' },
              { step: '5', title: 'Follow-Up', desc: 'Track agreed actions & reassess as life evolves.' },
            ].map((s) => (
              <div key={s.step} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#142B46] text-[11px] font-extrabold text-white">
                  {s.step}
                </span>
                <p className="font-extrabold text-[#142B46]">{s.title}</p>
                <p className="text-[11px] text-slate-600 leading-snug">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5 — INTERACTIVE 4D N3C ASSESSMENT + SIGNATURE RELATIONSHIP DYNAMICS REPORT */}
      <section id="n3c-assessment-workspace" className="space-y-5">
        {notice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900">
            {notice}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-900">
            {error}
          </div>
        )}

        <form onSubmit={handleGenerateReport} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-800">
                Section 5 · Interactive 4-Dimensional N3C Assessment (32 Areas)
              </p>
              <h3 className="font-display text-xl font-extrabold text-[#142B46]">
                Needs · Circumstances · Characteristics · Capacity
              </h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setMode('individual');
                  setEditingPartner('A');
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  mode === 'individual' ? 'bg-[#142B46] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                A. Individual Assessment
              </button>
              <button
                type="button"
                onClick={() => setMode('couple')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  mode === 'couple' ? 'bg-[#142B46] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                B. Couple Comparison (Mutual Consent)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-bold text-slate-700">Relationship Context</span>
              <select
                value={context}
                onChange={(e) => setContext(e.target.value as N3cIndividualAssessment['relationshipContext'])}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value="Couple / Partner">Couple / Partner</option>
                <option value="Pre-Marital / Planning Marriage">Pre-Marital / Planning Marriage</option>
                <option value="Married Couple">Married Couple</option>
                <option value="Parent & Child">Parent &amp; Child</option>
                <option value="Family Members">Family Members</option>
                <option value="Individual Self-Understanding">Individual Self-Understanding</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-700">
                {mode === 'couple' ? `Currently Editing: Partner ${editingPartner} Name` : 'Your Name'}
              </span>
              <input
                type="text"
                required
                value={activePerson.personName}
                onChange={(e) => setActivePerson((prev) => ({ ...prev, personName: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
            {mode === 'individual' ? (
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Optional Partner Invite Code</span>
                <input
                  type="text"
                  value={joinPairCode}
                  onChange={(e) => setJoinPairCode(e.target.value.toUpperCase())}
                  placeholder="e.g., N3C-AB12 (if invited)"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono uppercase"
                />
              </label>
            ) : (
              <div className="space-y-1">
                <span className="font-bold text-slate-700 block">Switch Partner Profile</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingPartner('A')}
                    className={`flex-1 rounded-lg py-2 font-bold ${
                      editingPartner === 'A' ? 'bg-indigo-900 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    Partner A ({personA.personName || 'A'})
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingPartner('B')}
                    className={`flex-1 rounded-lg py-2 font-bold ${
                      editingPartner === 'B' ? 'bg-indigo-900 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    Partner B ({personB.personName || 'B'})
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 4-Dimension Step Tabs */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: 'needs', label: '1. N — Needs (8 Areas)' },
                { key: 'circumstances', label: '2. C — Circumstances (8 Areas)' },
                { key: 'characteristics', label: '3. C — Characteristics (8 Areas)' },
                { key: 'capacity', label: '4. C — Capacity & Safety (8 Areas)' },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveDimTab(t.key)}
                className={`rounded-xl px-3.5 py-2 text-xs font-extrabold ${
                  activeDimTab === t.key
                    ? 'bg-[#142B46] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* DIMENSION 1: NEEDS */}
          {activeDimTab === 'needs' && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                {(
                  [
                    ['emotionalNeeds', 'Emotional Needs (Love, Reassurance)'],
                    ['securityNeeds', 'Security & Trust'],
                    ['communicationNeeds', 'Communication (Listening, Sharing)'],
                    ['personalSpace', 'Personal Space & Independence'],
                    ['practicalNeeds', 'Practical Support & Cooperation'],
                    ['intimacyNeeds', 'Emotional & Physical Intimacy'],
                    ['recognition', 'Recognition & Appreciation'],
                    ['futureExpectations', 'Future Expectations & Shared Goals'],
                  ] as const
                ).map(([k, label]) => (
                  <label key={k} className="rounded-lg bg-white border border-rose-100 p-3 space-y-1">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>{label}</span>
                      <span className="font-mono text-rose-800">{activePerson.needs[k]}/5</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={activePerson.needs[k]}
                      onChange={(e) =>
                        setActivePerson((prev) => ({
                          ...prev,
                          needs: { ...prev.needs, [k]: Number(e.target.value) },
                        }))
                      }
                      className="w-full accent-rose-700"
                    />
                  </label>
                ))}
              </div>
              <label className="block text-xs space-y-1">
                <span className="font-bold text-slate-700">Self-Reflection: What need currently feels most unspoken or unmet? (Optional)</span>
                <input
                  type="text"
                  value={activePerson.needs.topUnmetNeedsText || ''}
                  onChange={(e) =>
                    setActivePerson((prev) => ({
                      ...prev,
                      needs: { ...prev.needs, topUnmetNeedsText: e.target.value },
                    }))
                  }
                  placeholder="e.g., Feeling heard calmly after stressful days, or having 30 minutes of quiet space..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              </label>
            </div>
          )}

          {/* DIMENSION 2: CIRCUMSTANCES */}
          {activeDimTab === 'circumstances' && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                {(
                  [
                    ['familyInterference', 'Family Environment & Expectations'],
                    ['financialStress', 'Financial Conditions / Debt'],
                    ['workPressure', 'Professional Life & Hours'],
                    ['socialExpectations', 'Social & Cultural Pressure'],
                    ['distanceOrTimeGap', 'Living Arrangements / Distance'],
                    ['healthOrCaregivingLoad', 'Health & Caregiving Load'],
                    ['lifeTransitions', 'Life Transitions (Marriage / Kids)'],
                    ['externalStressors', 'Unexpected External Stressors'],
                  ] as const
                ).map(([k, label]) => (
                  <label key={k} className="rounded-lg bg-white border border-amber-100 p-3 space-y-1">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>{label}</span>
                      <span className="font-mono text-amber-800">{activePerson.circumstances[k]}/5</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={activePerson.circumstances[k]}
                      onChange={(e) =>
                        setActivePerson((prev) => ({
                          ...prev,
                          circumstances: { ...prev.circumstances, [k]: Number(e.target.value) },
                        }))
                      }
                      className="w-full accent-amber-700"
                    />
                  </label>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Living Arrangement</span>
                  <select
                    value={activePerson.circumstances.livingArrangementType}
                    onChange={(e) =>
                      setActivePerson((prev) => ({
                        ...prev,
                        circumstances: {
                          ...prev.circumstances,
                          livingArrangementType: e.target.value as PersonFormState['circumstances']['livingArrangementType'],
                        },
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                  >
                    <option value="Nuclear">Nuclear Family</option>
                    <option value="Joint Family">Joint Family</option>
                    <option value="Long Distance">Long Distance</option>
                    <option value="Living Independently">Living Independently</option>
                    <option value="Other">Other</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Key Life Circumstances Note</span>
                  <input
                    type="text"
                    value={activePerson.circumstances.lifeStageNotes}
                    onChange={(e) =>
                      setActivePerson((prev) => ({
                        ...prev,
                        circumstances: { ...prev.circumstances, lifeStageNotes: e.target.value },
                      }))
                    }
                    placeholder="e.g., New job transition, caregiving responsibilities, relocation..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                  />
                </label>
              </div>
            </div>
          )}

          {/* DIMENSION 3: CHARACTERISTICS */}
          {activeDimTab === 'characteristics' && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Temperament</span>
                <input
                  type="text"
                  value={activePerson.characteristics.temperament}
                  onChange={(e) =>
                    setActivePerson((prev) => ({
                      ...prev,
                      characteristics: { ...prev.characteristics, temperament: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Personality</span>
                <select
                  value={activePerson.characteristics.personality}
                  onChange={(e) =>
                    setActivePerson((prev) => ({
                      ...prev,
                      characteristics: {
                        ...prev.characteristics,
                        personality: e.target.value as PersonFormState['characteristics']['personality'],
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="Introverted">Introverted</option>
                  <option value="Extroverted">Extroverted</option>
                  <option value="Ambivert">Ambivert</option>
                  <option value="Structured / Analytical">Structured / Analytical</option>
                  <option value="Spontaneous / Intuitive">Spontaneous / Intuitive</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Communication Style</span>
                <select
                  value={activePerson.characteristics.communicationStyle}
                  onChange={(e) =>
                    setActivePerson((prev) => ({
                      ...prev,
                      characteristics: {
                        ...prev.characteristics,
                        communicationStyle: e.target.value as PersonFormState['characteristics']['communicationStyle'],
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="Direct">Direct</option>
                  <option value="Assertive">Assertive</option>
                  <option value="Reflective">Reflective</option>
                  <option value="Expressive">Expressive</option>
                  <option value="Passive">Passive</option>
                  <option value="Avoidant under Stress">Avoidant under Stress</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Emotional Expression</span>
                <select
                  value={activePerson.characteristics.emotionalExpression}
                  onChange={(e) =>
                    setActivePerson((prev) => ({
                      ...prev,
                      characteristics: {
                        ...prev.characteristics,
                        emotionalExpression: e.target.value as PersonFormState['characteristics']['emotionalExpression'],
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="Open & Expressive">Open &amp; Expressive</option>
                  <option value="Measured & Reflective">Measured &amp; Reflective</option>
                  <option value="Reserved / Internalising">Reserved / Internalising</option>
                  <option value="Reactive under Pressure">Reactive under Pressure</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Conflict Behaviour</span>
                <select
                  value={activePerson.characteristics.conflictBehaviour}
                  onChange={(e) =>
                    setActivePerson((prev) => ({
                      ...prev,
                      characteristics: {
                        ...prev.characteristics,
                        conflictBehaviour: e.target.value as PersonFormState['characteristics']['conflictBehaviour'],
                      },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="Calm Compromise">Calm Compromise</option>
                  <option value="Direct Confrontation">Direct Confrontation</option>
                  <option value="Withdrawal / Silence">Withdrawal / Silence</option>
                  <option value="Appeasing / Avoiding">Appeasing / Avoiding</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Personal Values (comma-separated)</span>
                <input
                  type="text"
                  value={activePerson.characteristics.coreValuesText}
                  onChange={(e) =>
                    setActivePerson((prev) => ({
                      ...prev,
                      characteristics: { ...prev.characteristics, coreValuesText: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Daily Habits &amp; Lifestyle</span>
                <input
                  type="text"
                  value={activePerson.characteristics.habitsSummary}
                  onChange={(e) =>
                    setActivePerson((prev) => ({
                      ...prev,
                      characteristics: { ...prev.characteristics, habitsSummary: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Role Expectations &amp; Attitudes</span>
                <input
                  type="text"
                  value={activePerson.characteristics.expectations}
                  onChange={(e) =>
                    setActivePerson((prev) => ({
                      ...prev,
                      characteristics: { ...prev.characteristics, expectations: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                />
              </label>
            </div>
          )}

          {/* DIMENSION 4: CAPACITY & SAFEGUARDING */}
          {activeDimTab === 'capacity' && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                {(
                  [
                    ['emotionalMaturity', 'Emotional Capacity (Regulation)'],
                    ['empathy', 'Empathy'],
                    ['activeListening', 'Communication Capacity'],
                    ['adaptability', 'Adaptability'],
                    ['conflictResolution', 'Conflict Resolution'],
                    ['timeAvailability', 'Time Availability'],
                    ['financialCapacity', 'Financial Resources'],
                    ['willingnessToChange', 'Commitment & Adjustment Effort'],
                  ] as const
                ).map(([k, label]) => (
                  <label key={k} className="rounded-lg bg-white border border-emerald-100 p-3 space-y-1">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>{label}</span>
                      <span className="font-mono text-emerald-800">{activePerson.capacity[k]}/5</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={activePerson.capacity[k]}
                      onChange={(e) =>
                        setActivePerson((prev) => ({
                          ...prev,
                          capacity: { ...prev.capacity, [k]: Number(e.target.value) },
                        }))
                      }
                      className="w-full accent-emerald-700"
                    />
                  </label>
                ))}
              </div>

              {/* Privacy, Consent & Domestic Abuse / Safeguarding Check */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-2 border-t border-emerald-200/70">
                <label className="rounded-xl bg-white border border-slate-200 p-3 flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activePerson.partnerComparisonConsent}
                    onChange={(e) =>
                      setActivePerson((prev) => ({ ...prev, partnerComparisonConsent: e.target.checked }))
                    }
                    className="mt-0.5"
                  />
                  <span>
                    <strong>Mutual Consent ({activePerson.personName}):</strong> I explicitly consent to counsellor-assisted N3C comparison if my partner also consents. (Can be withdrawn anytime.)
                  </span>
                </label>

                <label className="rounded-xl bg-rose-50/70 border border-rose-200 p-3 flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activePerson.coercionConcern}
                    onChange={(e) =>
                      setActivePerson((prev) => ({
                        ...prev,
                        coercionConcern: e.target.checked,
                        feelsSafe: !e.target.checked,
                      }))
                    }
                    className="mt-0.5"
                  />
                  <span className="text-rose-950">
                    <strong>Safeguarding Check:</strong> Check this if you feel unsafe, intimidated, or experience coercion/abuse. (Joint couple sessions are automatically paused for individual safety support.)
                  </span>
                </label>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-slate-500" />
              Private by default · Never outputs compatibility percentages or clinical diagnoses
            </p>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-[#142B46] px-6 py-2.5 text-xs font-extrabold text-white hover:bg-[#1E3B5C] disabled:opacity-50"
            >
              {busy ? 'Analysing All 4 N3C Dimensions...' : 'Generate 4D N3C Relationship Dynamics Report'}
            </button>
          </div>
        </form>

        {/* SIGNATURE 12-SECTION N3C RELATIONSHIP DYNAMICS REPORT */}
        {result && (
          <div className="rounded-2xl border-2 border-[#142B46]/20 bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-indigo-100 px-3 py-0.5 text-[11px] font-extrabold text-indigo-900">
                    Primary Dynamics Focus: {result.report.primaryFrictionSource}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-700">
                    Invite Code: {result.assessment.pairInviteCode}
                  </span>
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#142B46]">
                  N3C Relationship Dynamics Report — {result.report.individualA.name}
                  {result.report.individualB ? ` & ${result.report.individualB.name}` : ' (Individual Profile)'}
                </h3>
                <p className="text-[11px] text-slate-500">{result.report.frameworkAttribution}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleDownloadReport}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#D6B66D] px-4 py-2 text-xs font-extrabold text-[#142B46] hover:bg-[#E7CB82]"
                >
                  <Download className="h-3.5 w-3.5" /> Download Report (Printable HTML/PDF)
                </button>
                {currentUser && token && result.assessment.partnerComparisonConsent && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleWithdrawConsent()}
                    className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100"
                  >
                    Withdraw Partner Consent
                  </button>
                )}
              </div>
            </div>

            {result.report.safeguardingEscalation.triggered && (
              <div className="rounded-xl border-2 border-rose-500 bg-rose-50 p-4 text-xs text-rose-950 space-y-2">
                <p className="font-extrabold flex items-center gap-1.5 text-sm">
                  <ShieldAlert className="h-4 w-4 text-rose-700" />
                  Safeguarding &amp; Domestic Abuse Escalation Protocol Active
                </p>
                <p>{result.report.safeguardingEscalation.message}</p>
                <div className="flex flex-wrap gap-3 pt-1 font-mono font-bold">
                  {result.report.safeguardingEscalation.helplines.map((h) => (
                    <span key={h.name} className="rounded bg-white px-2.5 py-1 border border-rose-200">
                      {h.name}: {h.number}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Attribution Separation Legend */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px]">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
                <strong className="text-[#142B46]">Self-Reported:</strong> {result.report.attributionLegend.selfReported}
              </div>
              <div className="rounded-lg bg-indigo-50/70 border border-indigo-200 p-2.5">
                <strong className="text-indigo-950">System Observation:</strong> {result.report.attributionLegend.systemGenerated}
              </div>
              <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-2.5">
                <strong className="text-emerald-950">Professional Conclusion:</strong> {result.report.attributionLegend.professionalConclusion}
              </div>
            </div>

            {/* 1 & 2: Individual 4D Profiles */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {[result.report.individualA, ...(result.report.individualB ? [result.report.individualB] : [])].map((prof) => (
                <div key={prof.name} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                  <p className="font-display text-sm font-extrabold text-[#142B46]">{prof.name} — 4D N3C Profile</p>
                  <p><strong>Needs ({prof.needsAvg}/5):</strong> {prof.needsSummary}</p>
                  <p><strong>Circumstances ({prof.circumstancesPressureAvg}/5 load):</strong> {prof.circumstancesSummary}</p>
                  <p><strong>Characteristics:</strong> {prof.characteristicsSummary}</p>
                  <p><strong>Capacity ({prof.capacityAvg}/5):</strong> {prof.capacitySummary}</p>
                </div>
              ))}
            </div>

            {/* 3: Needs Comparison */}
            <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 space-y-3 text-xs">
              <p className="font-display text-sm font-extrabold text-rose-950">Needs Comparison (Fulfilled · Unmet · Competing)</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-lg bg-white p-3 border border-rose-100">
                  <p className="font-bold text-emerald-900 mb-1">Fulfilled / Shared Needs</p>
                  {result.report.needsComparison.fulfilledNeeds.map((x) => <p key={x}>• {x}</p>)}
                </div>
                <div className="rounded-lg bg-white p-3 border border-rose-100">
                  <p className="font-bold text-amber-900 mb-1">Unmet Needs</p>
                  {result.report.needsComparison.unmetNeeds.map((x) => <p key={x}>• {x}</p>)}
                </div>
                <div className="rounded-lg bg-white p-3 border border-rose-100">
                  <p className="font-bold text-rose-900 mb-1">Competing / Contrasting Needs</p>
                  {result.report.needsComparison.conflictingNeeds.map((x) => <p key={x}>• {x}</p>)}
                </div>
              </div>
              <p className="text-[11px] text-rose-950 font-medium">{result.report.needsComparison.needVsCapacityInsight}</p>
            </div>

            {/* 4, 5, 6, 7: Circumstances · Characteristics · Capacity · Strengths & Triggers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-1.5">
                <p className="font-extrabold text-amber-950">Circumstances Analysis</p>
                {result.report.circumstantialPressures.map((x) => <p key={x}>• {x}</p>)}
              </div>
              <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-1.5">
                <p className="font-extrabold text-blue-950">Characteristics Comparison</p>
                {result.report.characteristicDifferences.map((x) => <p key={x}>• {x}</p>)}
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-1.5">
                <p className="font-extrabold text-emerald-950">Capacity Analysis &amp; Realistic Limitations</p>
                <p className="font-semibold text-emerald-900">Available Capacities:</p>
                {result.report.capacityAnalysis.availableCapacities.map((x) => <p key={x}>• {x}</p>)}
                <p className="font-semibold text-amber-900 pt-1">Bandwidth / Skill Growth Areas:</p>
                {result.report.capacityAnalysis.capacityGaps.map((x) => <p key={x}>• {x}</p>)}
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                <p className="font-extrabold text-[#142B46]">Relationship Strengths &amp; Conflict Triggers</p>
                <p className="font-semibold text-emerald-900">Shared Strengths:</p>
                {result.report.sharedStrengths.map((x) => <p key={x}>• {x}</p>)}
                <p className="font-semibold text-rose-900 pt-1">Potential Conflict Triggers:</p>
                {result.report.conflictTriggers.map((x) => <p key={x}>• {x}</p>)}
              </div>
            </div>

            {/* 8, 9, 10: Adjustment Opportunities, Counselling Recommendations & Action Plan */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-1.5">
                <p className="font-extrabold text-indigo-950">Mutual Adjustment Opportunities</p>
                {result.report.mutualAdjustmentAreas.map((x) => <p key={x}>• {x}</p>)}
              </div>
              <div className="rounded-xl border border-indigo-200 bg-white p-4 space-y-1.5">
                <p className="font-extrabold text-[#142B46]">Counselling Recommendations &amp; Professional Review</p>
                {result.report.counsellingRecommendations.map((x) => <p key={x}>• {x}</p>)}
                <p className="pt-1.5 text-slate-600"><strong>Counsellor Observations:</strong> {result.report.counsellorObservations}</p>
              </div>
            </div>

            {/* 11 & 12: 4-Week Action Plan & Follow-Up Schedule */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
              <div className="lg:col-span-8 rounded-xl border border-slate-200 p-4 space-y-2">
                <p className="font-extrabold text-[#142B46] flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-indigo-800" /> Personalised 4-Week SSLD Action Plan
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {result.report.thirtyDayImprovementPlan.map((w) => (
                    <div key={w.week} className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1">
                      <p className="font-extrabold text-[#142B46]">{w.week} — {w.focus}</p>
                      <p className="text-slate-700"><strong>Joint:</strong> {w.jointExercise}</p>
                      <p className="text-slate-500"><strong>Reflection:</strong> {w.individualReflection}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <p className="font-extrabold text-[#142B46]">Follow-Up Assessment Schedule</p>
                {result.report.followUpAssessmentSchedule.map((f) => (
                  <div key={f.checkpoint} className="rounded-lg bg-white border border-slate-200 p-2.5 space-y-0.5">
                    <p className="font-bold text-indigo-950">{f.checkpoint} · <span className="font-mono text-amber-800">{f.timeframe}</span></p>
                    <p className="text-[11px] text-slate-600">{f.reassessFocus}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11px] text-amber-950 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-800 shrink-0 mt-0.5" />
              <span>{N3C_ETHICAL_DISCLAIMER}</span>
            </div>
          </div>
        )}
      </section>

      {/* SECTION 6 & 7 — 7 RELATIONSHIP COUNSELLING OPTIONS + BOOK SESSION */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-800">
              Section 6 &amp; 7 · Professional Relationship Counselling Options
            </p>
            <h3 className="font-display text-xl font-extrabold text-[#142B46]">
              Choose Your Relationship Counselling Track &amp; Book a Confidential Session
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onBookService('Couple Counselling')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B46] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#1E3B5C]"
          >
            <HeartHandshake className="h-4 w-4 text-[#D6B66D]" /> Book a Session &amp; View Payment Details
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {N3C_COUNSELLING_SERVICES.map((svc) => (
            <div key={svc.type} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col justify-between gap-2.5 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold uppercase text-indigo-800">{svc.tagline}</span>
                <p className="font-display text-sm font-extrabold text-[#142B46]">{svc.type}</p>
                <p className="text-slate-600 leading-snug">{svc.focus}</p>
              </div>
              <button
                type="button"
                onClick={() => onBookService(svc.type)}
                className="self-start text-xs font-extrabold text-indigo-900 hover:underline"
              >
                Book {svc.type.split(' ')[0]} Session →
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
