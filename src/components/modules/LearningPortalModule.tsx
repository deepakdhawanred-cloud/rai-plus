import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ExternalLink,
  Flag,
  GraduationCap,
  Maximize2,
  MessageSquarePlus,
  Minimize2,
  RefreshCw,
} from 'lucide-react';
import type { ContentEditQueryRecord, UserAccount } from '../../types';
import type { WorkspaceData } from '../../types/workspace';
import { apiRequest } from '../../utils/api';
import {
  ContentQueriesDrawer,
  RaiseContentQueryModal,
  type ContentQueryContext,
} from './ContentEditQueryModal';

export type LearningHubSurface =
  | 'unified'
  | 'chapters'
  | 'storyboards'
  | 'quick_revise'
  | 'quick_revise_arena'
  | 'interactive_lab'
  | 'class10_hub'
  | 'portal_tool';

export interface LearningPortalModuleProps {
  data?: WorkspaceData;
  token: string;
  onRefresh?: () => Promise<void>;
  standaloneContext?: {
    user: UserAccount;
    classLevel: string | number;
    schoolName?: string;
  };
  embedded?: boolean;
  initialSurface?: LearningHubSurface;
  initialSurfaceNonce?: number;
  interactiveLabEnabled?: boolean;
}

function parseClassToWebsiteCode(raw: string | number | undefined | null): number | null {
  if (raw === undefined || raw === null) return null;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw >= -2 && raw <= 12 ? raw : null;
  }
  const s = String(raw).trim().toLowerCase();
  if (!s) return null;
  if (s.includes('nursery') || s.includes('play')) return -2;
  if (s.includes('lkg') || s.includes('kg1') || s.includes('kg-1')) return -1;
  if (s.includes('ukg') || s.includes('kg2') || s.includes('kg-2')) return 0;
  const match = s.match(/\d{1,2}/);
  if (!match) return null;
  const n = Number(match[0]);
  return n >= 1 && n <= 12 ? n : null;
}

function formatClassCodeLabel(code: number): string {
  if (code === -2) return 'Nursery';
  if (code === -1) return 'LKG';
  if (code === 0) return 'UKG';
  return `Class ${code}`;
}

function mapSurfaceToSpace(surface?: LearningHubSurface): 'home' | 'rp' | 'qr' | 'hub' {
  if (
    surface === 'quick_revise' ||
    surface === 'quick_revise_arena' ||
    surface === 'interactive_lab'
  ) {
    return 'qr';
  }
  if (surface === 'class10_hub') return 'hub';
  if (surface === 'chapters') return 'rp';
  return 'home';
}

function mapSpaceToQuerySurface(space: string): ContentEditQueryRecord['pageSurface'] {
  if (space === 'qr') return 'Study Games + Lab';
  if (space === 'hub') return 'Class 10 Revision Hub';
  if (space === 'rp') return 'Lesson & Visuals';
  return 'Hub Directory';
}

