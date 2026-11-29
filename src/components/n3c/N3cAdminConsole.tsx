import React, { useState } from 'react';
import {
  Calendar,
  Download,
  FileCheck2,
  GitBranch,
  ListChecks,
  Lock,
  Plus,
  Save,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import type {
  N3cAssessmentVersion,
  N3cDimensionKey,
  N3cIndividualAssessment,
  N3cInterpretationRulesConfig,
  N3cQuestionItem,
  N3cRelationshipReport,
} from '../../types/counsellingAndHub';
import { buildN3cDownloadableReportHtml } from '../../utils/personalCounsellingEngine';
import { apiRequest } from '../../utils/api';

interface N3cAdminConsoleProps {
  token: string;
  userRole: string;
  cases: Array<{ assessment: N3cIndividualAssessment; report: N3cRelationshipReport }>;
  questions: N3cQuestionItem[];
  versions: N3cAssessmentVersion[];
  rules: N3cInterpretationRulesConfig;
  counsellors: Array<{ id: string; name: string; designation: string }>;
  onRefresh: () => Promise<void>;
  onFlash: (msg: string) => void;
  onError: (msg: string) => void;
}

export const N3cAdminConsole: React.FC<N3cAdminConsoleProps> = ({
  token,
  userRole,
  cases,
  questions,
  versions,
  rules,
  counsellors,
  onRefresh,
  onFlash,
  onError,
}) => {
  const canConfigureFramework = userRole === 'super_admin' || userRole === 'counselling_manager';
  const [view, setView] = useState<'cases' | 'questions' | 'versions_rules'>('cases');
  const [busy, setBusy] = useState(false);

  // Question Manager state
  const [dimFilter, setDimFilter] = useState<N3cDimensionKey | 'all'>('all');
  const [newQDim, setNewQDim] = useState<N3cDimensionKey>('needs');
  const [newQArea, setNewQArea] = useState('');
  const [newQPrompt, setNewQPrompt] = useState('');
  const [newQHint, setNewQHint] = useState('');

  // Version Manager state
  const [newVerCode, setNewVerCode] = useState('');
  const [newVerTitle, setNewVerTitle] = useState('');
  const [newVerDesc, setNewVerDesc] = useState('');

  // Interpretation Rules state
  const [highNeedTh, setHighNeedTh] = useState(rules.highNeedThreshold);
  const [gapTh, setGapTh] = useState(rules.unmetNeedGapThreshold);
  const [circTh, setCircTh] = useState(rules.highCircumstancePressureThreshold);
  const [lowCapTh, setLowCapTh] = useState(rules.lowCapacityThreshold);
  const [strongCapTh, setStrongCapTh] = useState(rules.strongCapacityThreshold);

  // Case Review editor state
  const [selectedCaseId, setSelectedCaseId] = useState<string>(cases[0]?.assessment.id || '');
  const activeCase = cases.find((c) => c.assessment.id === selectedCaseId) || cases[0] || null;
  const [obsDraft, setObsDraft] = useState('');
  const [interviewDraft, setInterviewDraft] = useState('');
  const [planDraft, setPlanDraft] = useState('');
  const [fuDate, setFuDate] = useState('2026-12-29');
  const [fuDim, setFuDim] = useState<N3cDimensionKey | 'all_four'>('all_four');
  const [fuGoal, setFuGoal] = useState('');

  function downloadCaseReport(report: N3cRelationshipReport) {
    const html = buildN3cDownloadableReportHtml(report);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.reportId}-counsellor-report.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async function handleAddQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!newQArea.trim() || !newQPrompt.trim()) return;
    setBusy(true);
    try {
      await apiRequest(
        '/api/admin/counselling-hub/n3c/questions',
        {
          method: 'POST',
          body: JSON.stringify({
            dimension: newQDim,
            areaLabel: newQArea,
            prompt: newQPrompt,
            reflectionHint: newQHint,
          }),
        },
        token || undefined,
      );
      setNewQArea('');
      setNewQPrompt('');
      setNewQHint('');
      onFlash('New N3C question added to active questionnaire.');
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to add question.');
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleQuestion(q: N3cQuestionItem) {
    setBusy(true);
    try {
      await apiRequest(
        `/api/admin/counselling-hub/n3c/questions/${q.id}`,
        { method: 'PATCH', body: JSON.stringify({ active: !q.active }) },
        token || undefined,
      );
      onFlash(`Updated N3C question (${q.areaLabel}).`);
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to update question.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateVersion(e: React.FormEvent) {
    e.preventDefault();
    if (!newVerCode.trim() || !newVerTitle.trim()) return;
    setBusy(true);
    try {
      await apiRequest(
        '/api/admin/counselling-hub/n3c/versions',
        {
          method: 'POST',
          body: JSON.stringify({ code: newVerCode, title: newVerTitle, description: newVerDesc, active: true }),
        },
        token || undefined,
      );
      setNewVerCode('');
      setNewVerTitle('');
      setNewVerDesc('');
      onFlash('Published & activated new N3C Assessment Version.');
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to publish version.');
    } finally {
      setBusy(false);
    }
  }

  async function handleActivateVersion(versionId: string) {
    setBusy(true);
    try {
      await apiRequest(
        `/api/admin/counselling-hub/n3c/versions/${versionId}/activate`,
        { method: 'PATCH' },
        token || undefined,
      );
      onFlash('Active N3C assessment version switched.');
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to activate version.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveRules(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await apiRequest(
        '/api/admin/counselling-hub/n3c/rules',
        {
          method: 'PATCH',
          body: JSON.stringify({
            highNeedThreshold: highNeedTh,
            unmetNeedGapThreshold: gapTh,
            highCircumstancePressureThreshold: circTh,
            lowCapacityThreshold: lowCapTh,
            strongCapacityThreshold: strongCapTh,
          }),
        },
        token || undefined,
      );
      onFlash('Saved N3C interpretation thresholds (ethical locks preserved).');
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to update rules.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveCaseUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!activeCase) return;
    setBusy(true);
    try {
      await apiRequest(
        `/api/admin/counselling-hub/n3c/cases/${activeCase.assessment.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            counsellorObservations: obsDraft.trim() || undefined,
            counsellorInterviewSummary: interviewDraft.trim() || undefined,
            counsellorInterventionPlan: planDraft.trim() || undefined,
            newFollowUp: fuGoal.trim()
              ? { scheduledDate: fuDate, focusDimension: fuDim, goalSummary: fuGoal.trim() }
              : undefined,
          }),
        },
        token || undefined,
      );
      setFuGoal('');
      onFlash('Saved N3C professional observations, intervention plan & follow-up checkpoint.');
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to update N3C case.');
    } finally {
      setBusy(false);
    }
  }

  async function handleAssignCounsellor(assessmentId: string, counsellorId: string) {
    if (!counsellorId) return;
    setBusy(true);
    try {
      await apiRequest(
        `/api/admin/counselling-hub/n3c/cases/${assessmentId}`,
        { method: 'PATCH', body: JSON.stringify({ assignedCounsellorId: counsellorId }) },
        token || undefined,
      );
      onFlash('Counsellor assigned to N3C case & audit logged.');
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to assign counsellor.');
    } finally {
      setBusy(false);
    }
  }

  const filteredQuestions =
    dimFilter === 'all' ? questions : questions.filter((q) => q.dimension === dimFilter);

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setView('cases')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
            view === 'cases' ? 'bg-[#142B46] text-white' : 'bg-white border border-slate-200 text-slate-700'
          }`}
        >
          <FileCheck2 className="h-3.5 w-3.5" /> N3C Cases, Plans &amp; Reports ({cases.length})
        </button>
        {canConfigureFramework && (
          <>
            <button
              type="button"
              onClick={() => setView('questions')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                view === 'questions' ? 'bg-[#142B46] text-white' : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              <ListChecks className="h-3.5 w-3.5" /> 4D Questionnaire Manager ({questions.length})
            </button>
            <button
              type="button"
              onClick={() => setView('versions_rules')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                view === 'versions_rules' ? 'bg-[#142B46] text-white' : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              <Sliders className="h-3.5 w-3.5" /> Versions &amp; Interpretation Rules
            </button>
          </>
        )}
      </div>

      {/* VIEW 1: N3C CASES, OBSERVATIONS, INTERVENTION PLANS & FOLLOW-UPS */}
      {view === 'cases' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <h3 className="font-display text-sm font-extrabold text-[#142B46]">
              Authorised 4D N3C Profiles &amp; Paired Cases
            </h3>
            {cases.length === 0 ? (
              <p className="text-xs text-slate-500">
                No saved client N3C assessments yet. Clients can submit Individual or Couple 4D N3C profiles on <code>/counselling/n3c</code>.
              </p>
            ) : (
              <div className="space-y-2">
                {cases.map((c) => {
                  const sel = activeCase?.assessment.id === c.assessment.id;
                  return (
                    <div
                      key={c.assessment.id}
                      onClick={() => {
                        setSelectedCaseId(c.assessment.id);
                        setObsDraft(c.assessment.counsellorObservations || '');
                        setInterviewDraft(c.assessment.counsellorInterviewSummary || '');
                        setPlanDraft(c.assessment.counsellorInterventionPlan || '');
                      }}
                      className={`rounded-xl border p-3 text-xs cursor-pointer space-y-1.5 ${
                        sel ? 'border-[#142B46] bg-indigo-50/50' : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-extrabold text-[#142B46]">
                          {c.assessment.personName}
                          {c.report.individualB ? ` & ${c.report.individualB.name}` : ''}
                        </p>
                        <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-900">
                          {c.report.isPairedReport ? 'Paired (Consented)' : 'Individual'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600">{c.report.primaryFrictionSource}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="font-mono text-[10px] text-slate-500">{c.assessment.pairInviteCode}</span>
                        {canConfigureFramework && (
                          <select
                            value={c.assessment.assignedCounsellorId || ''}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => void handleAssignCounsellor(c.assessment.id, e.target.value)}
                            className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[10px]"
                          >
                            <option value="">Assign Counsellor...</option>
                            {counsellors.map((co) => (
                              <option key={co.id} value={co.id}>{co.name}</option>
                            ))}
                          </select>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            {!activeCase ? (
              <p className="text-xs text-slate-500">Select an N3C case to review all 4 dimensions, add counsellor observations, build an intervention plan, schedule follow-ups, or download the report.</p>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h4 className="font-display text-base font-extrabold text-[#142B46]">
                      Case Review: {activeCase.report.individualA.name}
                      {activeCase.report.individualB ? ` & ${activeCase.report.individualB.name}` : ''}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Needs {activeCase.report.individualA.needsAvg}/5 · Circumstances {activeCase.report.individualA.circumstancesPressureAvg}/5 · Capacity {activeCase.report.individualA.capacityAvg}/5
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadCaseReport(activeCase.report)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#D6B66D] px-3 py-1.5 text-xs font-extrabold text-[#142B46]"
                  >
                    <Download className="h-3.5 w-3.5" /> Download Report
                  </button>
                </div>

                <form onSubmit={handleSaveCaseUpdate} className="space-y-3 text-xs">
                  <label className="block space-y-1">
                    <span className="font-bold text-slate-700">Professional Counsellor Observations</span>
                    <textarea
                      rows={2}
                      value={obsDraft}
                      onChange={(e) => setObsDraft(e.target.value)}
                      placeholder="Record clinical/counselling interpretation across Needs, Circumstances, Characteristics & Capacity..."
                      className="w-full rounded-lg border border-slate-300 p-2.5"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-bold text-slate-700">Additional Interview Notes (Mode C Supplement)</span>
                    <textarea
                      rows={2}
                      value={interviewDraft}
                      onChange={(e) => setInterviewDraft(e.target.value)}
                      placeholder="Key insights from 1-on-1 or couple clinical interview..."
                      className="w-full rounded-lg border border-slate-300 p-2.5"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-bold text-slate-700">Personalised Counselling Intervention Plan</span>
                    <textarea
                      rows={2}
                      value={planDraft}
                      onChange={(e) => setPlanDraft(e.target.value)}
                      placeholder="SSLD skill-building steps, boundary agreements, communication practice..."
                      className="w-full rounded-lg border border-slate-300 p-2.5"
                    />
                  </label>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                    <p className="font-bold text-[#142B46] flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-indigo-800" /> Schedule Follow-Up N3C Reassessment
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input type="date" value={fuDate} onChange={(e) => setFuDate(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5" />
                      <select value={fuDim} onChange={(e) => setFuDim(e.target.value as N3cDimensionKey | 'all_four')} className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5">
                        <option value="all_four">All 4 Dimensions</option>
                        <option value="needs">N — Needs</option>
                        <option value="circumstances">C — Circumstances</option>
                        <option value="characteristics">C — Characteristics</option>
                        <option value="capacity">C — Capacity</option>
                      </select>
                      <input type="text" value={fuGoal} onChange={(e) => setFuGoal(e.target.value)} placeholder="Follow-up goal summary..." className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5" />
                    </div>
                  </div>
                  <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B46] px-4 py-2 font-bold text-white">
                    <Save className="h-3.5 w-3.5" /> Save Observations, Plan &amp; Follow-Up
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: QUESTIONNAIRE MANAGER (4 DIMENSIONS) */}
      {view === 'questions' && canConfigureFramework && (
        <div className="space-y-4">
          <form onSubmit={handleAddQuestion} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 text-xs">
            <h3 className="font-display text-sm font-extrabold text-[#142B46] flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-indigo-800" /> Add Original N3C Assessment Question
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <select value={newQDim} onChange={(e) => setNewQDim(e.target.value as N3cDimensionKey)} className="rounded-lg border border-slate-300 px-2.5 py-2">
                <option value="needs">N — Needs</option>
                <option value="circumstances">C — Circumstances</option>
                <option value="characteristics">C — Characteristics</option>
                <option value="capacity">C — Capacity</option>
              </select>
              <input type="text" required value={newQArea} onChange={(e) => setNewQArea(e.target.value)} placeholder="Area (e.g., Emotional Safety)" className="rounded-lg border border-slate-300 px-2.5 py-2" />
              <input type="text" value={newQHint} onChange={(e) => setNewQHint(e.target.value)} placeholder="What to understand (hint)" className="rounded-lg border border-slate-300 px-2.5 py-2 sm:col-span-2" />
            </div>
            <div className="flex flex-wrap gap-2">
              <input type="text" required value={newQPrompt} onChange={(e) => setNewQPrompt(e.target.value)} placeholder="Structured self-reflection question prompt (original, non-proprietary)..." className="flex-1 min-w-[260px] rounded-lg border border-slate-300 px-3 py-2" />
              <button type="submit" disabled={busy} className="rounded-lg bg-[#142B46] px-4 py-2 font-bold text-white">
                Add Question
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-extrabold text-[#142B46]">Configured N3C Questions ({filteredQuestions.length})</h3>
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {(['all', 'needs', 'circumstances', 'characteristics', 'capacity'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDimFilter(d)}
                    className={`rounded-lg px-2.5 py-1 font-bold uppercase ${
                      dimFilter === d ? 'bg-[#142B46] text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pr-1 text-xs">
              {filteredQuestions.map((q) => (
                <div key={q.id} className="rounded-xl border border-slate-200 p-3 flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-indigo-900">
                      {q.dimension} · {q.areaLabel}
                    </span>
                    <p className="text-slate-800 font-medium leading-snug">{q.prompt}</p>
                    <p className="text-[10px] text-slate-500">Hint: {q.reflectionHint}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleToggleQuestion(q)}
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                      q.active ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {q.active ? 'Active' : 'Paused'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: ASSESSMENT VERSIONS & INTERPRETATION RULES */}
      {view === 'versions_rules' && canConfigureFramework && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-4 text-xs">
            <h3 className="font-display text-sm font-extrabold text-[#142B46] flex items-center gap-1.5">
              <GitBranch className="h-4 w-4 text-indigo-800" /> N3C Assessment Version Manager
            </h3>
            <div className="space-y-2">
              {versions.map((v) => (
                <div key={v.id} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-mono font-extrabold text-[#142B46]">{v.code} — {v.title}</p>
                    <p className="text-[11px] text-slate-500">{v.description}</p>
                  </div>
                  {v.active ? (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-900">Active</span>
                  ) : (
                    <button type="button" onClick={() => void handleActivateVersion(v.id)} className="rounded-lg border border-slate-300 px-2.5 py-1 text-[10px] font-bold">
                      Activate
                    </button>
                  )}
                </div>
              ))}
            </div>
            <form onSubmit={handleCreateVersion} className="pt-3 border-t border-slate-100 space-y-2">
              <p className="font-bold text-slate-700">Publish New Assessment Version</p>
              <div className="grid grid-cols-2 gap-2">
                <input type="text" required value={newVerCode} onChange={(e) => setNewVerCode(e.target.value)} placeholder="Code (e.g., N3C-4D-v2.1)" className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono" />
                <input type="text" required value={newVerTitle} onChange={(e) => setNewVerTitle(e.target.value)} placeholder="Version Title" className="rounded-lg border border-slate-300 px-2.5 py-1.5" />
              </div>
              <input type="text" value={newVerDesc} onChange={(e) => setNewVerDesc(e.target.value)} placeholder="Changelog / clinical governance notes..." className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5" />
              <button type="submit" disabled={busy} className="rounded-lg bg-[#142B46] px-4 py-1.5 font-bold text-white">
                Publish &amp; Activate Version
              </button>
            </form>
          </div>

          <form onSubmit={handleSaveRules} className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-4 text-xs">
            <h3 className="font-display text-sm font-extrabold text-[#142B46] flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-700" /> Transparent Interpretation Rules &amp; Ethical Locks
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="font-bold text-slate-700">High Need Threshold (1–5)</span>
                <input type="number" min={1} max={5} value={highNeedTh} onChange={(e) => setHighNeedTh(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono" />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Competing Need Gap Threshold</span>
                <input type="number" min={1} max={4} value={gapTh} onChange={(e) => setGapTh(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono" />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">High Circumstantial Load (1–5)</span>
                <input type="number" min={1} max={5} value={circTh} onChange={(e) => setCircTh(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono" />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Low Capacity Bandwidth (1–5)</span>
                <input type="number" min={1} max={5} value={lowCapTh} onChange={(e) => setLowCapTh(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono" />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700">Strong Capacity Asset (1–5)</span>
                <input type="number" min={1} max={5} value={strongCapTh} onChange={(e) => setStrongCapTh(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono" />
              </label>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 space-y-1 text-[11px] text-emerald-950">
              <p className="font-extrabold flex items-center gap-1.5"><Lock className="h-3.5 w-3.5" /> Non-Negotiable Ethical Locks (Enforced Server-Side)</p>
              <p>• Forbid Simplistic Compatibility Percentages: <strong>LOCKED ON</strong></p>
              <p>• Forbid Automated Mental Disorder Diagnosis: <strong>LOCKED ON</strong></p>
              <p>• Require Mutual Consent for Partner Comparison: <strong>LOCKED ON</strong></p>
              <p>• Auto-Escalate Domestic Abuse / Safety Risks: <strong>LOCKED ON</strong></p>
            </div>

            <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B46] px-4 py-2 font-bold text-white">
              <Save className="h-3.5 w-3.5" /> Save Interpretation Thresholds
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
