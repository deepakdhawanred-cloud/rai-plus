import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  GraduationCap,
  Play,
  Plus,
  Printer,
  ShieldCheck,
  Trophy,
  UserPlus,
} from 'lucide-react';
import type {
  ScholarshipAttempt,
  ScholarshipExam,
  ScholarshipRegistration,
} from '../../types/schoolOs';
import type { WorkspaceData } from '../../types/workspace';
import { apiRequest } from '../../utils/api';

interface ScholarshipTestSeriesModuleProps {
  data: WorkspaceData;
  token: string;
  onRefresh: () => Promise<void>;
}

interface ScholarshipOverview {
  exams: ScholarshipExam[];
  registrations: ScholarshipRegistration[];
  attempts: ScholarshipAttempt[];
  analytics: {
    totalRegistrations: number;
    externalParticipants: number;
    completedAttempts: number;
    completionRatePct: number;
    avgScorePct: number;
    scholarshipsAwarded: number;
    crmConsentedConversions: number;
  };
}

type ScholarshipTab = 'exams' | 'test_runner' | 'register' | 'merit';

export const ScholarshipTestSeriesModule: React.FC<ScholarshipTestSeriesModuleProps> = ({
  data,
  token,
  onRefresh,
}) => {
  const canCreateExams = ['super_admin', 'school_admin', 'principal', 'coordinator'].includes(
    data.user.role,
  );
  const [subTab, setSubTab] = useState<ScholarshipTab>('exams');
  const [overview, setOverview] = useState<ScholarshipOverview | null>(null);
  const [activeExamId, setActiveExamId] = useState('');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [latestAttempt, setLatestAttempt] = useState<ScholarshipAttempt | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Create exam form
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<ScholarshipExam['category']>('All-Subject Merit');
  const [newDuration, setNewDuration] = useState(45);
  const [newNegMark, setNewNegMark] = useState(0.5);

  // External / Internal Registration form (with OTP + explicit CRM consent)
  const [regName, setRegName] = useState('');
  const [regClass, setRegClass] = useState('Class 8');
  const [regParent, setRegParent] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regSchool, setRegSchool] = useState('');
  const [regExternal, setRegExternal] = useState(true);
  const [regConsentCrm, setRegConsentCrm] = useState(false);

  const loadOverview = useCallback(async () => {
    const res = await apiRequest<ScholarshipOverview>('/api/scholarships/overview', { method: 'GET' }, token);
    setOverview(res);
    if (res.exams[0]) setActiveExamId((prev) => prev || res.exams[0].id);
  }, [token]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const activeExam = overview?.exams.find((e) => e.id === activeExamId) || overview?.exams[0];

  async function handleCreateExam(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await apiRequest(
      '/api/scholarships/exams',
      {
        method: 'POST',
        body: JSON.stringify({
          title: newTitle.trim(),
          category: newCategory,
          durationMinutes: newDuration,
          negativeMarkingPerWrong: newNegMark,
        }),
      },
      token,
    );
    setNewTitle('');
    setFeedback('Published new Scholarship Exam to Rai Plus Test Series.');
    await loadOverview();
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!activeExam || !regName.trim() || !regMobile.trim()) return;
    const res = await apiRequest<{ registration: ScholarshipRegistration }>(
      '/api/scholarships/register',
      {
        method: 'POST',
        body: JSON.stringify({
          examId: activeExam.id,
          studentName: regName.trim(),
          classLevel: regClass,
          parentName: regParent.trim() || 'Parent',
          mobile: regMobile.trim(),
          currentSchoolName: regSchool.trim() || (regExternal ? 'External School' : data.activeSchool?.name),
          isExternal: regExternal,
          consentToAdmissionCrm: regConsentCrm,
        }),
      },
      token,
    );
    setRegName('');
    setRegParent('');
    setRegMobile('');
    setRegSchool('');
    setFeedback(
      `Registered ${res.registration.studentName} (OTP Verified: ${res.registration.otpCode}). ${
        res.registration.crmLeadId
          ? 'Synced to Admission CRM with explicit parent consent.'
          : 'Kept separate from Admission CRM (no CRM consent ticked).'
      }`,
    );
    await Promise.all([loadOverview(), onRefresh()]);
  }

  async function handleSubmitAttempt() {
    if (!activeExam) return;
    const res = await apiRequest<{ attempt: ScholarshipAttempt }>(
      `/api/scholarships/exams/${encodeURIComponent(activeExam.id)}/submit`,
      {
        method: 'POST',
        body: JSON.stringify({
          studentName: data.user.name,
          classLevel: data.students?.[0]?.classSection || 'Class 8',
          answers,
        }),
      },
      token,
    );
    setLatestAttempt(res.attempt);
    setAnswers({});
    setFeedback(
      `Evaluated! Score: ${res.attempt.rawScore}/${res.attempt.maxScore} (${res.attempt.percentage}%) — ${res.attempt.scholarshipSlabLabel}.`,
    );
    await loadOverview();
  }

  function handlePrintCertificate(att: ScholarshipAttempt) {
    const win = window.open('', '_blank', 'width=800,height=600');
    if (!win) return;
    win.document.write(`
      <html><head><title>Merit Certificate — ${att.studentName}</title>
      <style>body{font-family:Georgia,serif;padding:40px;text-align:center;border:10px double #142B46;margin:20px;color:#0f172a}</style>
      </head><body>
      <h4 style="letter-spacing:3px;color:#64748b">RAI PLUS SCHOLARSHIP TEST SERIES</h4>
      <h1 style="color:#142B46;font-size:32px;margin:8px 0">${data.activeSchool?.name || 'Virat International School'}</h1>
      <h2 style="color:#b45309">Certificate of Merit &amp; Scholarship Eligibility</h2>
      <p style="font-size:18px;margin-top:24px">This certifies that <strong>${att.studentName}</strong> (${att.classLevel}) scored <strong>${att.percentage}%</strong> (${att.rawScore}/${att.maxScore}) and earned:</p>
      <h2 style="color:#047857">${att.scholarshipSlabLabel} (${att.scholarshipPctAwarded}% Tuition Scholarship)</h2>
      <p style="margin-top:28px;font-size:12px;color:#475569">Certificate Verification Code: <strong>${att.certificateCode}</strong> · Issued ${att.submittedAt.slice(0, 10)}</p>
      </body></html>
    `);
    win.document.close();
    win.print();
  }

  return (
    <div className="space-y-5" data-testid="scholarship-test-series-module">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500 text-white">
                <Trophy className="h-4 w-4" />
              </span>
              <h1 className="text-lg font-extrabold text-slate-900">
                Scholarship &amp; Competitive Test Series
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Online scholarship exams (Nursery–Class 12), negative marking, instant auto-evaluation, merit lists,
              digital certificates &amp; consent-based external student registration.
            </p>
          </div>
        </div>

        {overview && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[10px] font-bold uppercase text-slate-500">Registrations</p>
              <p className="text-lg font-extrabold text-slate-900">{overview.analytics.totalRegistrations}</p>
            </div>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3">
              <p className="text-[10px] font-bold uppercase text-indigo-700">External Students</p>
              <p className="text-lg font-extrabold text-indigo-900">{overview.analytics.externalParticipants}</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
              <p className="text-[10px] font-bold uppercase text-emerald-700">Avg Score</p>
              <p className="text-lg font-extrabold text-emerald-900">{overview.analytics.avgScorePct}%</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
              <p className="text-[10px] font-bold uppercase text-amber-800">Scholarships Awarded</p>
              <p className="text-lg font-extrabold text-amber-950">{overview.analytics.scholarshipsAwarded}</p>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
              <p className="text-[10px] font-bold uppercase text-blue-700">Consented CRM Leads</p>
              <p className="text-lg font-extrabold text-blue-900">{overview.analytics.crmConsentedConversions}</p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
          {(
            [
              { id: 'exams', label: 'Exams & Scholarship Slabs', icon: GraduationCap },
              { id: 'test_runner', label: 'Live Online Test Runner', icon: Play },
              { id: 'register', label: 'External Registration & OTP', icon: UserPlus },
              { id: 'merit', label: `Merit List & Certificates (${overview?.attempts.length || 0})`, icon: Award },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  subTab === t.id ? 'bg-[#142B46] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900 flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} className="underline text-[11px]">
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: EXAMS & SLABS */}
      {subTab === 'exams' && overview && (
        <div className="space-y-4">
          {canCreateExams && (
            <form
              onSubmit={handleCreateExam}
              className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 space-y-3 text-xs"
            >
              <p className="font-extrabold text-amber-950 flex items-center gap-1.5">
                <Plus className="h-4 w-4" />
                Create New Scholarship Examination
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Exam title *"
                  className="lg:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold"
                />
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as ScholarshipExam['category'])}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold"
                >
                  <option value="All-Subject Merit">All-Subject Merit</option>
                  <option value="General Aptitude">General Aptitude</option>
                  <option value="Mental Ability">Mental Ability</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Science">Science</option>
                  <option value="Olympiad">Olympiad</option>
                </select>
                <input
                  type="number"
                  min={10}
                  max={180}
                  value={newDuration}
                  onChange={(e) => setNewDuration(Number(e.target.value) || 45)}
                  placeholder="Mins"
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#142B46] px-3 py-1.5 font-bold text-white hover:bg-[#1E3B5C]"
                >
                  Publish Exam
                </button>
              </div>
              <p className="text-[11px] text-slate-600">
                Negative Marking per Wrong Answer:{' '}
                <input
                  type="number"
                  step="0.25"
                  min={0}
                  max={2}
                  value={newNegMark}
                  onChange={(e) => setNewNegMark(Number(e.target.value) || 0)}
                  className="w-16 rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono font-bold"
                />
              </p>
            </form>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {overview.exams.map((ex) => (
              <div key={ex.id} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{ex.title}</p>
                    <p className="text-[11px] text-slate-500">
                      {ex.category} · {ex.durationMinutes} min · Negative Marking: -{ex.negativeMarkingPerWrong} · Date: {ex.examDate}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                    {ex.status}
                  </span>
                </div>
                <div className="space-y-1">
                  {ex.slabs.map((s) => (
                    <div key={s.label} className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px]">
                      <span className="font-bold text-slate-800">{s.label} (≥ {s.minPercentage}%)</span>
                      <span className="font-extrabold text-emerald-700">{s.scholarshipPct}% Scholarship</span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveExamId(ex.id);
                    setSubTab('test_runner');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  <Play className="h-3.5 w-3.5" />
                  Launch Online Test ({ex.questions.length} Qs)
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: LIVE ONLINE TEST RUNNER */}
      {subTab === 'test_runner' && activeExam && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">{activeExam.title}</h2>
              <p className="text-xs text-slate-500">
                Negative Marking: -{activeExam.negativeMarkingPerWrong} per wrong MCQ · Auto-Evaluated Instantly
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800">
              <Clock className="h-3.5 w-3.5" />
              {activeExam.durationMinutes} Minutes
            </span>
          </div>

          {latestAttempt && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-extrabold text-emerald-950 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  Result Generated: {latestAttempt.rawScore}/{latestAttempt.maxScore} ({latestAttempt.percentage}%) — {latestAttempt.scholarshipSlabLabel}
                </p>
                <p className="text-emerald-800">
                  Correct: {latestAttempt.correctCount} · Wrong: {latestAttempt.wrongCount} · Certificate Code: {latestAttempt.certificateCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handlePrintCertificate(latestAttempt)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 font-bold text-white hover:bg-emerald-800"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Digital Certificate
              </button>
            </div>
          )}

          <div className="space-y-3">
            {activeExam.questions.map((q, idx) => (
              <div key={q.id} className="rounded-xl border border-slate-200 p-3.5 space-y-2 text-xs">
                <p className="font-bold text-slate-900">
                  Q{idx + 1}. [{q.subject} · {q.marks} Marks] {q.prompt}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(q.options || []).map((opt, oi) => (
                    <label
                      key={oi}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 cursor-pointer transition ${
                        answers[q.id] === oi
                          ? 'border-indigo-500 bg-indigo-50 font-bold text-indigo-900'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={answers[q.id] === oi}
                        onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => void handleSubmitAttempt()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B46] px-5 py-2 text-xs font-bold text-white hover:bg-[#1E3B5C]"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Submit &amp; Generate Merit Result
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: EXTERNAL REGISTRATION & OTP + CONSENT */}
      {subTab === 'register' && (
        <form
          onSubmit={handleRegister}
          className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 text-xs max-w-3xl"
        >
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
            External &amp; Internal Student Registration (OTP Verified + Consent-Separated CRM)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder="Student full name *"
              className="rounded-lg border border-slate-300 px-3 py-2 font-semibold"
            />
            <input
              type="text"
              required
              value={regClass}
              onChange={(e) => setRegClass(e.target.value)}
              placeholder="Class (e.g. Class 8)"
              className="rounded-lg border border-slate-300 px-3 py-2"
            />
            <input
              type="text"
              value={regParent}
              onChange={(e) => setRegParent(e.target.value)}
              placeholder="Parent / Guardian name"
              className="rounded-lg border border-slate-300 px-3 py-2"
            />
            <input
              type="text"
              required
              value={regMobile}
              onChange={(e) => setRegMobile(e.target.value)}
              placeholder="Mobile number for OTP *"
              className="rounded-lg border border-slate-300 px-3 py-2"
            />
            <input
              type="text"
              value={regSchool}
              onChange={(e) => setRegSchool(e.target.value)}
              placeholder="Current school name"
              className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="space-y-2 pt-1">
            <label className="flex items-center gap-2 font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={regExternal}
                onChange={(e) => setRegExternal(e.target.checked)}
              />
              External student (currently studying outside {data.activeSchool?.name || 'our school'})
            </label>
            <label className="flex items-start gap-2 rounded-lg border border-indigo-200 bg-indigo-50/50 p-2.5 font-semibold text-indigo-950">
              <input
                type="checkbox"
                checked={regConsentCrm}
                onChange={(e) => setRegConsentCrm(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                <strong>Explicit Admission Consent:</strong> Parent consents to share contact details with the School Admission Counselling Desk. (If unchecked, student remains strictly in Scholarship records and is NOT added to Admission CRM.)
              </span>
            </label>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-[#142B46] px-4 py-2 font-bold text-white hover:bg-[#1E3B5C]"
          >
            Verify OTP &amp; Complete Registration
          </button>
        </form>
      )}

      {/* TAB 4: MERIT LIST & DIGITAL CERTIFICATES */}
      {subTab === 'merit' && overview && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
                <th className="py-2 px-2 font-bold">Rank</th>
                <th className="py-2 px-2 font-bold">Student</th>
                <th className="py-2 px-2 font-bold">Score</th>
                <th className="py-2 px-2 font-bold">Scholarship Slab</th>
                <th className="py-2 px-2 font-bold">Certificate Code</th>
                <th className="py-2 px-2 text-right font-bold">Certificate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {overview.attempts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No completed attempts yet. Launch the Online Test Runner to generate merit results and digital certificates.
                  </td>
                </tr>
              ) : (
                overview.attempts.map((a, idx) => (
                  <tr key={a.id}>
                    <td className="py-2 px-2 font-mono font-extrabold text-[#142B46]">#{idx + 1}</td>
                    <td className="py-2 px-2 font-bold text-slate-900">
                      {a.studentName} ({a.classLevel})
                    </td>
                    <td className="py-2 px-2 font-mono font-bold">
                      {a.rawScore}/{a.maxScore} ({a.percentage}%)
                    </td>
                    <td className="py-2 px-2">
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        {a.scholarshipSlabLabel} ({a.scholarshipPctAwarded}%)
                      </span>
                    </td>
                    <td className="py-2 px-2 font-mono text-[11px] text-slate-600">{a.certificateCode}</td>
                    <td className="py-2 px-2 text-right">
                      <button
                        type="button"
                        onClick={() => handlePrintCertificate(a)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2 py-1 text-[11px] font-semibold hover:bg-slate-50"
                      >
                        <Printer className="h-3 w-3" />
                        Print
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
