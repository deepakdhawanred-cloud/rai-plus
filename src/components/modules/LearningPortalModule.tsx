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
  PanelLeftClose,
  PanelLeftOpen,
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
import { compareChapterOrder, compareSubjectsCanonical } from '../../utils/chapterSorting';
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
type QuickFilterChip = 'all' | 'storyboards' | 'unrevised' | 'revised';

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

interface LastOpenedChapterState {
  chapterId: string;
  cls: string;
  mode: ChapterModeTab;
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
const LAST_CHAPTER_PREFIX = 'rai_hub_last_ch_v1_';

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

function loadLastOpened(userId: string): LastOpenedChapterState | null {
  try {
    const raw = localStorage.getItem(`${LAST_CHAPTER_PREFIX}${userId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LastOpenedChapterState>;
    if (parsed && typeof parsed.chapterId === 'string' && typeof parsed.cls === 'string') {
      return {
        chapterId: parsed.chapterId,
        cls: parsed.cls,
        mode:
          parsed.mode === 'storyboard' || parsed.mode === 'games' ? parsed.mode : 'lesson',
      };
    }
    return null;
  } catch {
    return null;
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

  const [selectedClass, setSelectedClass] = useState<string>(defaultSelectedClass);
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [quickFilter, setQuickFilter] = useState<QuickFilterChip>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [revisedMap, setRevisedMap] = useState<Record<string, boolean>>(() =>
    loadRevised(activeUser.id),
  );
  const [lastOpened, setLastOpened] = useState<LastOpenedChapterState | null>(() =>
    loadLastOpened(activeUser.id),
  );

  // Hybrid B: Active Split-Pane Chapter Player state
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [chapterMode, setChapterMode] = useState<ChapterModeTab>('lesson');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [sidebarSearch, setSidebarSearch] = useState<string>('');
  const [iframeLoading, setIframeLoading] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [reloadKey, setReloadKey] = useState<number>(0);

  // Teacher / Staff Content Edit Query state
  const [queries, setQueries] = useState<ContentEditQueryRecord[]>([]);
  const [canReviewQueries, setCanReviewQueries] = useState<boolean>(false);
  const [queryModalOpen, setQueryModalOpen] = useState<boolean>(false);
  const [queriesDrawerOpen, setQueriesDrawerOpen] = useState<boolean>(false);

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

  useEffect(() => {
    setSelectedClass(defaultSelectedClass);
  }, [defaultSelectedClass]);

  useEffect(() => {
    setRevisedMap(loadRevised(activeUser.id));
    setLastOpened(loadLastOpened(activeUser.id));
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
        setQuickFilter('all');
        setSearchQuery(chTitle);
        setActiveChapterId(null);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // Chapters belonging to the active class — sorted systematically by Subject -> Section -> Chapter No.
  const chaptersForClass = useMemo(() => {
    if (!catalog) return [];
    return catalog.chapters
      .filter(
        (ch) => ch.cls === selectedClass || Boolean(ch.alsoClasses?.includes(selectedClass)),
      )
      .sort((a, b) => compareChapterOrder(a, b));
  }, [catalog, selectedClass]);

  const subjectsForClass = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ch of chaptersForClass) {
      counts.set(ch.subject, (counts.get(ch.subject) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => compareSubjectsCanonical(a.name, b.name));
  }, [chaptersForClass]);

  const storyboardCountInClass = useMemo(
    () => chaptersForClass.filter((ch) => Boolean(ch.storyboardUrl)).length,
    [chaptersForClass],
  );

  const revisedInClassCount = useMemo(
    () => chaptersForClass.filter((ch) => Boolean(revisedMap[ch.id])).length,
    [chaptersForClass, revisedMap],
  );

  const masteryPct =
    chaptersForClass.length > 0
      ? Math.round((revisedInClassCount / chaptersForClass.length) * 100)
      : 0;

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
      if (quickFilter === 'storyboards' && !ch.storyboardUrl) return false;
      if (quickFilter === 'revised' && !revisedMap[ch.id]) return false;
      if (quickFilter === 'unrevised' && revisedMap[ch.id]) return false;
      if (q) {
        const hay = `${ch.title} ${ch.subject} ${ch.summary} ch ${ch.chapterNo}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [chaptersForClass, selectedSubject, quickFilter, revisedMap, searchQuery]);

  // Grouped chapters for Browse Mode (keeps every subject neatly separated in canonical order)
  const groupedFilteredChapters = useMemo(() => {
    const groups = new Map<string, UnifiedChapterEntry[]>();
    for (const ch of filteredChapters) {
      const list = groups.get(ch.subject) || [];
      list.push(ch);
      groups.set(ch.subject, list);
    }
    return Array.from(groups.entries()).sort((a, b) => compareSubjectsCanonical(a[0], b[0]));
  }, [filteredChapters]);

  // Grouped chapters for the Split-Pane Player left sidebar (Hybrid B)
  const sidebarGroups = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    const groups = new Map<string, UnifiedChapterEntry[]>();
    for (const ch of chaptersForClass) {
      if (q) {
        const hay = `${ch.title} ${ch.subject} ch ${ch.chapterNo}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      const list = groups.get(ch.subject) || [];
      list.push(ch);
      groups.set(ch.subject, list);
    }
    return Array.from(groups.entries()).sort((a, b) => compareSubjectsCanonical(a[0], b[0]));
  }, [chaptersForClass, sidebarSearch]);

  const activeChapter = useMemo(() => {
    if (!activeChapterId || !catalog) return null;
    return catalog.chapters.find((c) => c.id === activeChapterId) || null;
  }, [activeChapterId, catalog]);

  const activeChapterIndex = useMemo(() => {
    if (!activeChapter) return -1;
    return chaptersForClass.findIndex((c) => c.id === activeChapter.id);
  }, [activeChapter, chaptersForClass]);

  // "Continue Where You Left Off" recommendation for the active class
  const continueChapter = useMemo(() => {
    if (!catalog) return null;
    if (lastOpened) {
      const found = catalog.chapters.find(
        (c) =>
          c.id === lastOpened.chapterId &&
          (c.cls === selectedClass || Boolean(c.alsoClasses?.includes(selectedClass))),
      );
      if (found) return { chapter: found, mode: lastOpened.mode, isResumed: true };
    }
    const firstRecommended =
      chaptersForClass.find((c) => Boolean(c.storyboardUrl) && !revisedMap[c.id]) ||
      chaptersForClass.find((c) => !revisedMap[c.id]) ||
      chaptersForClass[0];
    if (!firstRecommended) return null;
    return {
      chapter: firstRecommended,
      mode: (firstRecommended.hasLesson
        ? 'lesson'
        : firstRecommended.storyboardUrl
          ? 'storyboard'
          : 'games') as ChapterModeTab,
      isResumed: false,
    };
  }, [catalog, lastOpened, selectedClass, chaptersForClass, revisedMap]);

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
    const resolvedMode: ChapterModeTab =
      preferredMode === 'storyboard' && ch.storyboardUrl
        ? 'storyboard'
        : preferredMode === 'games'
          ? 'games'
          : preferredMode === 'lesson' && ch.hasLesson
            ? 'lesson'
            : ch.hasLesson
              ? 'lesson'
              : ch.storyboardUrl
                ? 'storyboard'
                : 'games';

    setSurface('unified');
    setActiveChapterId(ch.id);
    setChapterMode(resolvedMode);
    setIframeLoading(true);

    const nextLast: LastOpenedChapterState = {
      chapterId: ch.id,
      cls: selectedClass,
      mode: resolvedMode,
    };
    setLastOpened(nextLast);
    try {
      localStorage.setItem(`${LAST_CHAPTER_PREFIX}${activeUser.id}`, JSON.stringify(nextLast));
    } catch {
      // ignore storage errors
    }
  }

  function switchChapterMode(nextMode: ChapterModeTab) {
    if (nextMode === chapterMode) return;
    setChapterMode(nextMode);
    setIframeLoading(true);
    if (activeChapter) {
      const nextLast: LastOpenedChapterState = {
        chapterId: activeChapter.id,
        cls: selectedClass,
        mode: nextMode,
      };
      setLastOpened(nextLast);
      try {
        localStorage.setItem(`${LAST_CHAPTER_PREFIX}${activeUser.id}`, JSON.stringify(nextLast));
      } catch {
        // ignore storage errors
      }
    }
  }

  // Deep-linked URLs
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
    params.set('v', '20261202-hybrid');
    return `/quick-revise/index.html?${params.toString()}`;
  }, [lockedQuickReviseClass, lockedClass, activeUser.id, activeUser.name, linkedStudent?.name, schoolName]);

  const lessonIframeSrc = useMemo(() => {
    const base = `/learning-portal/index.html?u=${encodeURIComponent(activeUser.id)}&r=${encodeURIComponent(activeUser.role)}&v=20261202-hybrid`;
    if (surface === 'portal_tool') {
      return `${base}${portalToolHash}`;
    }
    if (activeChapter?.lessonKey) {
      return `${base}#ch-${encodeURIComponent(activeChapter.lessonKey)}-learn`;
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
  }, [surface, selectedClass, selectedSubject, activeChapter, chapterMode, arenaMode]);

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
      {/* HYBRID A+B: Single Uncluttered Single-Row Top Bar */}
      <div className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-2 border-b border-slate-200 bg-[#142B46] px-3.5 py-2 text-white">
        {/* Left: Compact Brand + Role Badge */}
        <div className="flex items-center gap-2 min-w-0 shrink-0">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 border border-emerald-400/35 text-emerald-200">
            <GraduationCap className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-xs sm:text-sm font-bold tracking-tight whitespace-nowrap">
                {isStandalone
                  ? `Learning Hub · Cl. ${standaloneClass}`
                  : 'Class Learning Hub'}
              </h2>
              <span
                data-testid="learning-portal-restriction-badge"
                className="inline-flex items-center rounded-full bg-amber-400/20 border border-amber-300/35 px-2 py-0.5 text-[10px] font-bold text-amber-100 whitespace-nowrap"
              >
                {restrictionBadge}
              </span>
            </div>
            <p className="hidden 2xl:block text-[10px] text-slate-300 truncate max-w-[220px]">
              {schoolName} · {schoolBoard} {schoolSession}
            </p>
          </div>
        </div>

        {/* Center: Sleek Segmented Surface Tray (Max 3–4 Clean Tabs) */}
        <div className="inline-flex items-center gap-0.5 rounded-xl bg-white/10 p-0.5 border border-white/10 shrink-0">
          <button
            type="button"
            data-testid="hub-surface-unified"
            onClick={() => {
              setSurface('unified');
              setActiveChapterId(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
              surface === 'unified'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-200 hover:text-white'
            }`}
          >
            <BookOpenCheck className="h-3.5 w-3.5" />
            Chapters
          </button>

          <button
            type="button"
            data-testid="hub-surface-quick-revise"
            onClick={() => setSurface('quick_revise')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
              surface === 'quick_revise'
                ? 'bg-[#FF6B35] text-white shadow-xs'
                : 'text-slate-200 hover:text-white'
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            Revision Arena
          </button>

          {Boolean(data) && interactiveLabEnabled && (
            <button
              type="button"
              data-testid="hub-surface-interactive-lab"
              onClick={() => setSurface('interactive_lab')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
                surface === 'interactive_lab'
                  ? 'bg-emerald-500 text-white shadow-xs'
                  : 'text-slate-200 hover:text-white'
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
              className={`hidden md:inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
                surface === 'class10_hub'
                  ? 'bg-violet-500 text-white shadow-xs'
                  : 'text-violet-200 hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Class 10 Hub
            </button>
          )}
        </div>

        {/* Right: Secondary Role Tools + Teacher Query + Fullscreen */}
        <div className="flex items-center gap-1.5 shrink-0">
          {isStaff && (
            <button
              type="button"
              onClick={() => {
                setPortalToolHash('#monitor');
                setSurface('portal_tool');
              }}
              title="Syllabus Coverage Monitor"
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                surface === 'portal_tool' && portalToolHash === '#monitor'
                  ? 'bg-white text-slate-900'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              <LineChart className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Monitor</span>
            </button>
          )}

          {!isStaff && (
            <button
              type="button"
              onClick={() => {
                setPortalToolHash('#me');
                setSurface('portal_tool');
              }}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                surface === 'portal_tool' && portalToolHash === '#me'
                  ? 'bg-white text-slate-900'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isParent ? 'Progress' : 'My Progress'}</span>
            </button>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setPortalToolHash('#setup');
                setSurface('portal_tool');
              }}
              title="School Hub Setup"
              className={`inline-flex items-center justify-center rounded-lg p-1.5 text-xs font-semibold transition-colors ${
                surface === 'portal_tool' && portalToolHash === '#setup'
                  ? 'bg-white text-slate-900'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
            </button>
          )}

          {isStaff && (
            <>
              <button
                type="button"
                data-testid="raise-content-query-btn"
                onClick={() => setQueryModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-2.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 shadow-xs transition-colors whitespace-nowrap"
                title="Raise a content edit query for this exact page or chapter"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                <span>Raise Query</span>
              </button>

              <button
                type="button"
                data-testid="view-content-queries-btn"
                onClick={() => {
                  refreshQueries();
                  setQueriesDrawerOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1.5 text-xs font-bold text-amber-200 hover:bg-white/20 transition-colors"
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
            title="Reload Active View"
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
              ? 'w-full flex flex-col overflow-hidden h-[calc(100vh-225px)] min-h-[700px]'
              : 'w-full flex flex-col overflow-hidden h-[calc(100vh-175px)] min-h-[680px]'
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

        {/* SURFACE 1B: Merged Interactive Learning Lab */}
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

        {/* SURFACE 3: Portal Tools (Syllabus Monitor / My Progress / School Setup) */}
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

        {/* SURFACE 4A (HYBRID B): SPLIT-PANE COURSE PLAYER WITH COLLAPSIBLE CHAPTER SIDEBAR */}
        {surface === 'unified' && activeChapter && (
          <div className="flex-1 flex overflow-hidden" data-testid="unified-chapter-studio">
            {/* Left Collapsible Subject & Chapter Tree Sidebar */}
            {sidebarOpen && (
              <aside
                data-testid="chapter-player-sidebar"
                className="hidden md:flex w-72 shrink-0 flex-col border-r border-slate-200 bg-white overflow-hidden"
              >
                <div className="p-3 border-b border-slate-100 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#142B46]">
                      Class {selectedClass} Chapters ({chaptersForClass.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveChapterId(null)}
                      className="text-[11px] font-semibold text-blue-900 hover:underline"
                    >
                      Grid View
                    </button>
                  </div>
                  <div className="relative">
                    <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-2" />
                    <input
                      type="search"
                      value={sidebarSearch}
                      onChange={(e) => setSidebarSearch(e.target.value)}
                      placeholder="Quick jump chapter..."
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-7 pr-2.5 py-1 text-xs text-slate-900 focus:border-[#142B46] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-2 space-y-3">
                  {sidebarGroups.map(([subjName, list]) => (
                    <div key={subjName} className="space-y-1">
                      <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {subjName} ({list.length})
                      </p>
                      {list.map((ch) => {
                        const isCurrent = ch.id === activeChapter.id;
                        const isDone = Boolean(revisedMap[ch.id]);
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            data-testid={`sidebar-chapter-${ch.id}`}
                            onClick={() => openChapter(ch)}
                            className={`w-full text-left rounded-lg px-2.5 py-2 text-xs transition-colors flex items-center justify-between gap-2 ${
                              isCurrent
                                ? 'bg-[#142B46] text-white font-bold shadow-xs'
                                : 'text-slate-700 hover:bg-slate-100 font-medium'
                            }`}
                          >
                            <span className="truncate">
                              <span className={isCurrent ? 'text-amber-300 mr-1.5' : 'text-slate-400 mr-1.5'}>
                                {isDone ? '✓' : `Ch ${ch.chLabel || ch.chapterNo}`}
                              </span>
                              {ch.title}
                            </span>
                            {ch.storyboardUrl && (
                              <Clapperboard
                                className={`h-3.5 w-3.5 shrink-0 ${
                                  isCurrent ? 'text-amber-300' : 'text-violet-600'
                                }`}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </aside>
            )}

            {/* Right Live Chapter Player Stage */}
            <div className="flex-1 min-w-0 flex flex-col overflow-hidden bg-white">
              {/* Sleek Distraction-Free Studio Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3.5 py-2">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    data-testid="toggle-player-sidebar-btn"
                    onClick={() => setSidebarOpen((s) => !s)}
                    title={sidebarOpen ? 'Hide Chapter Sidebar' : 'Show Chapter Sidebar'}
                    className="hidden md:inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-700 hover:bg-slate-100"
                  >
                    {sidebarOpen ? (
                      <PanelLeftClose className="h-4 w-4" />
                    ) : (
                      <PanelLeftOpen className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    data-testid="back-to-chapters-btn"
                    onClick={() => setActiveChapterId(null)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Class {selectedClass}
                  </button>
                  <span
                    className="inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold text-white shrink-0"
                    style={{ backgroundColor: activeChapter.color }}
                  >
                    {activeChapter.subject} · Ch {activeChapter.chLabel || activeChapter.chapterNo}
                  </span>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                    {activeChapter.title}
                  </h3>
                </div>

                {/* Centered 3-Mode Resource Switcher */}
                <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 border border-slate-200">
                  {activeChapter.hasLesson && (
                    <button
                      type="button"
                      data-testid="chapter-mode-lesson"
                      onClick={() => switchChapterMode('lesson')}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                        chapterMode === 'lesson'
                          ? 'bg-[#142B46] text-white shadow-xs'
                          : 'text-slate-700 hover:text-slate-900'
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
                      onClick={() => switchChapterMode('storyboard')}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                        chapterMode === 'storyboard'
                          ? 'bg-violet-700 text-white shadow-xs'
                          : 'text-violet-900 hover:bg-violet-100/70'
                      }`}
                    >
                      <Clapperboard className="h-3.5 w-3.5" />
                      Storyboard
                    </button>
                  )}

