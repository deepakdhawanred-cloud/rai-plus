import React, { useMemo, useState } from 'react';
import { ShieldAlert, Stethoscope } from 'lucide-react';
import type { WorkspaceData } from '../../types/workspace';
import {
  CLINICAL_SPECIALIST_ROLES,
  MANAGEMENT_ROLES,
} from '../../utils/clinicalCareEngine';
import { ClinicalScreeningAndPathways } from './ClinicalScreeningAndPathways';
import { ClinicalSpeechAndFluency } from './ClinicalSpeechAndFluency';
import { ClinicalTherapyWorkspaceAndPractice } from './ClinicalTherapyWorkspaceAndPractice';
import { ClinicalReportsAndGovernance } from './ClinicalReportsAndGovernance';

interface ClinicalCareCenterModuleProps {
  data: WorkspaceData;
  token: string;
  onRefresh: () => Promise<void>;
}

type ClinicalSubTab =
  | 'dashboard'
  | 'screening'
  | 'pathways'
  | 'speech_articulation'
  | 'fluency_stammering'
  | 'plans_and_daily'
  | 'audio_studio'
  | 'parent_home'
  | 'reports'
  | 'governance';

export const ClinicalCareCenterModule: React.FC<ClinicalCareCenterModuleProps> = ({
  data,
  token,
  onRefresh,
}) => {
  const role = data.user.role;
  const isSpecialist = CLINICAL_SPECIALIST_ROLES.includes(role);
  const isManagement = MANAGEMENT_ROLES.includes(role);
  const isParent = role === 'parent';
  const isStudent = role === 'student';
  const isTeacher = role === 'teacher';

  const allowedTabs = useMemo<Array<{ id: ClinicalSubTab; label: string }>>(() => {
    if (isStudent) {
      return [{ id: 'parent_home', label: 'My Approved Practice Activities' }];
    }
    if (isParent) {
      return [
        { id: 'parent_home', label: 'Parent Home Practice' },
        { id: 'screening', label: 'Parent Questionnaires & History' },
        { id: 'reports', label: 'Approved Reports' },
        { id: 'governance', label: 'Consent & Privacy' },
      ];
    }
    if (isTeacher) {
      return [
        { id: 'screening', label: 'Teacher Observations & Classroom Guidance' },
        { id: 'plans_and_daily', label: 'Authorised Classroom Support Plans' },
        { id: 'reports', label: 'Authorised Classroom Summaries' },
      ];
    }
    if (isManagement) {
      return [
        { id: 'dashboard', label: 'Service Utilisation & Caseload' },
        { id: 'screening', label: 'Screening Workflows' },
        { id: 'plans_and_daily', label: 'Active Therapy Plans' },
        { id: 'reports', label: 'Authorised Reports' },
        { id: 'governance', label: 'Consent, Credentials & Audit' },
      ];
    }
    // Credentialed Clinical Specialists
    return [
      { id: 'dashboard', label: 'Specialist Dashboard' },
      { id: 'screening', label: 'Screening Centre' },
      { id: 'pathways', label: 'Assessment Pathways' },
      { id: 'speech_articulation', label: 'Speech Therapy Engine' },
      { id: 'fluency_stammering', label: 'Fluency & Stammering' },
      { id: 'plans_and_daily', label: 'Therapy Plans & Daily Workspace' },
      { id: 'audio_studio', label: 'Audio Practice Review' },
      { id: 'parent_home', label: 'Parent Home Preview' },
      { id: 'reports', label: 'Clinical Reports' },
      { id: 'governance', label: 'Consent & Governance' },
    ];
  }, [isStudent, isParent, isTeacher, isManagement]);

  const [activeTab, setActiveTab] = useState<ClinicalSubTab>(allowedTabs[0]?.id || 'dashboard');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(() => {
    const clinicalFirst = data.clinicalCare?.screeningCases?.[0]?.studentId;
    if (clinicalFirst && data.students.some((s) => s.id === clinicalFirst)) {
      return clinicalFirst;
    }
    return data.students[0]?.id || '';
  });

  const effectiveTab = allowedTabs.some((t) => t.id === activeTab) ? activeTab : allowedTabs[0].id;

  return (
    <div className="space-y-6" data-testid="clinical-care-center-module">
      {/* Header & Student Focus Selector */}
      <div className="rounded-2xl border border-[#E6DAC3] bg-white overflow-hidden shadow-xs">
        <div className="rai-exec-banner px-5 py-4 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Stethoscope className="h-5 w-5 text-[#F3D892]" />
              <h1 className="font-display text-lg font-extrabold text-white tracking-tight">
                Rai Plus Clinical &amp; Developmental Care 360°
              </h1>
              <span className="rounded-full border border-rose-300/40 bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-bold text-rose-100">
                DPDP &amp; RCI Ethical Isolation Active
              </span>
            </div>
            <p className="text-xs text-[#CBD5E1]">
              Developmental screening, specialist assessment pathways, individualised multilingual speech &amp; fluency therapy, and confidential clinical governance.
            </p>
          </div>

          {data.students.length > 0 && (
            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="clinical-student-select" className="text-xs font-semibold text-[#F3D892] whitespace-nowrap">
                Student Profile:
              </label>
              <select
                id="clinical-student-select"
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="rounded-lg border border-[#D6B66D]/50 bg-[#0B192B] px-3 py-2 text-xs font-semibold text-white max-w-xs"
              >
                {data.students.map((stu) => (
                  <option key={stu.id} value={stu.id}>
                    {stu.name} · {stu.classSection} ({stu.admissionNo})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5 space-y-3.5">
        {/* Clinical Boundary Banner */}
        <div className="rounded-xl border border-[#E6DAC3] bg-[#FAF5EC] px-4 py-2.5 flex items-start gap-2.5 text-xs text-[#334155]">
          <ShieldAlert className="h-4 w-4 text-[#8A6820] shrink-0 mt-0.5" />
          <span>
            <span className="font-bold text-[#0B192B]">Clinical Responsibility Boundary:</span>{' '}
            This platform supports structured developmental screening, professional documentation, specialist referrals, and approved intervention plans. It never independently diagnoses autism, ADHD, Down syndrome, or any clinical disorder. Only qualified professionals within their scope of practice (e.g., RCI-registered specialists) may enter clinical diagnoses or approve therapy plans.
          </span>
        </div>

        {/* Sub-Navigation */}
        <div className="flex flex-wrap gap-1 rounded-xl border border-[#E6DAC3] bg-[#F5EFE4] p-1">
          {allowedTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                effectiveTab === tab.id
                  ? 'bg-[#0B192B] text-[#F3D892] shadow-xs'
                  : 'text-[#334155] hover:text-[#0B192B] hover:bg-white/70'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        </div>
      </div>

      {/* Active Panel */}
      {effectiveTab === 'dashboard' && (
        <ClinicalReportsAndGovernance
          data={data}
          token={token}
          selectedStudentId={selectedStudentId}
          onSelectStudent={setSelectedStudentId}
          onRefresh={onRefresh}
          mode="dashboard"
        />
      )}
      {effectiveTab === 'screening' && (
        <ClinicalScreeningAndPathways
          data={data}
          token={token}
          selectedStudentId={selectedStudentId}
          onRefresh={onRefresh}
          mode="screening"
        />
      )}
      {effectiveTab === 'pathways' && isSpecialist && (
        <ClinicalScreeningAndPathways
          data={data}
          token={token}
          selectedStudentId={selectedStudentId}
          onRefresh={onRefresh}
          mode="pathways"
        />
      )}
      {effectiveTab === 'speech_articulation' && (
        <ClinicalSpeechAndFluency
          data={data}
          token={token}
          selectedStudentId={selectedStudentId}
          onRefresh={onRefresh}
          mode="speech_articulation"
        />
      )}
      {effectiveTab === 'fluency_stammering' && (
        <ClinicalSpeechAndFluency
          data={data}
          token={token}
          selectedStudentId={selectedStudentId}
          onRefresh={onRefresh}
          mode="fluency_stammering"
        />
      )}
      {effectiveTab === 'plans_and_daily' && (
        <ClinicalTherapyWorkspaceAndPractice
          data={data}
          token={token}
          selectedStudentId={selectedStudentId}
          onRefresh={onRefresh}
          mode="plans_and_daily"
        />
      )}
      {effectiveTab === 'audio_studio' && (
        <ClinicalTherapyWorkspaceAndPractice
          data={data}
          token={token}
          selectedStudentId={selectedStudentId}
          onRefresh={onRefresh}
          mode="audio_studio"
        />
      )}
      {effectiveTab === 'parent_home' && (
        <ClinicalTherapyWorkspaceAndPractice
          data={data}
          token={token}
          selectedStudentId={selectedStudentId}
          onRefresh={onRefresh}
          mode="parent_home"
        />
      )}
      {effectiveTab === 'reports' && (
        <ClinicalReportsAndGovernance
          data={data}
          token={token}
          selectedStudentId={selectedStudentId}
          onSelectStudent={setSelectedStudentId}
          onRefresh={onRefresh}
          mode="reports"
        />
      )}
      {effectiveTab === 'governance' && (
        <ClinicalReportsAndGovernance
          data={data}
          token={token}
          selectedStudentId={selectedStudentId}
          onSelectStudent={setSelectedStudentId}
          onRefresh={onRefresh}
          mode="governance"
        />
      )}
    </div>
  );
};
