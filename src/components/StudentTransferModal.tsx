import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRightLeft, Award, BookOpenCheck, CheckCircle2, X } from 'lucide-react';
import type { StudentRecord, StudentTransferType } from '../types';
import { apiRequest } from '../utils/api';

interface StudentTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: StudentRecord;
  existingClasses: string[];
  token: string;
  onTransferred: () => Promise<void>;
}

const BRIDGE_CLASS_PRESETS = [
  'Bridge Class (Foundational · Cl. 1–5)',
  'Bridge Class (Middle · Cl. 6–8)',
  'Bridge Class (Secondary · Cl. 9–10)',
  'Bridge Class (Senior · Cl. 11–12)',
];

function suggestNextClass(current: string): string {
  const clean = current.trim();
  if (/^nursery$/i.test(clean)) return 'LKG';
  if (/^lkg$/i.test(clean)) return 'UKG';
  if (/^ukg$/i.test(clean)) return '1-A';
  const m = clean.match(/^(\d{1,2})([-\s]?.*)?$/);
  if (m) {
    const num = Number(m[1]);
    const suffix = (m[2] || '-A').trim();
    if (num >= 1 && num < 10) return `${num + 1}${suffix.startsWith('-') ? suffix : `-${suffix || 'A'}`}`;
    if (num === 10) return '11-Science';
    if (num === 11) return `12${suffix.startsWith('-') ? suffix : `-${suffix || 'Arts'}`}`;
  }
  return clean;
}

function suggestSiblingSection(current: string): string {
  const m = current.trim().match(/^(\d{1,2})-([A-Z])$/i);
  if (m) {
    const nextSec = m[2].toUpperCase() === 'A' ? 'B' : m[2].toUpperCase() === 'B' ? 'C' : 'A';
    return `${m[1]}-${nextSec}`;
  }
  return current;
}

export const StudentTransferModal: React.FC<StudentTransferModalProps> = ({
  isOpen,
  onClose,
  student,
  existingClasses,
  token,
  onTransferred,
}) => {
  const [transferType, setTransferType] = useState<StudentTransferType>('section_shift');
  const [targetClassSection, setTargetClassSection] = useState('');
  const [newRollNo, setNewRollNo] = useState(student.rollNo);
  const [stream, setStream] = useState(student.stream || '');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setSuccess(null);
    setNewRollNo(student.rollNo);
    setStream(student.stream || '');
    setReason('');
    setTransferType('section_shift');
    setTargetClassSection(suggestSiblingSection(student.classSection));
  }, [isOpen, student]);

  const quickSuggestions = useMemo(() => {
    if (transferType === 'bridge_class') return BRIDGE_CLASS_PRESETS;
    if (transferType === 'promote_next_class') {
      const next = suggestNextClass(student.classSection);
      const seniorChoices = next.startsWith('11-')
        ? ['11-Science', '11-Commerce', '11-Arts']
        : [next];
      return Array.from(new Set([...seniorChoices, ...existingClasses.filter((c) => c !== student.classSection)])).slice(0, 8);
    }
    return Array.from(
      new Set([
        suggestSiblingSection(student.classSection),
        ...existingClasses.filter((c) => c !== student.classSection),
      ]),
    ).slice(0, 8);
  }, [transferType, student.classSection, existingClasses]);

  if (!isOpen) return null;

  function handleSelectType(nextType: StudentTransferType) {
    setTransferType(nextType);
    if (nextType === 'section_shift') {
      setTargetClassSection(suggestSiblingSection(student.classSection));
    } else if (nextType === 'promote_next_class') {
      setTargetClassSection(suggestNextClass(student.classSection));
    } else {
      setTargetClassSection(BRIDGE_CLASS_PRESETS[0]);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!targetClassSection.trim()) {
      setError('Please enter or pick a target class / section.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await apiRequest(
        `/api/students/${encodeURIComponent(student.id)}/transfer`,
        {
          method: 'POST',
          body: JSON.stringify({
            transferType,
            targetClassSection: targetClassSection.trim(),
            newRollNo: newRollNo.trim() || undefined,
            stream: stream.trim() || undefined,
            reason: reason.trim() || undefined,
          }),
        },
        token,
      );
      setSuccess(`${student.name} moved from ${student.classSection} → ${targetClassSection.trim()}.`);
      await onTransferred();
      window.setTimeout(() => onClose(), 850);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete student transfer.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      data-testid="student-transfer-modal"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4 text-xs"
      >
        <div className="flex items-start justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-display text-base font-bold text-[#142B46]">
              Shift Section · Promote Class · Bridge Class
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {student.name} ({student.admissionNo}) · Currently in <strong>Class {student.classSection}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3 Action Mode Cards */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              ['section_shift', 'Shift Section', 'Same grade, new section', ArrowRightLeft],
              ['promote_next_class', 'Promote Class', 'Move to next grade', Award],
              ['bridge_class', 'Bridge Class', 'Remedial / readiness batch', BookOpenCheck],
            ] as const
          ).map(([key, label, hint, Icon]) => {
            const active = transferType === key;
            return (
              <button
                key={key}
                type="button"
                data-testid={`transfer-mode-${key}`}
                onClick={() => handleSelectType(key)}
                className={`rounded-xl border p-2.5 text-left transition-all ${
                  active
                    ? 'border-[#142B46] bg-[#142B46] text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 mb-1" />
                <p className="font-bold text-[11px] leading-tight">{label}</p>
                <p className={`text-[10px] mt-0.5 ${active ? 'text-slate-200' : 'text-slate-500'}`}>
                  {hint}
                </p>
              </button>
            );
          })}
        </div>

        {error && (
          <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700 font-semibold">
            {error}
          </div>
        )}
        {success && (
          <div role="status" className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-800 font-semibold">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <div className="space-y-2.5">
          <label className="block font-bold text-slate-700">
            Target Class / Section *
            <input
              type="text"
              required
              data-testid="transfer-target-class-input"
              value={targetClassSection}
              onChange={(e) => setTargetClassSection(e.target.value)}
              placeholder="e.g., 3-B, 10-A, Bridge Class (Foundational)"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
            />
          </label>

          <div className="flex flex-wrap gap-1.5">
            {quickSuggestions.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setTargetClassSection(opt)}
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors ${
                  targetClassSection === opt
                    ? 'bg-blue-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="block font-bold text-slate-700">
              Updated Roll No. (Optional)
              <input
                type="text"
                value={newRollNo}
                onChange={(e) => setNewRollNo(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs"
              />
            </label>
            <label className="block font-bold text-slate-700">
              Stream (For Class 11–12)
              <input
                type="text"
                value={stream}
                onChange={(e) => setStream(e.target.value)}
                placeholder="Science / Commerce / Arts"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
            </label>
          </div>

          <label className="block font-bold text-slate-700">
            Reason / Academic Note (Optional)
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Mid-term foundation bridge support / Annual promotion 2026-27"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 font-bold text-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            data-testid="confirm-student-transfer-btn"
            className="rounded-lg bg-[#142B46] px-4 py-2 font-bold text-white hover:bg-[#1E3B5C] disabled:opacity-50"
          >
            {saving ? 'Updating…' : 'Confirm Student Transfer'}
          </button>
        </div>
      </form>
    </div>
  );
};
