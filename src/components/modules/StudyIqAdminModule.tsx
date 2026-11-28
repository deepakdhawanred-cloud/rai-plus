import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Brain,
  CheckCircle2,
  Edit3,
  Plus,
  RefreshCw,
  Save,
  Settings2,
  ShieldCheck,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Users,
} from 'lucide-react';
import type {
  StudyIqAdminConfig,
  StudyIqExamCategory,
  StudyIqExamConfig,
  StudyIqLeadRecord,
} from '../../types/studyIq';
import { apiRequest } from '../../utils/api';

interface StudyIqAdminModuleProps {
  token: string;
  onRefresh?: () => Promise<void>;
}

interface AdminOverviewPayload {
  exams: StudyIqExamConfig[];
  config: StudyIqAdminConfig;
  analytics: {
    totalPlansGenerated: number;
    totalSavedPlans: number;
    totalRegisteredStudents: number;
    premiumStudentsCount: number;
    totalConsentedLeads: number;
    lastGeneratedAt: string | null;
    popularExams: Array<{
      examId: string;
      examName: string;
      slug: string;
      category: string;
      plansGenerated: number;
      savedPlans: number;
      active: boolean;
    }>;
  };
  accounts: Array<{
    id: string;
    name: string;
    email: string;
    phone: string;
    classOrStage: string;
    city: string;
    tier: 'free' | 'premium';
    createdAt: string;
  }>;
  leads: StudyIqLeadRecord[];
}

const CATEGORIES: StudyIqExamCategory[] = [
  'Engineering',
  'Medical',
  'Defence',
  'Government & Civil Services',
  'University & Law',
  'Commerce & Professional',
  'School Entrance & Olympiads',
  'Board & School Academics',
  'General Daily Routine',
];

