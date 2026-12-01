import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Flag,
  MessageSquarePlus,
  Send,
  X,
} from 'lucide-react';
import type {
  ContentEditIssueType,
  ContentEditQueryRecord,
  ContentEditQueryStatus,
} from '../../types';
import { apiRequest } from '../../utils/api';

export interface ContentQueryContext {
  classLevel: string;
  subject: string;
  chapterId?: string;
  chapterTitle: string;
  pageSurface: ContentEditQueryRecord['pageSurface'];
}

interface RaiseContentQueryModalProps {
  isOpen: boolean;
  onClose: () => void;
  context: ContentQueryContext;
  onSubmitted: (created: ContentEditQueryRecord) => void;
}

const ISSUE_TYPES: ContentEditIssueType[] = [
  'Typo / Spelling Error',
  'Factual / Formula Correction',
  'Diagram / Visual Update',
  'Missing Content / Question',
  'Hindi / Translation Fix',
  'Broken Animation / Layout',
  'Other',
];

export const RaiseContentQueryModal: React.FC<RaiseContentQueryModalProps> = ({
  isOpen,
  onClose,
  context,
  onSubmitted,
}) => {
  const [issueType, setIssueType] = useState<ContentEditIssueType>('Factual / Formula Correction');
  const [priority, setPriority] = useState<'Normal' | 'High' | 'Urgent'>('Normal');
  const [pageReference, setPageReference] = useState('');
  const [description, setDescription] = useState('');
  const [suggestedEdit, setSuggestedEdit] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setDone(false);
    setPageReference('');
    setDescription('');
    setSuggestedEdit('');
    setPriority('Normal');
  }, [isOpen, context.chapterTitle, context.pageSurface]);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (description.trim().length < 5) {
      setError('Please describe what needs to be edited (at least 5 characters).');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest<{ query: ContentEditQueryRecord }>(
        '/api/learning-portal/content-queries',
        {
          method: 'POST',
          body: JSON.stringify({
            classLevel: context.classLevel,
            subject: context.subject,
            chapterId: context.chapterId,
            chapterTitle: context.chapterTitle,
            pageSurface: context.pageSurface,
            pageReference: pageReference.trim() || `${context.pageSurface} · ${context.chapterTitle}`,
            issueType,
            priority,
            description: description.trim(),
            suggestedEdit: suggestedEdit.trim() || undefined,
          }),
        },
      );
      setDone(true);
      onSubmitted(res.query);
      setTimeout(() => {
        onClose();
      }, 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit content edit query.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="raise-content-query-heading"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#142B46] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/20 text-amber-200">
              <MessageSquarePlus className="h-4 w-4" />
            </div>
            <div>
              <h3 id="raise-content-query-heading" className="text-sm font-bold">
                Raise Content Edit Query
              </h3>
              <p className="text-[11px] text-slate-300">
                Report any correction, typo, formula fix, or visual update on this page
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Auto-detected Page Context Banner */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-[#142B46] px-2 py-0.5 text-[10px] font-bold text-white">
                Class {context.classLevel}
              </span>
              <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-900">
                {context.subject}
              </span>
              <span className="rounded-md bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-900">
                {context.pageSurface}
              </span>
            </div>
            <p className="font-semibold text-slate-800 truncate">{context.chapterTitle}</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {done && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Content edit query submitted! Academic review team has been notified.</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Issue Type</span>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value as ContentEditIssueType)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#142B46] focus:outline-none"
              >
                {ISSUE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Priority</span>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'Normal' | 'High' | 'Urgent')}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#142B46] focus:outline-none"
              >
                <option value="Normal">Normal</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent (Exam Impact)</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              Exact Section / Scene / Question Reference <span className="text-slate-400 font-normal">(optional)</span>
            </span>
            <input
              type="text"
              value={pageReference}
              onChange={(e) => setPageReference(e.target.value)}
              placeholder="e.g., Scene 4 formula, Exam Corner Q3, Diagram label..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#142B46] focus:outline-none"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              What needs to be edited? <span className="text-rose-600">*</span>
            </span>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the error or edit needed clearly..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#142B46] focus:outline-none"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              Suggested Correction <span className="text-slate-400 font-normal">(optional)</span>
            </span>
            <textarea
              rows={2}
              value={suggestedEdit}
              onChange={(e) => setSuggestedEdit(e.target.value)}
              placeholder="Write the corrected text, formula, or answer if you have it..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#142B46] focus:outline-none"
            />
          </label>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || done}
              data-testid="submit-content-query-btn"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B46] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3B5C] disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? 'Submitting…' : 'Submit Edit Query'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ContentQueriesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  queries: ContentEditQueryRecord[];
  canReview: boolean;
  onRefresh: () => void;
  onOpenNewQuery: () => void;
}

