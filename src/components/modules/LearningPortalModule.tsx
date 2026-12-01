import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  ExternalLink,
  Flag,
  FlaskConical,
  Gamepad2,
  GraduationCap,
  LineChart,
  Maximize2,
  MessageSquarePlus,
  Minimize2,
  Play,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import type { ContentEditQueryRecord, UserAccount } from '../../types';
import type { WorkspaceData } from '../../types/workspace';
import { apiRequest } from '../../utils/api';
import { ChapterStudyGameWorkspace } from '../ChapterStudyGameWorkspace';
import { InteractiveLearningModule } from '../interactiveLearning/InteractiveLearningModule';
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
  | 'class10_hub';

type ChapterModeTab = 'lesson' | 'storyboard' | 'games';

interface UnifiedChapterEntry {
  id: string;
  cls: string;
  alsoClasses?: string[];
  subject: string;
  chapterNo: number;
  chLabel: string;
  title: string;
  summary: string;
  color: string;
  lessonKey: string | null;
  hasLesson: boolean;
  storyboardUrl: string | null;
  storyboardTitle: string | null;
  storyboardSizeKB: number | null;
  hasQuickRevise: boolean;
}

interface UnifiedCatalog {
  version: string;
  totalChapters: number;
  totalLessons: number;
  totalStoryboards: number;
  class10HubPath: string;
  classCounts: Record<string, number>;
  chapters: UnifiedChapterEntry[];
}

interface LearningPortalModuleProps {
  data?: WorkspaceData;
  standaloneContext?: {
    user: UserAccount;
    classLevel: string;
  };
  token: string;
  embedded?: boolean;
  initialSurface?: LearningHubSurface;
  initialSurfaceNonce?: number;
  interactiveLabEnabled?: boolean;
  onRefresh?: () => Promise<void>;
}

const ALL_CLASSES = ['6', '7', '8', '9', '10', '11', '12'] as const;
const REVISED_STORAGE_PREFIX = 'rai_hub_revised_v2_';

