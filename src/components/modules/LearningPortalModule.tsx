import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpenCheck,
  Clapperboard,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  LineChart,
  Maximize2,
  Minimize2,
  RefreshCw,
  Settings,
  UserCheck,
} from 'lucide-react';
import type { UserAccount } from '../../types';
import type { WorkspaceData } from '../../types/workspace';
import { ChapterStoryboardsView } from './ChapterStoryboardsView';

export type LearningHubSurface = 'chapters' | 'storyboards' | 'quick_revise';

interface LearningPortalModuleProps {
  data?: WorkspaceData;
  standaloneContext?: {
    user: UserAccount;
    classLevel: string;
  };
  token: string;
  embedded?: boolean;
  initialSurface?: LearningHubSurface;
}

function parseIndependentClassBadge(raw?: string): string {
  const txt = String(raw || '').trim();
  const numMatch = txt.match(/\b(1[0-2]|[1-9])\b/);
  if (numMatch) return numMatch[1];
  if (/nursery/i.test(txt)) return 'Nursery';
  if (/lkg/i.test(txt)) return 'LKG';
  if (/ukg/i.test(txt)) return 'UKG';
  return '10';
}

function parseQuickReviseClassParam(raw?: string): string {
  const txt = String(raw || '').trim().toLowerCase();
  if (/nursery/.test(txt)) return 'nursery';
  if (/lkg/.test(txt)) return 'lkg';
  if (/ukg/.test(txt)) return 'ukg';
  const numMatch = txt.match(/\b(1[0-2]|[1-9])\b/);
  return numMatch ? numMatch[1] : '10';
}