export const LearningPortalModule: React.FC<LearningPortalModuleProps> = ({
  data,
  token,
  standaloneContext,
  embedded = false,
  initialSurface = 'unified',
  initialSurfaceNonce = 0,
}) => {
  const activeUser: UserAccount =
    data?.user ||
    standaloneContext?.user ||
    ({
      id: 'guest-student',
      name: 'Rai Plus Learner',
      role: 'student',
      designation: 'Student',
      email: '',
      username: 'learner',
      schoolId: 'rai-plus-individual',
      active: true,
    } as unknown as UserAccount);

  const role = activeUser.role;
  const isAdmin = role === 'super_admin' || role === 'school_admin' || role === 'principal';
  const isStaff = isAdmin || role === 'coordinator' || role === 'teacher';
  const isStudent = role === 'student';
  const isParent = role === 'parent';

  const schoolName =
    data?.activeSchool?.name ||
    standaloneContext?.schoolName ||
    'The Counsellor AI · Rai Plus';
  const schoolKey = data?.activeSchool?.id || activeUser.schoolId || 'rai-plus-individual';

  // Resolve enrolled class for students / parents
  const linkedStudent = useMemo(() => {
    if (!data?.students?.length) return null;
    if (Array.isArray(activeUser.linkedStudentIds) && activeUser.linkedStudentIds.length > 0) {
      const firstId = activeUser.linkedStudentIds[0];
      const byId = data.students.find((s) => s.id === firstId);
      if (byId) return byId;
    }
    return (
      data.students.find((s) => s.name.toLowerCase() === activeUser.name.toLowerCase()) || null
    );
  }, [data?.students, activeUser.linkedStudentIds, activeUser.name]);

  const lockedClassCode: number | null = useMemo(() => {
    if (standaloneContext) {
      return parseClassToWebsiteCode(standaloneContext.classLevel) ?? 10;
    }
    if (isStudent || isParent) {
      return parseClassToWebsiteCode(linkedStudent?.classSection) ?? 10;
    }
    return null;
  }, [standaloneContext, isStudent, isParent, linkedStudent?.classSection]);

  const initialClassCode = lockedClassCode ?? 10;
  const initialSpace = mapSurfaceToSpace(initialSurface);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [iframeLoading, setIframeLoading] = useState(true);
  const [liveState, setLiveState] = useState<{
    cls: number;
    className: string;
    space: string;
    spaceName: string;
  }>({
    cls: initialClassCode,
    className: formatClassCodeLabel(initialClassCode),
    space: initialSpace,
    spaceName:
      initialSpace === 'rp'
        ? 'Lessons'
        : initialSpace === 'qr'
          ? 'Games & Labs'
          : initialSpace === 'hub'
            ? 'Board Revision'
            : 'Overview',
  });

  // Teacher Content Edit Query modal & tracker drawer
  const [queryModalOpen, setQueryModalOpen] = useState(false);
  const [queriesDrawerOpen, setQueriesDrawerOpen] = useState(false);
  const [contentQueries, setContentQueries] = useState<ContentEditQueryRecord[]>([]);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const refreshQueries = useCallback(async () => {
    if (!isStaff || !token) return;
    try {
      const res = await apiRequest<{ queries?: ContentEditQueryRecord[] }>(
        '/api/learning-portal/content-queries',
        { method: 'GET' },
        token,
      );
      if (Array.isArray(res.queries)) {
        setContentQueries(res.queries);
      }
    } catch {
      // ignore offline errors
    }
  }, [isStaff, token]);

  useEffect(() => {
    void refreshQueries();
  }, [refreshQueries]);

  // Listen for live class/space updates from /learning-website/index.html
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const payload = event.data;
      if (payload && typeof payload === 'object' && payload.type === 'TCA_LEARNING_STATE') {
        setLiveState({
          cls: typeof payload.cls === 'number' ? payload.cls : initialClassCode,
          className:
            typeof payload.className === 'string'
              ? payload.className
              : formatClassCodeLabel(initialClassCode),
          space: typeof payload.space === 'string' ? payload.space : 'home',
          spaceName: typeof payload.spaceName === 'string' ? payload.spaceName : 'Overview',
        });
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [initialClassCode]);

  const portalSrc = useMemo(() => {
    const params = new URLSearchParams();
    params.set('c', String(initialClassCode));
    params.set('s', initialSpace);
    params.set('school', schoolName);
    if (lockedClassCode !== null) {
      params.set('lockedClass', String(lockedClassCode));
    }
    params.set('v', '20261202-tca');
    return `/learning-website/index.html?${params.toString()}`;
  }, [initialClassCode, initialSpace, schoolName, lockedClassCode]);

  const roleBadge = useMemo(() => {
    if (isAdmin) return role === 'principal' ? 'Principal' : 'Admin';
    if (role === 'coordinator') return 'Coordinator';
    if (role === 'teacher') return 'Teacher';
    if (isParent) return `Parent · ${formatClassCodeLabel(initialClassCode)}`;
    return `Student · ${formatClassCodeLabel(initialClassCode)}`;
  }, [isAdmin, role, isParent, initialClassCode]);

  const queryContext: ContentQueryContext = useMemo(
    () => ({
      classLevel: liveState.className,
      subject: liveState.spaceName,
      chapterTitle: `${liveState.className} · ${liveState.spaceName}`,
      pageSurface: mapSpaceToQuerySurface(liveState.space),
    }),
    [liveState],
  );

  const openQueriesCount = useMemo(
    () => contentQueries.filter((q) => q.status !== 'Resolved').length,
    [contentQueries],
  );

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex flex-col bg-[#FBF8F1]'
          : 'flex flex-col rounded-2xl border border-slate-200 bg-[#FBF8F1] shadow-sm overflow-hidden'
      }
      data-testid="learning-portal-module"
    >
      {/* Ultra-Compact Rai Plus Utility Strip (Preserves RBAC Badge, Teacher Raise Query, Reload & Fullscreen) */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 bg-[#0F233C] px-3.5 py-1.5 text-white">
        <div className="flex items-center gap-2 min-w-0">
          <GraduationCap className="h-4 w-4 text-amber-300 shrink-0" />
          <span className="text-xs font-bold tracking-tight truncate">
            Class Learning Portal
          </span>
          <span
            data-testid="learning-portal-restriction-badge"
            className="inline-flex items-center rounded-full bg-amber-400/20 border border-amber-300/35 px-2 py-0.5 text-[10px] font-bold text-amber-100 whitespace-nowrap"
          >
            {roleBadge}
          </span>
          <span className="hidden md:inline text-[11px] text-slate-300 truncate">
            · {liveState.className} · {liveState.spaceName}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isStaff && (
            <>
              <button
                type="button"
                data-testid="raise-content-query-btn"
                onClick={() => setQueryModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-amber-300 transition-colors whitespace-nowrap"
                title="Raise a content edit query for this exact class or page"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                <span>Raise Query</span>
              </button>

              <button
                type="button"
                data-testid="view-content-queries-btn"
                onClick={() => {
                  void refreshQueries();
                  setQueriesDrawerOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[11px] font-bold text-amber-200 hover:bg-white/20 transition-colors"
                title="View raised content edit queries"
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{openQueriesCount}</span>
              </button>
            </>
          )}

          <a
            href={portalSrc}
            target="_blank"
            rel="noopener noreferrer"
            title="Open Learning Portal in New Tab"
            className="inline-flex items-center justify-center rounded-lg bg-white/10 p-1.5 text-slate-200 hover:bg-white/20 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <button
            type="button"
            onClick={() => {
              setIframeLoading(true);
              setReloadKey((k) => k + 1);
            }}
            title="Reload Learning Portal"
            className="inline-flex items-center justify-center rounded-lg bg-white/10 p-1.5 text-slate-200 hover:bg-white/20 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen((f) => !f)}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Mode'}
            className="inline-flex items-center justify-center rounded-lg bg-white/10 p-1.5 text-slate-200 hover:bg-white/20 transition-colors"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Full-Bleed Embedded The Counsellor AI · Learning Website */}
      <div
        className={
          isFullscreen
            ? 'relative flex-1 w-full flex flex-col overflow-hidden'
            : embedded
              ? 'relative w-full flex flex-col overflow-hidden h-[calc(100vh-195px)] min-h-[720px]'
              : 'relative w-full flex flex-col overflow-hidden h-[calc(100vh-145px)] min-h-[720px]'
        }
      >
        {iframeLoading && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#FBF8F1]/90">
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs">
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#142B46]" />
              Loading The Counsellor AI · Learning…
            </div>
          </div>
        )}

        <iframe
          key={`tca-lw-${schoolKey}-${activeUser.id}-${lockedClassCode ?? 'all'}-${initialSurfaceNonce}-${reloadKey}`}
          ref={iframeRef}
          src={portalSrc}
          onLoad={() => setIframeLoading(false)}
          data-testid="learning-website-iframe"
          title="The Counsellor AI · Class Learning Portal"
          className="flex-1 w-full border-0 block bg-[#FBF8F1]"
          allow="microphone; fullscreen; clipboard-write; autoplay"
        />
      </div>

      {/* Teacher Raise Content Edit Query Modal & Tracker Drawer */}
      {isStaff && (
        <>
          <RaiseContentQueryModal
            isOpen={queryModalOpen}
            onClose={() => setQueryModalOpen(false)}
            context={queryContext}
            onSubmitted={() => {
              void refreshQueries();
            }}
          />
          <ContentQueriesDrawer
            isOpen={queriesDrawerOpen}
            onClose={() => setQueriesDrawerOpen(false)}
            queries={contentQueries}
            canReview={isAdmin}
            onRefresh={() => {
              void refreshQueries();
            }}
            onOpenNewQuery={() => {
              setQueriesDrawerOpen(false);
              setQueryModalOpen(true);
            }}
          />
        </>
      )}
    </div>
  );
};