export const ContentQueriesDrawer: React.FC<ContentQueriesDrawerProps> = ({
  isOpen,
  onClose,
  queries,
  canReview,
  onRefresh,
  onOpenNewQuery,
}) => {
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  if (!isOpen) return null;

  async function updateStatus(id: string, status: ContentEditQueryStatus) {
    setUpdatingId(id);
    try {
      await apiRequest(`/api/learning-portal/content-queries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      onRefresh();
    } finally {
      setUpdatingId(null);
    }
  }

  const statusPill = (status: ContentEditQueryStatus) => {
    if (status === 'Resolved') return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    if (status === 'In Review') return 'bg-blue-100 text-blue-800 border-blue-200';
    if (status === 'Dismissed') return 'bg-slate-100 text-slate-600 border-slate-200';
    return 'bg-amber-100 text-amber-900 border-amber-200';
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end bg-slate-900/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Content Edit Queries"
    >
      <div className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#142B46] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <Flag className="h-4 w-4 text-amber-300" />
            <div>
              <h3 className="text-sm font-bold">Content Edit Queries ({queries.length})</h3>
              <p className="text-[11px] text-slate-300">
                {canReview ? 'Review & resolve teacher content requests' : 'Track your raised content edit requests'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenNewQuery();
              }}
              className="rounded-lg bg-amber-400 px-2.5 py-1.5 text-xs font-bold text-slate-900 hover:bg-amber-300"
            >
              + Raise Query
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
          {queries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center space-y-2">
              <Clock className="mx-auto h-7 w-7 text-slate-300" />
              <p className="text-sm font-semibold text-slate-700">No content edit queries yet</p>
              <p className="text-xs text-slate-500">
                Click &ldquo;Raise Content Query&rdquo; on any chapter, storyboard, or lab page to suggest an edit.
              </p>
            </div>
          ) : (
            queries.map((q) => (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      Class {q.classLevel}
                    </span>
                    <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-900">
                      {q.subject}
                    </span>
                    <span className="rounded bg-violet-50 px-1.5 py-0.5 text-[10px] font-semibold text-violet-900">
                      {q.pageSurface}
                    </span>
                  </div>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusPill(q.status)}`}>
                    {q.status}
                  </span>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-900">{q.chapterTitle}</p>
                  <p className="text-[11px] text-slate-500">
                    {q.issueType} · Priority: {q.priority} · Ref: {q.pageReference}
                  </p>
                </div>

                <p className="text-xs text-slate-700 whitespace-pre-wrap">{q.description}</p>
                {q.suggestedEdit && (
                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-[11px] text-emerald-900">
                    <span className="font-bold">Suggested Edit:</span> {q.suggestedEdit}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[10px] text-slate-500">
                  <span>
                    By <strong className="text-slate-700">{q.raisedByName}</strong> ·{' '}
                    {new Date(q.createdAt).toLocaleString()}
                  </span>
                  {canReview && (
                    <div className="flex items-center gap-1">
                      {(['In Review', 'Resolved', 'Dismissed'] as ContentEditQueryStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={updatingId === q.id || q.status === st}
                          onClick={() => void updateStatus(q.id, st)}
                          className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