                  <button
                    type="button"
                    data-testid="chapter-mode-games"
                    onClick={() => switchChapterMode('games')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                      chapterMode === 'games'
                        ? 'bg-[#FF6B35] text-white shadow-xs'
                        : 'text-amber-900 hover:bg-amber-100/70'
                    }`}
                  >
                    <FlaskConical className="h-3.5 w-3.5" />
                    Games + Lab
                  </button>
                </div>

                {/* Right Compact Player Actions */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleRevised(activeChapter.id)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                      revisedMap[activeChapter.id]
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {revisedMap[activeChapter.id] ? 'Revised' : 'Mark Done'}
                  </button>

                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={activeChapterIndex <= 0}
                      onClick={() => {
                        if (activeChapterIndex > 0) {
                          openChapter(chaptersForClass[activeChapterIndex - 1]);
                        }
                      }}
                      className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-35"
                      title="Previous Chapter"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={
                        activeChapterIndex < 0 || activeChapterIndex >= chaptersForClass.length - 1
                      }
                      onClick={() => {
                        if (
                          activeChapterIndex >= 0 &&
                          activeChapterIndex < chaptersForClass.length - 1
                        ) {
                          openChapter(chaptersForClass[activeChapterIndex + 1]);
                        }
                      }}
                      className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-35"
                      title="Next Chapter"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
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
                    title="Open in new tab"
                    className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {/* Active Resource Stage with Smooth Loading Overlay */}
              <div className="relative flex-1 flex flex-col overflow-hidden">
                {iframeLoading && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-white/85 backdrop-blur-2xs">
                    <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs">
                      <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#142B46]" />
                      Loading {activeChapter.title}…
                    </div>
                  </div>
                )}

                {chapterMode === 'storyboard' && activeChapter.storyboardUrl ? (
                  <iframe
                    key={`sb-${activeChapter.id}-${reloadKey}`}
                    src={activeChapter.storyboardUrl}
                    onLoad={() => setIframeLoading(false)}
                    data-testid="storyboard-chapter-iframe"
                    title={activeChapter.storyboardTitle || activeChapter.title}
                    className="flex-1 w-full border-0 block bg-[#faf9f5]"
                    allow="fullscreen"
                  />
                ) : chapterMode === 'games' ? (
                  <iframe
                    key={`qr-ch-${activeChapter.id}-${reloadKey}`}
                    src={quickReviseSrc}
                    onLoad={() => setIframeLoading(false)}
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
                    onLoad={() => setIframeLoading(false)}
                    data-token={token}
                    data-testid="learning-portal-chapters-iframe"
                    title={`Lesson & Visuals · ${activeChapter.title}`}
                    className="flex-1 w-full border-0 block bg-[#fbfaf7]"
                    allow="fullscreen"
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {/* SURFACE 4B (HYBRID A): CALM MASTERY STUDIO DIRECTORY */}
        {surface === 'unified' && !activeChapter && (
          <div className="flex-1 flex flex-col overflow-hidden" data-testid="unified-hub-directory">
            {/* Compact Sticky Class + Subject + Quick Filter Bar */}
            <div className="border-b border-slate-200 bg-white px-4 sm:px-5 py-3 space-y-2.5">
              {/* Row 1: Class Pills (horizontally scrollable on mobile) + Search */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 max-w-full">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-0.5">
                    Class
                  </span>
                  {lockedClass ? (
                    <span className="inline-flex items-center rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white shrink-0">
                      Class {lockedClass}
                    </span>
                  ) : (
                    ALL_CLASSES.map((cls) => {
                      const active = selectedClass === cls;
                      return (
                        <button
                          key={cls}
                          type="button"
                          data-testid={`class-pill-${cls}`}
                          onClick={() => {
                            setSelectedClass(cls);
                            setSelectedSubject('all');
                            setQuickFilter('all');
                          }}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors shrink-0 ${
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

                <div className="relative w-full sm:w-64">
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

              {/* Row 2: Subject Chips + Quick Content Filters */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 max-w-full">
                  <button
                    type="button"
                    onClick={() => setSelectedSubject('all')}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors shrink-0 ${
                      selectedSubject === 'all'
                        ? 'bg-blue-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    All ({chaptersForClass.length})
                  </button>
                  {subjectsForClass.map((s) => (
                    <button
                      key={s.name}
                      type="button"
                      onClick={() => setSelectedSubject(s.name)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors shrink-0 ${
                        selectedSubject === s.name
                          ? 'bg-blue-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {s.name} ({s.count})
                    </button>
                  ))}
                </div>

                {/* Quick Filter Chips */}
                <div className="flex items-center gap-1 shrink-0">
                  {storyboardCountInClass > 0 && (
                    <button
                      type="button"
                      data-testid="quick-filter-storyboards"
                      onClick={() =>
                        setQuickFilter((f) => (f === 'storyboards' ? 'all' : 'storyboards'))
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                        quickFilter === 'storyboards'
                          ? 'bg-violet-700 text-white'
                          : 'bg-violet-50 border border-violet-200 text-violet-900 hover:bg-violet-100'
                      }`}
                    >
                      <Clapperboard className="h-3 w-3" />
                      Storyboards ({storyboardCountInClass})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setQuickFilter((f) => (f === 'unrevised' ? 'all' : 'unrevised'))
                    }
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      quickFilter === 'unrevised'
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Pending
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setQuickFilter((f) => (f === 'revised' ? 'all' : 'revised'))
                    }
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      quickFilter === 'revised'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    Revised ({revisedInClassCount})
                  </button>
                </div>
              </div>
            </div>

            {/* Scrollable Body: Continue Learning + Class Mastery + Chapter Cards */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* Calm Mastery Hero Strip: Continue Learning + Live Mastery Progress Bar */}
              {continueChapter && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3" data-testid="continue-learning-strip">
                  <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white px-4 py-3 flex items-center justify-between gap-3 shadow-2xs">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-blue-900">
                        {continueChapter.isResumed
                          ? 'Continue Where You Left Off'
                          : 'Recommended Next Chapter'}
                      </p>
                      <p className="text-sm font-bold text-slate-900 truncate mt-0.5">
                        {continueChapter.chapter.subject} · Ch{' '}
                        {continueChapter.chapter.chLabel || continueChapter.chapter.chapterNo}:{' '}
                        {continueChapter.chapter.title}
                      </p>
                    </div>
                    <button
                      type="button"
                      data-testid="continue-learning-btn"
                      onClick={() => openChapter(continueChapter.chapter, continueChapter.mode)}
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[#142B46] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1E3B5C] transition-colors"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      {continueChapter.isResumed ? 'Resume' : 'Start'}
                    </button>
                  </div>

                  <div className="lg:col-span-5 rounded-xl border border-emerald-200 bg-emerald-50/50 px-4 py-3 flex flex-col justify-center gap-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-950">
                        Class {selectedClass} Mastery Progress
                      </span>
                      <span className="font-mono font-bold text-emerald-800">
                        {revisedInClassCount} / {chaptersForClass.length} ({masteryPct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-emerald-200/70 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                        style={{ width: `${masteryPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Special Featured Banner for Class 10 Revision Bookshelf */}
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
                        Animated bookshelf with progress tracker, Exam Corner &amp; daily picks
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
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white p-4"
                    />
                  ))}
                </div>
              ) : filteredChapters.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center space-y-2">
                  <BookOpen className="h-8 w-8 text-slate-300" />
                  <p className="text-sm font-bold text-slate-700">
                    No chapters match your current filter in Class {selectedClass}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedSubject('all');
                      setQuickFilter('all');
                    }}
                    className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                /* Calm Subject-Grouped 3-Column Chapter Grid with 3px Subject Accent & Direct Mode Chips */
                <div className="space-y-6">
                  {groupedFilteredChapters.map(([subjectName, subjectChapters]) => {
                    const subjColor = subjectChapters[0]?.color || '#142B46';
                    const subjRevised = subjectChapters.filter((c) => Boolean(revisedMap[c.id])).length;
                    const showSectionHeader =
                      selectedSubject === 'all' && groupedFilteredChapters.length > 1;
                    return (
                      <section
                        key={subjectName}
                        data-testid={`subject-group-${subjectName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                        className="space-y-3"
                      >
                        {showSectionHeader && (
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                            <div className="flex items-center gap-2.5">
                              <span
                                className="h-3 w-3 rounded-full shrink-0"
                                style={{ backgroundColor: subjColor }}
                              />
                              <h3 className="text-sm font-extrabold tracking-tight text-slate-900">
                                {subjectName}
                              </h3>
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                                {subjectChapters.length}{' '}
                                {subjectChapters.length === 1 ? 'Chapter' : 'Chapters'}
                              </span>
                              {subjRevised > 0 && (
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                                  {subjRevised} Revised
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedSubject(subjectName)}
                              className="text-[11px] font-bold text-blue-900 hover:underline"
                            >
                              Focus {subjectName} →
                            </button>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                          {subjectChapters.map((ch) => {
                            const isDone = Boolean(revisedMap[ch.id]);
                            return (
                              <article
                                key={ch.id}
                                data-testid={`unified-chapter-card-${ch.id}`}
                                className={`group rounded-xl border bg-white overflow-hidden flex flex-col justify-between transition-all hover:shadow-md ${
                                  isDone
                                    ? 'border-emerald-300 bg-emerald-50/15'
                                    : 'border-slate-200 hover:border-slate-300'
                                }`}
                              >
                                <div>
                                  <div className="h-1 w-full" style={{ backgroundColor: ch.color }} />
                                  <div className="p-4 space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                      <span
                                        className="text-[11px] font-extrabold uppercase tracking-wide"
                                        style={{ color: ch.color }}
                                      >
                                        {ch.subject} · Ch {ch.chLabel || ch.chapterNo}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => toggleRevised(ch.id)}
                                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold transition-colors ${
                                          isDone
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-800'
                                        }`}
                                      >
                                        <CheckCircle2 className="h-3 w-3" />
                                        {isDone ? 'Revised' : 'Mark Done'}
                                      </button>
                                    </div>

                                    <h4 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                                      {ch.title}
                                    </h4>

                                    {ch.summary && (
                                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                                        {ch.summary}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                {/* Direct 1-Click Mode Launch Chips */}
                                <div className="px-4 pb-3.5 pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                                  {ch.hasLesson && (
                                    <button
                                      type="button"
                                      data-testid={`open-unified-chapter-${ch.id}`}
                                      onClick={() => openChapter(ch, 'lesson')}
                                      className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#1E3B5C] transition-colors"
                                    >
                                      <BookOpenCheck className="h-3 w-3" />
                                      Lesson
                                    </button>
                                  )}

                                  {ch.storyboardUrl && (
                                    <button
                                      type="button"
                                      data-testid={
                                        !ch.hasLesson ? `open-unified-chapter-${ch.id}` : undefined
                                      }
                                      onClick={() => openChapter(ch, 'storyboard')}
                                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                                        !ch.hasLesson
                                          ? 'bg-violet-700 text-white hover:bg-violet-800'
                                          : 'bg-violet-100 text-violet-900 hover:bg-violet-200'
                                      }`}
                                    >
                                      <Clapperboard className="h-3 w-3" />
                                      Storyboard
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => openChapter(ch, 'games')}
                                    className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1.5 text-[11px] font-bold text-amber-950 hover:bg-amber-200 transition-colors"
                                  >
                                    <FlaskConical className="h-3 w-3" />
                                    Games
                                  </button>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      </section>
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