export const StudyIqAdminModule: React.FC<StudyIqAdminModuleProps> = ({ token }) => {
  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [subTab, setSubTab] = useState<'analytics' | 'exams' | 'config'>('analytics');
  const [busy, setBusy] = useState(false);

  // New Exam Builder state
  const [newName, setNewName] = useState('');
  const [newShortName, setNewShortName] = useState('');
  const [newCategory, setNewCategory] = useState<StudyIqExamCategory>('Government & Civil Services');
  const [newAuthority, setNewAuthority] = useState('');
  const [newYear, setNewYear] = useState(2027);
  const [newExamDate, setNewExamDate] = useState('2027-06-15');
  const [newMaxScore, setNewMaxScore] = useState(200);
  const [newSyllabusVersion, setNewSyllabusVersion] = useState('2027-v1');
  const [newSubjectsCsv, setNewSubjectsCsv] = useState('Quantitative Aptitude, Reasoning, General Awareness');

  // Exam Inline Editor
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editSyllabusVersion, setEditSyllabusVersion] = useState('');
  const [editExamYear, setEditExamYear] = useState(2027);

  // Config Editor State
  const [cfgDraft, setCfgDraft] = useState<StudyIqAdminConfig | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<AdminOverviewPayload>('/api/admin/study-iq/overview', {}, token || undefined);
      setOverview(res);
      setCfgDraft(res.config);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load StudyIQ management overview.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice((c) => (c === msg ? null : c)), 4000);
  };

  async function handleCreateExam(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const subjectNames = newSubjectsCsv
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const subjects = subjectNames.map((name, idx) => ({
        id: `sub-${idx + 1}`,
        name,
        weightagePct: Math.round(100 / Math.max(1, subjectNames.length)),
        recommendedDailySharePct: Math.round(100 / Math.max(1, subjectNames.length)),
        focusStyle: 'Verified syllabus concept clarity, practice drills & 1-4-7-15-30 revision',
      }));
      await apiRequest(
        '/api/admin/study-iq/exams',
        {
          method: 'POST',
          body: JSON.stringify({
            name: newName.trim(),
            shortName: newShortName.trim() || newName.trim().slice(0, 18),
            category: newCategory,
            officialAuthority: newAuthority.trim() || 'Official Examination Authority',
            examYear: newYear,
            examDate: newExamDate,
            maxScore: newMaxScore,
            syllabusVersion: newSyllabusVersion.trim() || `${newYear}-v1`,
            subjects,
          }),
        },
        token || undefined,
      );
      setNewName('');
      setNewShortName('');
      setNewAuthority('');
      flashNotice('New StudyIQ examination added and immediately live on the public planner!');
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create examination.');
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleExamActive(exam: StudyIqExamConfig) {
    setBusy(true);
    try {
      await apiRequest(
        `/api/admin/study-iq/exams/${exam.id}`,
        { method: 'PATCH', body: JSON.stringify({ active: !exam.active }) },
        token || undefined,
      );
      flashNotice(`${exam.name} is now ${!exam.active ? 'ACTIVE' : 'INACTIVE'} on the public website.`);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update exam status.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveExamInline(examId: string) {
    setBusy(true);
    try {
      await apiRequest(
        `/api/admin/study-iq/exams/${examId}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            examDate: editDate,
            syllabusVersion: editSyllabusVersion,
            examYear: editExamYear,
          }),
        },
        token || undefined,
      );
      setEditingExamId(null);
      flashNotice('Exam date & syllabus version updated.');
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save exam edits.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveConfig(e: React.FormEvent) {
    e.preventDefault();
    if (!cfgDraft) return;
    setBusy(true);
    try {
      await apiRequest(
        '/api/admin/study-iq/config',
        { method: 'PATCH', body: JSON.stringify(cfgDraft) },
        token || undefined,
      );
      flashNotice('StudyIQ freemium limits & AI prompt rules saved!');
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save configuration.');
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleAccountTier(accountId: string, currentTier: 'free' | 'premium') {
    setBusy(true);
    try {
      const nextTier = currentTier === 'premium' ? 'free' : 'premium';
      await apiRequest(
        `/api/admin/study-iq/accounts/${accountId}/tier`,
        { method: 'PATCH', body: JSON.stringify({ tier: nextTier }) },
        token || undefined,
      );
      flashNotice(`Account updated to ${nextTier.toUpperCase()}.`);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update student tier.');
    } finally {
      setBusy(false);
    }
  }

  if (loading && !overview) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
        Loading StudyIQ AI Planner Management Console...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#142B46] to-[#1F3F66] p-6 text-white flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D6B66D]/20 px-3 py-0.5 text-[11px] font-bold text-[#F3D892]">
            <Brain className="h-3.5 w-3.5" />
            <span>Rai Plus StudyIQ · Public EdTech SaaS Control Panel</span>
          </div>
          <h2 className="font-display text-2xl font-extrabold">Study Planner Management</h2>
          <p className="text-xs text-slate-200">
            Manage verified examinations, syllabus versions, freemium limits, AI prompt rules, student registrations &amp; consented leads.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/study-planner"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-[#D6B66D] px-3.5 py-2 text-xs font-extrabold text-[#142B46] hover:bg-[#E6C97F]"
          >
            Open Live Public StudyIQ ↗
          </a>
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-900">
          {error}
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'analytics', label: 'Usage Analytics, Students & Leads', icon: BarChart3 },
          { id: 'exams', label: `Exam & Syllabus Catalog (${overview?.exams.length ?? 0})`, icon: BookOpen },
          { id: 'config', label: 'Freemium Limits & AI Prompt Rules', icon: Settings2 },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as typeof subTab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
                subTab === t.id
                  ? 'bg-[#142B46] text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ANALYTICS, REGISTERED ACCOUNTS & CONSENTED LEADS */}
      {subTab === 'analytics' && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-[11px] font-bold text-slate-500 uppercase">Total Plans Generated</p>
              <p className="text-2xl font-extrabold text-[#142B46] mt-1">{overview.analytics.totalPlansGenerated}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-[11px] font-bold text-slate-500 uppercase">Saved Student Plans</p>
              <p className="text-2xl font-extrabold text-[#142B46] mt-1">{overview.analytics.totalSavedPlans}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-[11px] font-bold text-slate-500 uppercase">Registered Students</p>
              <p className="text-2xl font-extrabold text-blue-900 mt-1">{overview.analytics.totalRegisteredStudents}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-[11px] font-bold text-slate-500 uppercase">StudyIQ Pro Users</p>
              <p className="text-2xl font-extrabold text-amber-700 mt-1">{overview.analytics.premiumStudentsCount}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 col-span-2 lg:col-span-1">
              <p className="text-[11px] font-bold text-slate-500 uppercase">Consented Leads</p>
              <p className="text-2xl font-extrabold text-emerald-700 mt-1">{overview.analytics.totalConsentedLeads}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Popular Examinations Demand */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-[#142B46]">Popular Examinations &amp; Demand</h3>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {overview.analytics.popularExams.slice(0, 10).map((ex) => (
                  <div key={ex.examId} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{ex.examName}</p>
                      <p className="text-[10px] text-slate-500">{ex.category} · /study-planner/{ex.slug}</p>
                    </div>
                    <div className="text-right font-mono">
                      <p className="font-extrabold text-[#142B46]">{ex.plansGenerated} previews</p>
                      <p className="text-[10px] text-emerald-700">{ex.savedPlans} saved</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Standalone StudyIQ Accounts (Tier Management) */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-[#142B46] flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-800" />
                Registered StudyIQ Student Accounts
              </h3>
              {overview.accounts.length === 0 ? (
                <p className="text-xs text-slate-500">No standalone StudyIQ accounts registered yet.</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {overview.accounts.map((acc) => (
                    <div key={acc.id} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-bold text-slate-900">{acc.name} ({acc.classOrStage})</p>
                        <p className="text-[11px] text-slate-500">{acc.email} · {acc.city}</p>
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleToggleAccountTier(acc.id, acc.tier)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                          acc.tier === 'premium'
                            ? 'bg-amber-100 text-amber-950 border border-amber-300'
                            : 'bg-slate-100 text-slate-700 hover:bg-blue-50'
                        }`}
                      >
                        {acc.tier === 'premium' ? 'Pro (Switch to Free)' : 'Free (Upgrade to Pro)'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Deduplicated Consented Leads */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-[#142B46]">
              Consented StudyIQ Leads &amp; Counselling Enquiries (Deduplicated)
            </h3>
            {overview.leads.length === 0 ? (
              <p className="text-xs text-slate-500">No consented StudyIQ enquiries submitted yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-bold">
                    <tr>
                      <th className="p-2.5">Student / Parent</th>
                      <th className="p-2.5">Exam &amp; Year</th>
                      <th className="p-2.5">Intent</th>
                      <th className="p-2.5">Contact</th>
                      <th className="p-2.5">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {overview.leads.map((l) => (
                      <tr key={l.id}>
                        <td className="p-2.5 font-bold text-slate-900">{l.name}</td>
                        <td className="p-2.5">{l.examName} ({l.targetYear})</td>
                        <td className="p-2.5">
                          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-900">
                            {l.intent}
                          </span>
                        </td>
                        <td className="p-2.5 text-slate-600">{l.phone || l.email}</td>
                        <td className="p-2.5 text-slate-600 max-w-xs truncate">{l.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: EXAM & SYLLABUS MANAGER */}
      {subTab === 'exams' && overview && (
        <div className="space-y-6">
          {/* Add New Exam Form */}
          <form onSubmit={handleCreateExam} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h3 className="font-display text-base font-bold text-[#142B46] flex items-center gap-2">
              <Plus className="h-4 w-4 text-blue-800" />
              Add New Examination Dynamically (No Code Changes)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Examination Name (e.g., GATE CSE / CDS)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={newShortName}
                onChange={(e) => setNewShortName(e.target.value)}
                placeholder="Short Name (e.g., GATE)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as StudyIqExamCategory)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="text"
                value={newAuthority}
                onChange={(e) => setNewAuthority(e.target.value)}
                placeholder="Official Authority (e.g., IIT / UPSC)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="number"
                value={newYear}
                onChange={(e) => setNewYear(Number(e.target.value))}
                placeholder="Exam Year"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="date"
                value={newExamDate}
                onChange={(e) => setNewExamDate(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="number"
                value={newMaxScore}
                onChange={(e) => setNewMaxScore(Number(e.target.value))}
                placeholder="Max Score"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={newSyllabusVersion}
                onChange={(e) => setNewSyllabusVersion(e.target.value)}
                placeholder="Syllabus Version (e.g., 2027-v1)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={newSubjectsCsv}
                onChange={(e) => setNewSubjectsCsv(e.target.value)}
                placeholder="Subjects (comma-separated)"
                className="sm:col-span-2 lg:col-span-3 rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-[#142B46] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E3B5C] disabled:opacity-50"
              >
                Add Exam to Public StudyIQ
              </button>
            </div>
          </form>

          {/* Existing Exams Table */}
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold">
                  <tr>
                    <th className="p-3">Exam &amp; Route</th>
                    <th className="p-3">Category / Authority</th>
                    <th className="p-3">Syllabus Version</th>
                    <th className="p-3">Exam Date</th>
                    <th className="p-3">Subjects</th>
                    <th className="p-3">Status / Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {overview.exams.map((ex) => {
                    const isEditing = editingExamId === ex.id;
                    return (
                      <tr key={ex.id} className="hover:bg-slate-50/60">
                        <td className="p-3">
                          <p className="font-bold text-slate-900">{ex.name}</p>
                          <p className="text-[10px] font-mono text-blue-800">/study-planner/{ex.slug}</p>
                        </td>
                        <td className="p-3">
                          <p className="font-semibold text-slate-800">{ex.category}</p>
                          <p className="text-[10px] text-slate-500">{ex.officialAuthority}</p>
                        </td>
                        <td className="p-3">
                          {isEditing ? (
                            <div className="space-y-1">
                              <input
                                type="text"
                                value={editSyllabusVersion}
                                onChange={(e) => setEditSyllabusVersion(e.target.value)}
                                className="w-40 rounded border border-slate-300 px-2 py-1 text-xs"
                              />
                              <input
                                type="number"
                                value={editExamYear}
                                onChange={(e) => setEditExamYear(Number(e.target.value))}
                                className="w-24 rounded border border-slate-300 px-2 py-1 text-xs"
                              />
                            </div>
                          ) : (
                            <>
                              <p className="font-semibold">{ex.syllabusVersion}</p>
                              <p className="text-[10px] text-slate-500">Year {ex.examYear} · Max {ex.maxScore}</p>
                            </>
                          )}
                        </td>
                        <td className="p-3 font-mono">
                          {isEditing ? (
                            <input
                              type="date"
                              value={editDate}
                              onChange={(e) => setEditDate(e.target.value)}
                              className="rounded border border-slate-300 px-2 py-1 text-xs"
                            />
                          ) : (
                            ex.examDate
                          )}
                        </td>
                        <td className="p-3 text-[11px] text-slate-600">
                          {ex.subjects.map((s) => s.name).join(', ')}
                        </td>
                        <td className="p-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleToggleExamActive(ex)}
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold ${
                                ex.active
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {ex.active ? <ToggleRight className="h-3.5 w-3.5" /> : <ToggleLeft className="h-3.5 w-3.5" />}
                              {ex.active ? 'Active' : 'Inactive'}
                            </button>
                            {isEditing ? (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void handleSaveExamInline(ex.id)}
                                className="rounded-md bg-[#142B46] px-2.5 py-1 text-[10px] font-bold text-white"
                              >
                                Save
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingExamId(ex.id);
                                  setEditDate(ex.examDate);
                                  setEditSyllabusVersion(ex.syllabusVersion);
                                  setEditExamYear(ex.examYear);
                                }}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-100"
                              >
                                <Edit3 className="h-3 w-3" />
                                Edit
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FREEMIUM LIMITS & AI PROMPT INSTRUCTIONS */}
      {subTab === 'config' && cfgDraft && (
        <form onSubmit={handleSaveConfig} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3 rounded-xl border border-slate-200 p-4">
              <h3 className="font-display text-sm font-bold text-[#142B46]">Free Student Tier Limits</h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Max Saved Plans</span>
                  <input
                    type="number"
                    min={1}
                    value={cfgDraft.freeTierLimits.maxSavedPlans}
                    onChange={(e) =>
                      setCfgDraft({
                        ...cfgDraft,
                        freeTierLimits: { ...cfgDraft.freeTierLimits, maxSavedPlans: Number(e.target.value) },
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold text-slate-700">Adaptive Replans / Mo</span>
                  <input
                    type="number"
                    min={0}
                    value={cfgDraft.freeTierLimits.maxAdaptiveReplansPerMonth}
                    onChange={(e) =>
                      setCfgDraft({
                        ...cfgDraft,
                        freeTierLimits: {
                          ...cfgDraft.freeTierLimits,
                          maxAdaptiveReplansPerMonth: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                  />
                </label>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={cfgDraft.freeTierLimits.parentDashboardEnabled}
                  onChange={(e) =>
                    setCfgDraft({
                      ...cfgDraft,
                      freeTierLimits: { ...cfgDraft.freeTierLimits, parentDashboardEnabled: e.target.checked },
                    })
                  }
                />
                Allow Permission-Based Parent Dashboard on Free Tier
              </label>
            </div>

            <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/40 p-4">
              <h3 className="font-display text-sm font-bold text-[#142B46]">
                Configurable StudyIQ Pro Offer (No Hardcoded Prices)
              </h3>
              <label className="block space-y-1 text-xs">
                <span className="font-bold text-slate-700">Pro Plan Headline / Label</span>
                <input
                  type="text"
                  value={cfgDraft.premiumOfferLabel}
                  onChange={(e) => setCfgDraft({ ...cfgDraft, premiumOfferLabel: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                />
              </label>
              <label className="block space-y-1 text-xs">
                <span className="font-bold text-slate-700">Pro Subtext / Commercial Messaging</span>
                <input
                  type="text"
                  value={cfgDraft.premiumOfferSubtext}
                  onChange={(e) => setCfgDraft({ ...cfgDraft, premiumOfferSubtext: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                />
              </label>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-[#142B46] flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                Versioned AI Planning Rules &amp; Anti-Burnout Guard
              </h3>
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-slate-600">Prompt Version:</span>
                <input
                  type="text"
                  value={cfgDraft.promptVersion}
                  onChange={(e) => setCfgDraft({ ...cfgDraft, promptVersion: e.target.value })}
                  className="w-32 rounded border border-slate-300 px-2 py-1 font-mono"
                />
              </div>
            </div>
            <textarea
              rows={4}
              value={cfgDraft.aiPromptSystemInstructions}
              onChange={(e) => setCfgDraft({ ...cfgDraft, aiPromptSystemInstructions: e.target.value })}
              className="w-full rounded-lg border border-slate-300 p-3 text-xs leading-relaxed"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <span>Anti-Burnout Catch-Up Cap (extra mins/day):</span>
                <input
                  type="number"
                  min={15}
                  max={45}
                  value={cfgDraft.antiBurnoutMaxExtraMinutes}
                  onChange={(e) =>
                    setCfgDraft({ ...cfgDraft, antiBurnoutMaxExtraMinutes: Number(e.target.value) })
                  }
                  className="w-20 rounded border border-slate-300 px-2 py-1"
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#142B46] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1E3B5C] disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                Save StudyIQ Rules &amp; Limits
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};
