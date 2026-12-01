import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  ExternalLink,
  Play,
  Search,
  Sparkles,
} from 'lucide-react';

export interface StoryboardChapterItem {
  id: string;
  number: number;
  title: string;
  fullTitle: string;
  summary: string;
  url: string;
  sizeKB: number;
}

export interface StoryboardCollection {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  classRange: string;
  language: string;
  accent: string;
  chapterCount: number;
  chapters: StoryboardChapterItem[];
}

export interface StoryboardsManifest {
  version: string;
  generatedAt: string;
  totalAnimatedChapters: number;
  collections: StoryboardCollection[];
  class10HubPath: string;
}

interface ChapterStoryboardsViewProps {
  userId: string;
  defaultClassLevel?: string | null;
  onOpenClass10Chapter?: (subject: string, chapterTitle: string) => void;
}

const STORAGE_PREFIX = 'rai_storyboards_revised_v1_';

function loadRevisedMap(userId: string): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${userId}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export const ChapterStoryboardsView: React.FC<ChapterStoryboardsViewProps> = ({
  userId,
  defaultClassLevel,
  onOpenClass10Chapter,
}) => {
  const [manifest, setManifest] = useState<StoryboardsManifest | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>(() =>
    defaultClassLevel === '10' ? 'class10-hub' : 'all',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [revisedMap, setRevisedMap] = useState<Record<string, boolean>>(() =>
    loadRevisedMap(userId),
  );
  const [activeSelection, setActiveSelection] = useState<{
    collectionId: string;
    chapterId: string;
  } | null>(null);

  useEffect(() => {
    setRevisedMap(loadRevisedMap(userId));
  }, [userId]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    fetch('/storyboards/manifest.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<StoryboardsManifest>;
      })
      .then((data) => {
        if (!cancelled) {
          setManifest(data);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Unable to load storyboards catalog.');
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const payload = event.data;
      if (payload && typeof payload === 'object' && payload.type === 'RAI_SB_OPEN_CLASS10') {
        const subj = typeof payload.subject === 'string' ? payload.subject : 'Class 10';
        const chTitle = typeof payload.chapterTitle === 'string' ? payload.chapterTitle : '';
        onOpenClass10Chapter?.(subj, chTitle);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onOpenClass10Chapter]);

  function toggleRevised(chapterId: string) {
    setRevisedMap((prev) => {
      const next = { ...prev, [chapterId]: !prev[chapterId] };
      try {
        localStorage.setItem(`${STORAGE_PREFIX}${userId}`, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }

  const totalRevisedCount = useMemo(
    () => Object.values(revisedMap).filter(Boolean).length,
    [revisedMap],
  );

  const activeCollection = useMemo(() => {
    if (!manifest || !activeSelection) return null;
    return manifest.collections.find((c) => c.id === activeSelection.collectionId) || null;
  }, [manifest, activeSelection]);

  const activeChapterIndex = useMemo(() => {
    if (!activeCollection || !activeSelection) return -1;
    return activeCollection.chapters.findIndex((ch) => ch.id === activeSelection.chapterId);
  }, [activeCollection, activeSelection]);

  const activeChapter =
    activeCollection && activeChapterIndex >= 0
      ? activeCollection.chapters[activeChapterIndex]
      : null;

  const filteredCollections = useMemo(() => {
    if (!manifest) return [];
    const q = searchQuery.trim().toLowerCase();
    return manifest.collections
      .filter((col) => activeFilter === 'all' || col.id === activeFilter)
      .map((col) => ({
        ...col,
        chapters: col.chapters.filter((ch) => {
          if (!q) return true;
          return `${ch.title} ${ch.fullTitle} ${ch.summary} ${col.title} ${col.subtitle}`
            .toLowerCase()
            .includes(q);
        }),
      }))
      .filter((col) => col.chapters.length > 0);
  }, [manifest, activeFilter, searchQuery]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-[#fbfaf7] p-8 text-sm text-slate-600">
        Loading Chapter Storyboards catalog…
      </div>
    );
  }

  if (loadError || !manifest) {
    return (
      <div className="flex h-full items-center justify-center bg-[#fbfaf7] p-8 text-sm text-rose-700">
        Failed to load Chapter Storyboards: {loadError || 'Catalog unavailable.'}
      </div>
    );
  }

  // Full-bleed interactive Chapter Storyboard Player
  if (activeCollection && activeChapter) {
    const prevChapter =
      activeChapterIndex > 0 ? activeCollection.chapters[activeChapterIndex - 1] : null;
    const nextChapter =
      activeChapterIndex < activeCollection.chapters.length - 1
        ? activeCollection.chapters[activeChapterIndex + 1]
        : null;
    const isDone = Boolean(revisedMap[activeChapter.id]);

    return (
      <div className="flex h-full flex-col bg-[#fbfaf7]" data-testid="storyboard-player-stage">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setActiveSelection(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Storyboards
            </button>
            <span
              className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shrink-0"
              style={{ backgroundColor: activeCollection.accent }}
            >
              {activeCollection.title} · Ch {activeChapter.number}
            </span>
            <h3 className="text-sm font-bold text-slate-900 truncate">{activeChapter.title}</h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleRevised(activeChapter.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                isDone
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isDone ? 'Revised' : 'Mark Revised'}
            </button>

            <button
              type="button"
              disabled={!prevChapter}
              onClick={() =>
                prevChapter &&
                setActiveSelection({
                  collectionId: activeCollection.id,
                  chapterId: prevChapter.id,
                })
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={!nextChapter}
              onClick={() =>
                nextChapter &&
                setActiveSelection({
                  collectionId: activeCollection.id,
                  chapterId: nextChapter.id,
                })
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <a
              href={activeChapter.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Tab
            </a>
          </div>
        </div>

        <iframe
          key={activeChapter.id}
          src={activeChapter.url}
          title={activeChapter.fullTitle}
          data-testid="storyboard-chapter-iframe"
          className="flex-1 w-full border-0 bg-[#faf9f5]"
          allow="fullscreen"
        />
      </div>
    );
  }

  return (
    <div
      className="flex h-full flex-col bg-[#fbfaf7] overflow-hidden"
      data-testid="chapter-storyboards-hub"
    >
      {/* Storyboards Filter & Search Toolbar */}
      <div className="border-b border-slate-200 bg-white px-4 py-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-800">
              <Clapperboard className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Interactive Chapter Storyboards &amp; Revision Hub
              </h3>
              <p className="text-[11px] text-slate-500">
                {manifest.totalAnimatedChapters} optimized chapter storyboards (instant per-chapter load) + Class 10 Revision Bookshelf (82 chapters)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {totalRevisedCount} / {manifest.totalAnimatedChapters} Revised
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeFilter === 'all'
                  ? 'bg-[#142B46] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Storyboards ({manifest.totalAnimatedChapters})
            </button>
            {manifest.collections.map((col) => (
              <button
                key={col.id}
                type="button"
                data-testid={`storyboard-filter-${col.slug}`}
                onClick={() => setActiveFilter(col.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeFilter === col.id
                    ? 'text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
                style={activeFilter === col.id ? { backgroundColor: col.accent } : undefined}
              >
                {col.title} ({col.chapterCount})
              </button>
            ))}
            <button
              type="button"
              data-testid="storyboard-filter-class10"
              onClick={() => setActiveFilter('class10-hub')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeFilter === 'class10-hub'
                  ? 'bg-violet-700 text-white shadow-xs'
                  : 'bg-violet-50 border border-violet-200 text-violet-900 hover:bg-violet-100'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Class 10 Revision Hub (82)
            </button>
          </div>

          {activeFilter !== 'class10-hub' && (
            <div className="relative w-full sm:w-64">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chapter or topic..."
                className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs focus:border-[#142B46] focus:outline-none"
              />
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      {activeFilter === 'class10-hub' ? (
        <iframe
          src={manifest.class10HubPath}
          title="Rai Plus · Class 10 Revision Hub (82 Chapters · 9 Subjects)"
          data-testid="storyboard-class10-hub-iframe"
          className="flex-1 w-full border-0 bg-[#3b1d6e]"
          allow="fullscreen"
        />
      ) : (
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-6">
          {filteredCollections.map((col) => {
            const doneInCol = col.chapters.filter((ch) => revisedMap[ch.id]).length;
            return (
              <section key={col.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: col.accent }}
                    />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{col.title}</h4>
                      <p className="text-[11px] text-slate-500">{col.subtitle}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                    {doneInCol} / {col.chapters.length} revised
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {col.chapters.map((ch) => {
                    const isDone = Boolean(revisedMap[ch.id]);
                    return (
                      <div
                        key={ch.id}
                        className={`group rounded-xl border p-3.5 flex flex-col justify-between gap-3 transition-all hover:shadow-md ${
                          isDone
                            ? 'border-emerald-200 bg-emerald-50/40'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="inline-flex h-6 items-center rounded-md px-2 text-[11px] font-bold text-white"
                              style={{ backgroundColor: col.accent }}
                            >
                              Ch {ch.number}
                            </span>
                            <span className="text-[10px] font-medium text-slate-400">
                              {ch.sizeKB} KB · Animated
                            </span>
                          </div>
                          <h5 className="text-xs font-bold text-slate-900 leading-snug line-clamp-2">
                            {ch.title}
                          </h5>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                          <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={isDone}
                              onChange={() => toggleRevised(ch.id)}
                              className="h-3.5 w-3.5 rounded accent-emerald-600"
                            />
                            Revised
                          </label>
                          <button
                            type="button"
                            data-testid={`open-storyboard-${ch.id}`}
                            onClick={() =>
                              setActiveSelection({
                                collectionId: col.id,
                                chapterId: ch.id,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1E3B5C] transition-colors"
                          >
                            <Play className="h-3 w-3 fill-current" />
                            Open Storyboard
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {filteredCollections.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500 space-y-2">
              <BookOpen className="h-8 w-8 text-slate-300" />
              <p className="text-sm font-semibold">No storyboards match &ldquo;{searchQuery}&rdquo;.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