function parseClassNumber(raw?: string): string {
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

function loadRevised(userId: string): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(`${REVISED_STORAGE_PREFIX}${userId}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export const LearningPortalModule: React.FC<LearningPortalModuleProps> = ({
  data,
  standaloneContext,
  token,
  embedded = false,
  initialSurface = 'unified',
  initialSurfaceNonce = 0,
  interactiveLabEnabled = true,
  onRefresh,
}) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const activeUser = data?.user || standaloneContext!.user;
  const isStandalone = Boolean(standaloneContext && !data);
  const standaloneClass = isStandalone
    ? parseClassNumber(standaloneContext?.classLevel)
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

  const lockedClass = isStandalone
    ? standaloneClass
    : !isStaff && linkedStudent
      ? parseClassNumber(linkedStudent.classSection)
      : null;

  const defaultSelectedClass = useMemo(() => {
    if (lockedClass && ALL_CLASSES.includes(lockedClass as (typeof ALL_CLASSES)[number])) {
      return lockedClass;
    }
    if (activeUser.classTeacherOf) {
      const c = parseClassNumber(activeUser.classTeacherOf);
      if (ALL_CLASSES.includes(c as (typeof ALL_CLASSES)[number])) return c;
    }
    return '10';
  }, [lockedClass, activeUser.classTeacherOf]);

  const [catalog, setCatalog] = useState<UnifiedCatalog | null>(null);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const resolveSurface = (
    raw: LearningHubSurface,
  ): 'unified' | 'quick_revise' | 'interactive_lab' | 'class10_hub' | 'portal_tool' => {
    if (raw === 'quick_revise' || raw === 'quick_revise_arena') return 'quick_revise';
    if (raw === 'interactive_lab') return 'interactive_lab';
    if (raw === 'class10_hub') return 'class10_hub';
    return 'unified';
  };
  const [surface, setSurface] = useState<
    'unified' | 'quick_revise' | 'interactive_lab' | 'class10_hub' | 'portal_tool'
  >(() => resolveSurface(initialSurface));
  const [arenaMode, setArenaMode] = useState<'arena' | 'study_lab'>(
    initialSurface === 'quick_revise' ? 'study_lab' : 'arena',
  );
  const [portalToolHash, setPortalToolHash] = useState<'#monitor' | '#me' | '#setup'>('#monitor');

  useEffect(() => {
    if (initialSurfaceNonce > 0) {
      setSurface(resolveSurface(initialSurface));
      if (initialSurface === 'quick_revise_arena') setArenaMode('arena');
      else if (initialSurface === 'quick_revise') setArenaMode('study_lab');
      if (initialSurface === 'unified' || initialSurface === 'chapters') {
        setActiveChapterId(null);
      }
    }
  }, [initialSurface, initialSurfaceNonce]);

  const [selectedClass, setSelectedClass] = useState<string>(defaultSelectedClass);
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [revisedMap, setRevisedMap] = useState<Record<string, boolean>>(() =>
    loadRevised(activeUser.id),
  );

  // Active Chapter Studio state (merges Lesson & Visuals + Storyboard + Study Games in ONE place)
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [chapterMode, setChapterMode] = useState<ChapterModeTab>('lesson');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [reloadKey, setReloadKey] = useState<number>(0);

  // Teacher / Staff Content Edit Query state
  const [queries, setQueries] = useState<ContentEditQueryRecord[]>([]);
  const [canReviewQueries, setCanReviewQueries] = useState<boolean>(false);
  const [queryModalOpen, setQueryModalOpen] = useState<boolean>(false);
  const [queriesDrawerOpen, setQueriesDrawerOpen] = useState<boolean>(false);

  useEffect(() => {
    setSelectedClass(defaultSelectedClass);
  }, [defaultSelectedClass]);

  useEffect(() => {
    setRevisedMap(loadRevised(activeUser.id));
  }, [activeUser.id]);

  // Load Unified Class & Chapter Catalog once
  useEffect(() => {
    let cancelled = false;
    fetch('/learning-portal/unified-catalog.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<UnifiedCatalog>;
      })
      .then((json) => {
        if (!cancelled) setCatalog(json);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setCatalogError(err instanceof Error ? err.message : 'Unable to load chapter catalog.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load raised content edit queries for teachers & academic staff
  const refreshQueries = useCallback(() => {
    if (!isStaff) return;
    apiRequest<{ queries: ContentEditQueryRecord[]; canReview: boolean }>(
      '/api/learning-portal/content-queries',
    )
      .then((res) => {
        setQueries(res.queries || []);
        setCanReviewQueries(Boolean(res.canReview));
      })
      .catch(() => {
        // non-blocking
      });
  }, [isStaff]);

  useEffect(() => {
    refreshQueries();
  }, [refreshQueries]);

  // Listen to Class 10 Revision Hub chapter-click bridge
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const payload = event.data;
      if (payload && typeof payload === 'object' && payload.type === 'RAI_SB_OPEN_CLASS10') {
        const chTitle = typeof payload.chapterTitle === 'string' ? payload.chapterTitle : '';
        setSurface('unified');
        setSelectedClass('10');
        setSelectedSubject('all');
        setSearchQuery(chTitle);
        setActiveChapterId(null);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // Chapters belonging to the active class
  const chaptersForClass = useMemo(() => {
    if (!catalog) return [];
    return catalog.chapters.filter(
      (ch) => ch.cls === selectedClass || Boolean(ch.alsoClasses?.includes(selectedClass)),
    );
  }, [catalog, selectedClass]);

  const subjectsForClass = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ch of chaptersForClass) {
      counts.set(ch.subject, (counts.get(ch.subject) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [chaptersForClass]);

  // Reset subject filter if switching class makes it empty
  useEffect(() => {
    if (
      selectedSubject !== 'all' &&
      !subjectsForClass.some((s) => s.name === selectedSubject)
    ) {
      setSelectedSubject('all');
    }
  }, [selectedSubject, subjectsForClass]);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return chaptersForClass.filter((ch) => {
      if (selectedSubject !== 'all' && ch.subject !== selectedSubject) return false;
      if (q) {
        const hay = `${ch.title} ${ch.subject} ${ch.summary} ch ${ch.chapterNo}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [chaptersForClass, selectedSubject, searchQuery]);

  const activeChapter = useMemo(() => {
    if (!activeChapterId || !catalog) return null;
    return catalog.chapters.find((c) => c.id === activeChapterId) || null;
  }, [activeChapterId, catalog]);

  const activeChapterIndex = useMemo(() => {
    if (!activeChapter) return -1;
    return filteredChapters.findIndex((c) => c.id === activeChapter.id);
  }, [activeChapter, filteredChapters]);

  const revisedInClassCount = useMemo(
    () => chaptersForClass.filter((ch) => Boolean(revisedMap[ch.id])).length,
    [chaptersForClass, revisedMap],
  );

  function toggleRevised(chId: string) {
    setRevisedMap((prev) => {
      const next = { ...prev, [chId]: !prev[chId] };
      try {
        localStorage.setItem(`${REVISED_STORAGE_PREFIX}${activeUser.id}`, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }

  function openChapter(ch: UnifiedChapterEntry, preferredMode?: ChapterModeTab) {
    setSurface('unified');
    setActiveChapterId(ch.id);
    if (preferredMode === 'storyboard' && ch.storyboardUrl) {
      setChapterMode('storyboard');
    } else if (preferredMode === 'games') {
      setChapterMode('games');
    } else if (preferredMode === 'lesson' && ch.hasLesson) {
      setChapterMode('lesson');
    } else if (ch.hasLesson) {
      setChapterMode('lesson');
    } else if (ch.storyboardUrl) {
      setChapterMode('storyboard');
    } else {
      setChapterMode('games');
    }
  }

  // Deep-linked URLs for the unified iframes
  const lockedQuickReviseClass = lockedClass
    ? parseQuickReviseClassParam(lockedClass)
    : parseQuickReviseClassParam(selectedClass);

  const quickReviseSrc = useMemo(() => {
    const params = new URLSearchParams();
    params.set('class', lockedQuickReviseClass);
    if (lockedClass) params.set('locked', '1');
    params.set('uid', activeUser.id);
    if (linkedStudent?.name || activeUser.name) {
      params.set('name', linkedStudent?.name || activeUser.name);
    }
    params.set('school', schoolName);
    params.set('v', '20261201-unified');
    return `/quick-revise/index.html?${params.toString()}`;
  }, [lockedQuickReviseClass, lockedClass, activeUser.id, activeUser.name, linkedStudent?.name, schoolName]);

  const lessonIframeSrc = useMemo(() => {
    const base = `/learning-portal/index.html?u=${encodeURIComponent(activeUser.id)}&r=${encodeURIComponent(activeUser.role)}&v=20261201-unified`;
    if (surface === 'portal_tool') {
      return `${base}${portalToolHash}`;
    }
    if (activeChapter?.lessonKey) {
      return `${base}#ch-${encodeURIComponent(activeChapter.lessonKey)}`;
    }
    return `${base}#home`;
  }, [activeUser.id, activeUser.role, surface, portalToolHash, activeChapter?.lessonKey]);

  // Auto-captured context for "Raise Content Edit Query" on ANY page!
  const currentQueryContext: ContentQueryContext = useMemo(() => {
    if (surface === 'class10_hub') {
      return {
        classLevel: '10',
        subject: 'All Subjects',
        chapterTitle: 'Class 10 Revision Hub (82 Chapters)',
        pageSurface: 'Class 10 Revision Hub',
      };
    }
    if (surface === 'interactive_lab') {
      return {
        classLevel: selectedClass,
        subject: selectedSubject === 'all' ? 'All Subjects' : selectedSubject,
        chapterTitle: `Interactive Learning Lab (Class ${selectedClass})`,
        pageSurface: 'Study Games + Lab',
      };
    }
    if (surface === 'quick_revise') {
      return {
        classLevel: selectedClass,
        subject: selectedSubject === 'all' ? 'All Subjects' : selectedSubject,
        chapterTitle:
          arenaMode === 'arena'
            ? `Quick Revision Arena (Class ${selectedClass})`
            : `Study Games + Concept Lab (Class ${selectedClass})`,
        pageSurface: 'Study Games + Lab',
      };
    }
    if (activeChapter) {
      return {
        classLevel: selectedClass,
        subject: activeChapter.subject,
        chapterId: activeChapter.id,
        chapterTitle: `Ch ${activeChapter.chLabel || activeChapter.chapterNo}: ${activeChapter.title}`,
        pageSurface:
          chapterMode === 'storyboard'
            ? 'Animated Storyboard'
            : chapterMode === 'games'
              ? 'Study Games + Lab'
              : 'Lesson & Visuals',
      };
    }
    return {
      classLevel: selectedClass,
      subject: selectedSubject === 'all' ? 'All Subjects' : selectedSubject,
      chapterTitle: `Class ${selectedClass} Learning Hub Directory`,
      pageSurface: 'Hub Directory',
    };
  }, [surface, selectedClass, selectedSubject, activeChapter, chapterMode]);

  const openQueriesCount = useMemo(
    () => queries.filter((q) => q.status === 'Open' || q.status === 'In Review').length,
    [queries],
  );

  const restrictionBadge = isStandalone
    ? `Independent · Class ${standaloneClass}`
    : isAdmin
      ? 'Admin · Classes 6–12'
      : role === 'teacher'
        ? `Teacher${activeUser.classTeacherOf ? ` · Class ${activeUser.classTeacherOf}` : ''}`
        : isParent
          ? `Parent · ${linkedStudent ? `Class ${linkedStudent.classSection}` : 'Read-Only'}`
          : `Student · Class ${lockedClass || selectedClass}`;

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex flex-col bg-[#F8FAFC]'
          : 'flex flex-col rounded-2xl border border-slate-200 bg-[#F8FAFC] shadow-sm overflow-hidden'
      }
      data-testid="learning-portal-module"
    >
      {/* Clean, Calm Top Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-[#142B46] px-4 py-2.5 text-white">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 border border-emerald-400/35 text-emerald-200">
            <GraduationCap className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold tracking-tight truncate">
                {isStandalone
                  ? `Class Learning Hub · Class ${standaloneClass}`
                  : 'Class Learning Hub'}
              </h2>
              <span
                data-testid="learning-portal-restriction-badge"
                className="inline-flex items-center rounded-full bg-amber-400/20 border border-amber-300/35 px-2 py-0.5 text-[10px] font-bold text-amber-100"
              >
                {restrictionBadge}
              </span>
            </div>
            <p className="text-[11px] text-slate-300 truncate">
              {schoolName} · {schoolBoard} {schoolSession} · Lessons, Storyboards &amp; Labs unified per chapter
            </p>
          </div>
        </div>

        {/* Clean Primary Controls + Always-Available Teacher Query Button */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-testid="hub-surface-unified"
            onClick={() => {
              setSurface('unified');
              setActiveChapterId(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              surface === 'unified'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'bg-white/10 text-slate-100 hover:bg-white/20'
            }`}
          >
            <BookOpenCheck className="h-3.5 w-3.5" />
            All Chapters
          </button>

          <button
            type="button"
            data-testid="hub-surface-quick-revise"
            onClick={() => setSurface('quick_revise')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              surface === 'quick_revise'
                ? 'bg-[#FF6B35] text-white shadow-xs'
                : 'bg-white/10 text-slate-100 hover:bg-white/20'
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            Quick Revision Arena
          </button>

          {Boolean(data) && interactiveLabEnabled && (
            <button
              type="button"
              data-testid="hub-surface-interactive-lab"
              onClick={() => setSurface('interactive_lab')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                surface === 'interactive_lab'
                  ? 'bg-emerald-500 text-white shadow-xs'
                  : 'bg-white/10 text-slate-100 hover:bg-white/20'
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              Interactive Lab
            </button>
          )}

          {(!lockedClass || lockedClass === '10') && (
            <button
              type="button"
              data-testid="hub-surface-class10"
              onClick={() => setSurface('class10_hub')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                surface === 'class10_hub'
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'bg-violet-400/20 border border-violet-300/35 text-violet-100 hover:bg-violet-400/30'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Class 10 Hub
            </button>
          )}

          {isStaff && (
            <button
              type="button"
              onClick={() => {
                setPortalToolHash('#monitor');
                setSurface('portal_tool');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                surface === 'portal_tool' && portalToolHash === '#monitor'
                  ? 'bg-white text-slate-900'
                  : 'bg-white/10 text-slate-100 hover:bg-white/20'
              }`}
            >
              <LineChart className="h-3.5 w-3.5" />
              Monitor
            </button>
          )}

          {!isStaff && (
            <button
              type="button"
              onClick={() => {
                setPortalToolHash('#me');
                setSurface('portal_tool');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                surface === 'portal_tool' && portalToolHash === '#me'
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
              onClick={() => {
                setPortalToolHash('#setup');
                setSurface('portal_tool');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                surface === 'portal_tool' && portalToolHash === '#setup'
                  ? 'bg-white text-slate-900'
                  : 'bg-white/10 text-slate-100 hover:bg-white/20'
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              Setup
            </button>
          )}

          {/* Teacher & Academic Staff Content Edit Query Controls (Always accessible on ANY page!) */}
          {isStaff && (
            <>
              <button
                type="button"
                data-testid="raise-content-query-btn"
                onClick={() => setQueryModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-2.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 shadow-xs transition-colors"
                title="Raise a content edit query for this exact page or chapter"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                Raise Content Query
              </button>

              <button
                type="button"
                data-testid="view-content-queries-btn"
                onClick={() => {
                  refreshQueries();
                  setQueriesDrawerOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-amber-200 hover:bg-white/20 transition-colors"
                title="View raised content edit queries"
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{openQueriesCount}</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            title="Reload Current View"
            className="inline-flex items-center justify-center rounded-lg bg-white/10 p-1.5 text-slate-100 hover:bg-white/20 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen((f) => !f)}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Mode'}
            className="inline-flex items-center justify-center rounded-lg bg-white/10 p-1.5 text-slate-100 hover:bg-white/20 transition-colors"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Main Content Workspace */}
      <div
        className={
          isFullscreen
            ? 'flex-1 w-full flex flex-col overflow-hidden'
            : embedded
              ? 'w-full flex flex-col overflow-hidden h-[calc(100vh-240px)] min-h-[700px]'
              : 'w-full flex flex-col overflow-hidden h-[calc(100vh-185px)] min-h-[680px]'
        }
      >
        {/* SURFACE 1: Merged Quick Revision Arena + Study Games & Concept Lab */}
        {surface === 'quick_revise' && (
          <div className="flex-1 flex flex-col overflow-hidden" data-testid="merged-quick-revision-arena">
            {Boolean(data) && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2">
                <div className="flex items-center gap-2">
                  <Gamepad2 className="h-4 w-4 text-[#FF6B35]" />
                  <span className="text-xs font-bold text-slate-900">
                    Quick Revision Arena &amp; Concept Lab
                  </span>
                  <span className="hidden sm:inline text-[11px] text-slate-500">
                    Rapid chapter recall games + 2,422 interactive study games &amp; simulations
                  </span>
                </div>
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
                  <button
                    type="button"
                    data-testid="arena-submode-games"
                    onClick={() => setArenaMode('arena')}
                    className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                      arenaMode === 'arena'
                        ? 'bg-[#142B46] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Quick Revision Arena
                  </button>
                  <button
                    type="button"
                    data-testid="arena-submode-lab"
                    onClick={() => setArenaMode('study_lab')}
                    className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                      arenaMode === 'study_lab'
                        ? 'bg-[#FF6B35] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Study Games + Sim Lab
                  </button>
                </div>
              </div>
            )}

            {Boolean(data) && arenaMode === 'arena' ? (
              <div className="flex-1 overflow-y-auto p-4 bg-[#F8FAFC]">
                <ChapterStudyGameWorkspace
                  board={data!.activeSchool.board}
                  userId={data!.user.id}
                  userRole={data!.user.role}
                  token={token}
                  studentName={linkedStudent?.name || activeUser.name}
                  defaultClassLabel={`Class ${selectedClass}`}
                  subjectSpecialty={data!.user.subjectSpecialty}
                  registerRows={data!.productionRegister || []}
                  schoolResources={data!.resources}
                />
              </div>
            ) : (
              <iframe
                key={`qr-full-${schoolKey}-${activeUser.id}-${lockedQuickReviseClass}-${reloadKey}`}
                src={quickReviseSrc}
                data-testid="learning-portal-quick-revise-iframe"
                title="Quick Revise · Study Games + Interactive Concept Lab"
                className="flex-1 w-full border-0 block bg-[#FFF7ED]"
                allow="fullscreen"
              />
            )}
          </div>
        )}

        {/* SURFACE 1B: Merged Interactive Learning Lab (inside Class Learning Hub) */}
        {surface === 'interactive_lab' && Boolean(data) && interactiveLabEnabled && (
          <div className="flex-1 overflow-y-auto p-4 bg-[#F8FAFC]" data-testid="merged-interactive-lab">
            <InteractiveLearningModule
              data={data!}
              token={token}
              onRefresh={onRefresh || (async () => {})}
              embedded
            />
          </div>
        )}

        {/* SURFACE 2: Class 10 Revision Bookshelf (82 Chapters · 9 Subjects) */}
        {surface === 'class10_hub' && (
          <iframe
            key={`c10-hub-${reloadKey}`}
            src={catalog?.class10HubPath || '/storyboards/class10-revision-hub.html'}
            data-testid="storyboard-class10-hub-iframe"
            title="Rai Plus · Class 10 Revision Hub (82 Chapters · 9 Subjects)"
            className="flex-1 w-full border-0 block bg-[#3b1d6e]"
            allow="fullscreen"
          />
        )}

        {/* SURFACE 3: Legacy Portal Tools (Syllabus Monitor / My Progress / School Setup) */}
        {surface === 'portal_tool' && (
          <iframe
            key={`lp-tool-${schoolKey}-${activeUser.id}-${portalToolHash}-${reloadKey}`}
            ref={iframeRef}
            src={lessonIframeSrc}
            data-token={token}
            data-testid="learning-portal-chapters-iframe"
            title="Rai Plus Learning Hub Tool"
            className="flex-1 w-full border-0 block bg-[#fbfaf7]"
            allow="fullscreen"
          />
        )}

        {/* SURFACE 4 (DEFAULT): UNIFIED CLASS & CHAPTER LEARNING HUB */}
        {surface === 'unified' && activeChapter && (
          /* UNIFIED SINGLE-CHAPTER STUDIO: Lesson + Storyboard + Study Games ALL in ONE place! */
          <div className="flex-1 flex flex-col overflow-hidden" data-testid="unified-chapter-studio">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  data-testid="back-to-chapters-btn"
                  onClick={() => setActiveChapterId(null)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Class {selectedClass}
                </button>
                <span
                  className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold text-white shrink-0"
                  style={{ backgroundColor: activeChapter.color }}
                >
                  {activeChapter.subject} · Ch {activeChapter.chLabel || activeChapter.chapterNo}
                </span>
                <h3 className="text-sm font-bold text-slate-900 truncate">{activeChapter.title}</h3>
              </div>

              {/* Unified In-Chapter Resource Mode Switcher */}
              <div className="flex flex-wrap items-center gap-1.5">
                {activeChapter.hasLesson && (
                  <button
                    type="button"
                    data-testid="chapter-mode-lesson"
                    onClick={() => setChapterMode('lesson')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                      chapterMode === 'lesson'
                        ? 'bg-[#142B46] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <BookOpenCheck className="h-3.5 w-3.5" />
                    Lesson &amp; Visuals
                  </button>
                )}

                {activeChapter.storyboardUrl && (
                  <button
                    type="button"
                    data-testid="chapter-mode-storyboard"
                    onClick={() => setChapterMode('storyboard')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                      chapterMode === 'storyboard'
                        ? 'bg-violet-700 text-white shadow-xs'
                        : 'bg-violet-50 border border-violet-200 text-violet-900 hover:bg-violet-100'
                    }`}
                  >
                    <Clapperboard className="h-3.5 w-3.5" />
                    Animated Storyboard
                  </button>
                )}

                <button
                  type="button"
                  data-testid="chapter-mode-games"
                  onClick={() => setChapterMode('games')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    chapterMode === 'games'
                      ? 'bg-[#FF6B35] text-white shadow-xs'
                      : 'bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100'
                  }`}
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  Games + Lab
                </button>

                <button
                  type="button"
                  onClick={() => toggleRevised(activeChapter.id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    revisedMap[activeChapter.id]
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {revisedMap[activeChapter.id] ? 'Revised' : 'Mark Revised'}
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={activeChapterIndex <= 0}
                    onClick={() => {
                      if (activeChapterIndex > 0) {
                        openChapter(filteredChapters[activeChapterIndex - 1]);
                      }
                    }}
                    className="inline-flex items-center rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-35"
                    title="Previous Chapter"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={
                      activeChapterIndex < 0 || activeChapterIndex >= filteredChapters.length - 1
                    }
                    onClick={() => {
                      if (
                        activeChapterIndex >= 0 &&
                        activeChapterIndex < filteredChapters.length - 1
                      ) {
                        openChapter(filteredChapters[activeChapterIndex + 1]);
                      }
                    }}
                    className="inline-flex items-center rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-35"
                    title="Next Chapter"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <a
                  href={
                    chapterMode === 'storyboard' && activeChapter.storyboardUrl
                      ? activeChapter.storyboardUrl
                      : chapterMode === 'games'
                        ? quickReviseSrc
                        : lessonIframeSrc
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open active view in a new browser tab"
                  className="inline-flex items-center rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-50"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Active Chapter Resource Stage (Lazy-loads ONLY the active mode!) */}
            {chapterMode === 'storyboard' && activeChapter.storyboardUrl ? (
              <iframe
                key={`sb-${activeChapter.id}-${reloadKey}`}
                src={activeChapter.storyboardUrl}
                data-testid="storyboard-chapter-iframe"
                title={activeChapter.storyboardTitle || activeChapter.title}
                className="flex-1 w-full border-0 block bg-[#faf9f5]"
                allow="fullscreen"
              />
            ) : chapterMode === 'games' ? (
              <iframe
                key={`qr-ch-${activeChapter.id}-${reloadKey}`}
                src={quickReviseSrc}
                data-testid="learning-portal-quick-revise-iframe"
                title={`Quick Revise · ${activeChapter.title}`}
                className="flex-1 w-full border-0 block bg-[#FFF7ED]"
                allow="fullscreen"
              />
            ) : (
              <iframe
                key={`lp-ch-${activeChapter.id}-${reloadKey}`}
                ref={iframeRef}
                src={lessonIframeSrc}
                data-token={token}
                data-testid="learning-portal-chapters-iframe"
                title={`Lesson & Visuals · ${activeChapter.title}`}
                className="flex-1 w-full border-0 block bg-[#fbfaf7]"
                allow="fullscreen"
              />
            )}
          </div>
        )}

        {/* UNIFIED CLASS & CHAPTER DIRECTORY (Browse Mode) */}
        {surface === 'unified' && !activeChapter && (
          <div className="flex-1 flex flex-col overflow-hidden" data-testid="unified-hub-directory">
            {/* Step 1 & 2: Clean Class Selector + Subject Filter + Search Bar */}
            <div className="border-b border-slate-200 bg-white px-4 sm:px-5 py-3.5 space-y-3">
              {/* Class Selector Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                    Class:
                  </span>
                  {lockedClass ? (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white">
                      Class {lockedClass} (Active Class)
                    </span>
                  ) : (
                    ALL_CLASSES.map((cls) => {
                      const active = selectedClass === cls;
                      return (
                        <button
                          key={cls}
                          type="button"
                          data-testid={`class-pill-${cls}`}
                          onClick={() => setSelectedClass(cls)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                            active
                              ? 'bg-[#142B46] text-white shadow-xs'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          Class {cls}
                        </button>
                      );
                    })
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {revisedInClassCount} / {chaptersForClass.length} Revised
                  </span>
                </div>
              </div>

              {/* Subject Chips + Instant Search */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedSubject('all')}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      selectedSubject === 'all'
                        ? 'bg-blue-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    All Subjects ({chaptersForClass.length})
                  </button>
                  {subjectsForClass.map((s) => (
                    <button
                      key={s.name}
                      type="button"
                      onClick={() => setSelectedSubject(s.name)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        selectedSubject === s.name
                          ? 'bg-blue-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {s.name} ({s.count})
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={`Search Class ${selectedClass} chapters...`}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:border-[#142B46] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Unified Chapter Cards Grid */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* Special Banner for Class 10 Revision Hub (82 Chapters Bookshelf) */}
              {selectedClass === '10' && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-200 bg-gradient-to-r from-violet-900 via-indigo-900 to-[#142B46] px-4 py-3 text-white shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-400/20 text-amber-300">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold">
                        Class 10 Revision Bookshelf · All 9 Subjects (82 Chapters)
                      </p>
                      <p className="text-[11px] text-violet-200">
                        Animated bookshelf with progress tracker, Exam Corner &amp; daily revision picks
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSurface('class10_hub')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 transition-colors"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Open Class 10 Hub
                  </button>
                </div>
              )}

              {catalogError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
                  Unable to load chapter catalog: {catalogError}
                </div>
              )}

              {!catalog && !catalogError ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-40 animate-pulse rounded-xl border border-slate-200 bg-white p-4"
                    />
                  ))}
                </div>
              ) : filteredChapters.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center space-y-2">
                  <BookOpen className="h-8 w-8 text-slate-300" />
                  <p className="text-sm font-bold text-slate-700">
                    No chapters match &ldquo;{searchQuery}&rdquo; in Class {selectedClass}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedSubject('all');
                    }}
                    className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                  {filteredChapters.map((ch) => {
                    const isDone = Boolean(revisedMap[ch.id]);
                    return (
                      <article
                        key={ch.id}
                        data-testid={`unified-chapter-card-${ch.id}`}
                        className={`group rounded-xl border bg-white p-4 flex flex-col justify-between gap-3 transition-all hover:shadow-md ${
                          isDone
                            ? 'border-emerald-300 bg-emerald-50/25'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold text-white"
                              style={{ backgroundColor: ch.color }}
                            >
                              {ch.subject} · Ch {ch.chLabel || ch.chapterNo}
                            </span>
                            <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={isDone}
                                onChange={() => toggleRevised(ch.id)}
                                className="h-3.5 w-3.5 rounded accent-emerald-600"
                              />
                              Done
                            </label>
                          </div>

                          <h4 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                            {ch.title}
                          </h4>

                          {ch.summary && (
                            <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                              {ch.summary}
                            </p>
                          )}

                          {/* Unified Resource Badges (shows everything available in ONE place) */}
                          <div className="flex flex-wrap items-center gap-1 pt-0.5">
                            {ch.hasLesson && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-semibold text-blue-900">
                                <BookOpenCheck className="h-2.5 w-2.5" />
                                Lesson
                              </span>
                            )}
                            {ch.storyboardUrl && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 border border-violet-200 px-2 py-0.5 text-[10px] font-semibold text-violet-900">
                                <Clapperboard className="h-2.5 w-2.5" />
                                Storyboard
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                              <FlaskConical className="h-2.5 w-2.5" />
                              Games + Lab
                            </span>
                          </div>
                        </div>

                        {/* One-Click Direct Action Row */}
                        <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100">
                          <button
                            type="button"
                            data-testid={`open-unified-chapter-${ch.id}`}
                            onClick={() => openChapter(ch)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#142B46] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1E3B5C] transition-colors"
                          >
                            <Play className="h-3 w-3 fill-current" />
                            Open Chapter
                          </button>
                          {ch.storyboardUrl && ch.hasLesson && (
                            <button
                              type="button"
                              onClick={() => openChapter(ch, 'storyboard')}
                              title="Jump directly to Animated Storyboard"
                              className="inline-flex items-center justify-center rounded-lg bg-violet-100 px-2.5 py-2 text-xs font-bold text-violet-900 hover:bg-violet-200 transition-colors"
                            >
                              <Clapperboard className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Teacher / Staff Content Edit Query Modal & Tracker Drawer */}
      {isStaff && (
        <>
          <RaiseContentQueryModal
            isOpen={queryModalOpen}
            onClose={() => setQueryModalOpen(false)}
            context={currentQueryContext}
            onSubmitted={(created) => {
              setQueries((prev) => [created, ...prev]);
            }}
          />
          <ContentQueriesDrawer
            isOpen={queriesDrawerOpen}
            onClose={() => setQueriesDrawerOpen(false)}
            queries={queries}
            canReview={canReviewQueries}
            onRefresh={refreshQueries}
            onOpenNewQuery={() => setQueryModalOpen(true)}
          />
        </>
      )}
    </div>
  );
};