export const LearningPortalModule: React.FC<LearningPortalModuleProps> = ({
  data,
  standaloneContext,
  token,
  embedded = false,
  initialSurface = 'chapters',
}) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [surface, setSurface] = useState<LearningHubSurface>(initialSurface);
  const [activeHash, setActiveHash] = useState<string>('#home');
  const [portalReady, setPortalReady] = useState<boolean>(false);
  const [quickReviseReady, setQuickReviseReady] = useState<boolean>(false);
  const [quickReviseStats, setQuickReviseStats] = useState<{ games: number; chapters: number } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [reloadKey, setReloadKey] = useState<number>(0);

  const activeUser = data?.user || standaloneContext!.user;
  const isStandalone = Boolean(standaloneContext && !data);
  const standaloneClass = isStandalone
    ? parseIndependentClassBadge(standaloneContext?.classLevel)
    : null;
  const schoolName = isStandalone
    ? 'Rai Plus Independent Student Hub'
    : data!.activeSchool.name;
  const schoolBoard = isStandalone ? 'NCERT / CBSE / HBSE' : data!.activeSchool.board;
  const schoolSession = isStandalone ? '2026-27' : data!.activeSchool.session;
  const schoolKey = isStandalone ? `standalone-${standaloneClass}` : data!.activeSchool.id;

  const role = activeUser.role;
  const isAdmin =
    role === 'super_admin' ||
    role === 'school_admin' ||
    role === 'principal' ||
    role === 'coordinator';
  const isStaff = isAdmin || role === 'teacher';
  const isParent = role === 'parent';
  const linkedStudent = !isStaff && data ? (data.students || [])[0] : null;

  const lockedQuickReviseClass = isStandalone
    ? parseQuickReviseClassParam(standaloneContext?.classLevel)
    : linkedStudent
      ? parseQuickReviseClassParam(linkedStudent.classSection)
      : '10';
  const shouldLockQuickReviseClass = isStandalone || (!isStaff && Boolean(linkedStudent));

  const quickReviseSrc = useMemo(() => {
    const params = new URLSearchParams();
    params.set('class', lockedQuickReviseClass);
    if (shouldLockQuickReviseClass) params.set('locked', '1');
    params.set('uid', activeUser.id);
    if (linkedStudent?.name || activeUser.name) {
      params.set('name', linkedStudent?.name || activeUser.name);
    }
    params.set('school', schoolName);
    params.set('v', '20261129-v9');
    return `/quick-revise/index.html?${params.toString()}`;
  }, [lockedQuickReviseClass, shouldLockQuickReviseClass, activeUser.id, activeUser.name, linkedStudent?.name, schoolName]);

  const learningPortalSrc = useMemo(
    () =>
      `/learning-portal/index.html?u=${encodeURIComponent(activeUser.id)}&r=${encodeURIComponent(activeUser.role)}&v=20261129-233ch`,
    [activeUser.id, activeUser.role],
  );

  const restrictionBadge = isStandalone
    ? `Independent · Locked to Class ${standaloneClass}`
    : isAdmin
      ? 'Admin · Full Nursery–12'
      : role === 'teacher'
        ? `Teacher · Restricted (No School Setup)${activeUser.subjectSpecialty ? ` · ${activeUser.subjectSpecialty}` : ''}`
        : isParent
          ? `Parent · Read-Only${linkedStudent ? ` (${linkedStudent.name.split(' ')[0]} · Class ${linkedStudent.classSection})` : ''}`
          : `Student · Locked${linkedStudent ? ` to Class ${linkedStudent.classSection}` : ''}`;

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const payload = event.data;
      if (!payload || typeof payload !== 'object') return;
      if (payload.type === 'RAI_LP_READY') {
        setPortalReady(true);
        if (typeof payload.hash === 'string') setActiveHash(payload.hash);
      } else if (payload.type === 'RAI_LP_STATE' && typeof payload.hash === 'string') {
        setActiveHash(payload.hash);
      } else if (payload.type === 'RAI_QR_READY') {
        setQuickReviseReady(true);
        if (typeof payload.games === 'number' && typeof payload.chapters === 'number') {
          setQuickReviseStats({ games: payload.games, chapters: payload.chapters });
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const navigatePortal = useCallback((hash: string) => {
    setSurface('chapters');
    setActiveHash(hash);
    const frameWin = iframeRef.current?.contentWindow;
    if (frameWin) {
      frameWin.postMessage({ type: 'RAI_LP_NAV', hash }, window.location.origin);
    }
  }, []);

  const handleReload = useCallback(() => {
    if (surface === 'chapters') {
      setPortalReady(false);
    } else {
      setQuickReviseReady(false);
    }
    setReloadKey((k) => k + 1);
  }, [surface]);

  const activeSurfaceReady = surface === 'chapters' ? portalReady : quickReviseReady;

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex flex-col bg-[#fbfaf7]'
          : 'flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden'
      }
      data-testid="learning-portal-module"
    >
      {/* Integrated Rai Plus Operational Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-gradient-to-r from-[#0F243D] via-[#153152] to-[#1C3D63] px-4 py-2.5 text-white">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200">
            <GraduationCap className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold tracking-tight truncate">
                {isStandalone
                  ? `Rai Plus Class Learning Hub · Class ${standaloneClass}`
                  : 'Rai Plus Class Learning Hub'}
              </h2>
              <span className="hidden xl:inline-flex items-center rounded-full bg-emerald-400/15 border border-emerald-300/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                233 Chapters · 48 Animated Storyboards · Study Games + Lab
              </span>
              <span
                data-testid="learning-portal-restriction-badge"
                className="inline-flex items-center rounded-full bg-amber-400/20 border border-amber-300/35 px-2 py-0.5 text-[10px] font-bold text-amber-100"
              >
                {restrictionBadge}
              </span>
            </div>
            <p className="text-[11px] text-slate-300 truncate">
              {schoolName} · {schoolBoard} {schoolSession} ·{' '}
              {surface === 'storyboards'
                ? 'Chapter Storyboards active (48 Animated Class 11–12 Chapters + Class 10 Revision Hub)'
                : surface === 'quick_revise'
                  ? quickReviseReady
                    ? `Quick Revise Games + Concept Lab active${quickReviseStats ? ` (${quickReviseStats.games} games · ${quickReviseStats.chapters} topics)` : ''}`
                    : 'Loading Study Games + Interactive Concept Lab…'
                  : activeSurfaceReady
                    ? 'Synced live with Rai Plus (233 Chapters)'
                    : 'Connecting Class Learning Hub…'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Primary Merged Hub Surface Switcher */}
          <button
            type="button"
            data-testid="hub-surface-chapters"
            onClick={() => navigatePortal('#home')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              surface === 'chapters' && (activeHash === '#home' || activeHash.startsWith('#ch-'))
                ? 'bg-white text-slate-900 shadow-xs'
                : 'bg-white/10 text-slate-100 hover:bg-white/20'
            }`}
          >
            <BookOpenCheck className="h-3.5 w-3.5" />
            Chapters &amp; Visuals
          </button>

          <button
            type="button"
            data-testid="hub-surface-storyboards"
            onClick={() => setSurface('storyboards')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
              surface === 'storyboards'
                ? 'bg-violet-600 text-white shadow-xs ring-1 ring-violet-200/70'
                : 'bg-violet-400/20 border border-violet-300/35 text-violet-100 hover:bg-violet-400/30'
            }`}
          >
            <Clapperboard className="h-3.5 w-3.5" />
            Chapter Storyboards
          </button>

          <button
            type="button"
            data-testid="hub-surface-quick-revise"
            onClick={() => setSurface('quick_revise')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
              surface === 'quick_revise'
                ? 'bg-[#FF6B35] text-white shadow-xs ring-1 ring-amber-200/70'
                : 'bg-amber-400/20 border border-amber-300/35 text-amber-100 hover:bg-amber-400/30'
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5" />
            Study Games + Lab
          </button>

          {isStaff && (
            <button
              type="button"
              onClick={() => navigatePortal('#monitor')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                surface === 'chapters' && activeHash === '#monitor'
                  ? 'bg-white text-slate-900'
                  : 'bg-white/10 text-slate-100 hover:bg-white/20'
              }`}
            >
              <LineChart className="h-3.5 w-3.5" />
              Syllabus Monitor
            </button>
          )}

          {!isStaff && (
            <button
              type="button"
              onClick={() => navigatePortal('#me')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                surface === 'chapters' && activeHash === '#me'
                  ? 'bg-white text-slate-900'
                  : 'bg-white/10 text-slate-100 hover:bg-white/20'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              {isParent ? 'Child’s Progress' : 'My Progress'}
            </button>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={() => navigatePortal('#setup')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                surface === 'chapters' && activeHash === '#setup'
                  ? 'bg-white text-slate-900'
                  : 'bg-white/10 text-slate-100 hover:bg-white/20'
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              School Setup
            </button>
          )}

          <button
            type="button"
            onClick={handleReload}
            title="Reload Active Hub View"
            className="inline-flex items-center justify-center rounded-lg bg-white/10 p-1.5 text-slate-100 hover:bg-white/20 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen((f) => !f)}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Mode'}
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1.5 text-xs font-semibold text-slate-100 hover:bg-white/20 transition-colors"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Exit</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Fullscreen</span>
              </>
            )}
          </button>

          <a
            href={surface === 'quick_revise' ? quickReviseSrc : '/learning-portal/index.html'}
            target="_blank"
            rel="noopener noreferrer"
            title={
              surface === 'quick_revise'
                ? 'Open Quick Revise · Study Games + Lab in a dedicated browser tab'
                : 'Open Learning Portal in a dedicated browser tab'
            }
            className="inline-flex items-center gap-1 rounded-lg bg-amber-400/20 border border-amber-300/30 px-2 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-400/30 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden md:inline">New Tab</span>
          </a>
        </div>
      </div>

      {/* Unified Embedded Class Learning Hub Surface (233 Chapters + Quick Revise Games & Concept Lab) */}
      <div
        className={
          isFullscreen
            ? 'flex-1 w-full bg-[#fbfaf7]'
            : embedded
              ? 'w-full bg-[#fbfaf7] h-[calc(100vh-260px)] min-h-[700px]'
              : 'w-full bg-[#fbfaf7] h-[calc(100vh-195px)] min-h-[680px]'
        }
      >
        {surface === 'chapters' ? (
          <iframe
            key={`lp-${schoolKey}-${activeUser.id}-${reloadKey}`}
            ref={iframeRef}
            src={learningPortalSrc}
            data-token={token}
            data-testid="learning-portal-chapters-iframe"
            title="Rai Plus Class Learning Hub — 233 Interactive Chapters, 234 Visual Packs & 3D Models"
            className="h-full w-full border-0 block"
            allow="fullscreen"
          />
        ) : surface === 'storyboards' ? (
          <ChapterStoryboardsView
            key={`sb-${schoolKey}-${activeUser.id}-${reloadKey}`}
            userId={activeUser.id}
            defaultClassLevel={lockedQuickReviseClass}
            onOpenClass10Chapter={() => {
              setSurface('chapters');
              navigatePortal('#home');
            }}
          />
        ) : (
          <iframe
            key={`qr-${schoolKey}-${activeUser.id}-${lockedQuickReviseClass}-${reloadKey}`}
            src={quickReviseSrc}
            data-testid="learning-portal-quick-revise-iframe"
            title="Quick Revise · Study Games + Interactive Concept Lab"
            className="h-full w-full border-0 block bg-[#FFF7ED]"
            allow="fullscreen"
          />
        )}
      </div>
    </div>
  );
};
