import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Building2,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  GripVertical,
  LayoutGrid,
  Lock,
  Mail,
  MessageCircle,
  Palette,
  Phone,
  Plus,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { WorkspaceData } from '../../types/workspace';
import type {
  OnboardedSchoolWebsiteSummary,
  WebsiteBorderRadius,
  WebsiteCustomizationConfig,
  WebsiteFeatureItem,
  WebsiteFontPairing,
  WebsiteHeroStyle,
  WebsitePresetTheme,
  WebsiteSectionBlock,
} from '../../types/websiteBuilder';
import { apiRequest } from '../../utils/api';

interface WebsiteBuilderModuleProps {
  data: WorkspaceData;
  token: string;
}

const PRESET_THEMES: Array<{
  id: WebsitePresetTheme;
  label: string;
  primaryColor: string;
  accentColor: string;
  surfaceColor: string;
}> = [
  {
    id: 'royal_navy',
    label: 'Royal Navy & Gold',
    primaryColor: '#142B46',
    accentColor: '#D6B66D',
    surfaceColor: '#FAF8F3',
  },
  {
    id: 'emerald_heritage',
    label: 'Emerald Heritage',
    primaryColor: '#0F3D35',
    accentColor: '#F59E0B',
    surfaceColor: '#F6FBF9',
  },
  {
    id: 'crimson_scholar',
    label: 'Crimson Scholar',
    primaryColor: '#4C1D24',
    accentColor: '#F59E0B',
    surfaceColor: '#FDF8F6',
  },
  {
    id: 'midnight_indigo',
    label: 'Midnight Indigo',
    primaryColor: '#1E1B4B',
    accentColor: '#38BDF8',
    surfaceColor: '#F8FAFC',
  },
];

const FEATURE_ICON_OPTIONS: Array<{ value: WebsiteFeatureItem['iconKey']; label: string }> = [
  { value: 'academics', label: 'Academics & Learning' },
  { value: 'stem', label: 'Labs & STEM' },
  { value: 'transport', label: 'Transport & GPS' },
  { value: 'safety', label: 'Campus Safety' },
  { value: 'sports', label: 'Sports & Activities' },
  { value: 'transparency', label: 'Fees & Governance' },
  { value: 'leadership', label: 'Counselling & Leadership' },
  { value: 'digital', label: 'AI & Digital Tools' },
];

function reorderList<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= list.length || toIndex >= list.length) {
    return list;
  }
  const copy = [...list];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

export const WebsiteBuilderModule: React.FC<WebsiteBuilderModuleProps> = ({ data, token }) => {
  const isCoo = data.user.role === 'super_admin';
  const ownSchoolId = data.activeSchool.id;

  // COO top-level view: Main Public Website vs Onboarded Schools Panel
  const [cooMode, setCooMode] = useState<'public_main' | 'onboarded_schools'>('public_main');
  const [editingSchoolId, setEditingSchoolId] = useState<string | null>(
    isCoo ? null : ownSchoolId,
  );
  const [editingSchoolLivePath, setEditingSchoolLivePath] = useState<string>('/');

  const [config, setConfig] = useState<WebsiteCustomizationConfig | null>(null);
  const [onboardedSchools, setOnboardedSchools] = useState<OnboardedSchoolWebsiteSummary[]>([]);
  const [schoolSearch, setSchoolSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [editorTab, setEditorTab] = useState<'layout' | 'design' | 'contact' | 'features'>('layout');
  const [dragSectionIdx, setDragSectionIdx] = useState<number | null>(null);
  const [dragOverSectionIdx, setDragOverSectionIdx] = useState<number | null>(null);
  const [dragFeatureIdx, setDragFeatureIdx] = useState<number | null>(null);
  const [dragOverFeatureIdx, setDragOverFeatureIdx] = useState<number | null>(null);

  // Add New Custom Section form
  const [newSecTitle, setNewSecTitle] = useState('');
  const [newSecSubtitle, setNewSecSubtitle] = useState('');
  const [newSecCta, setNewSecCta] = useState('');

  // Add New Feature form
  const [newFeatTitle, setNewFeatTitle] = useState('');
  const [newFeatBadge, setNewFeatBadge] = useState('New Feature');
  const [newFeatDesc, setNewFeatDesc] = useState('');
  const [newFeatMetric, setNewFeatMetric] = useState('');
  const [newFeatIcon, setNewFeatIcon] = useState<WebsiteFeatureItem['iconKey']>('digital');

  const loadOnboardedSchools = useCallback(async () => {
    if (!isCoo) return;
    try {
      const res = await apiRequest<{ schools: OnboardedSchoolWebsiteSummary[] }>(
        '/api/website-builder/schools',
        { method: 'GET' },
        token,
      );
      setOnboardedSchools(res.schools || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load onboarded schools panel.');
    }
  }, [isCoo, token]);

  const loadConfig = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      if (isCoo && cooMode === 'public_main' && !editingSchoolId) {
        const res = await apiRequest<{ config: WebsiteCustomizationConfig }>(
          '/api/website-builder/public',
          { method: 'GET' },
          token,
        );
        setConfig(res.config);
        setEditingSchoolLivePath('/');
      } else {
        const targetId = isCoo ? editingSchoolId || ownSchoolId : ownSchoolId;
        const res = await apiRequest<{
          config: WebsiteCustomizationConfig;
          livePath: string;
        }>(`/api/website-builder/school/${encodeURIComponent(targetId)}`, { method: 'GET' }, token);
        setConfig(res.config);
        setEditingSchoolLivePath(res.livePath || '/');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load website configuration.');
    } finally {
      setLoading(false);
    }
  }, [isCoo, cooMode, editingSchoolId, ownSchoolId, token]);

  useEffect(() => {
    if (isCoo) {
      void loadOnboardedSchools();
    }
  }, [isCoo, loadOnboardedSchools]);

  useEffect(() => {
    if (isCoo && cooMode === 'onboarded_schools' && !editingSchoolId) {
      setLoading(false);
      return;
    }
    void loadConfig();
  }, [isCoo, cooMode, editingSchoolId, loadConfig]);

  async function handleSave() {
    if (!config) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const endpoint =
        config.siteType === 'public_main'
          ? '/api/website-builder/public'
          : `/api/website-builder/school/${encodeURIComponent(config.siteId)}`;
      const res = await apiRequest<{ config: WebsiteCustomizationConfig; livePath?: string }>(
        endpoint,
        {
          method: 'PUT',
          body: JSON.stringify(config),
        },
        token,
      );
      setConfig(res.config);
      if (res.livePath) setEditingSchoolLivePath(res.livePath);
      setNotice(
        config.siteType === 'public_main'
          ? 'Main public website customizations saved & published live.'
          : `${res.config.siteName} website saved & published live.`,
      );
      if (isCoo) {
        void loadOnboardedSchools();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save website changes.');
    } finally {
      setSaving(false);
    }
  }

  function handleSectionDrop(targetIdx: number) {
    if (!config || dragSectionIdx === null || dragSectionIdx === targetIdx) {
      setDragSectionIdx(null);
      setDragOverSectionIdx(null);
      return;
    }
    const next = reorderList(config.sections, dragSectionIdx, targetIdx).map((s, idx) => ({
      ...s,
      order: idx,
    }));
    setConfig({ ...config, sections: next });
    setDragSectionIdx(null);
    setDragOverSectionIdx(null);
  }

  function moveSection(index: number, delta: -1 | 1) {
    if (!config) return;
    const next = reorderList(config.sections, index, index + delta).map((s, idx) => ({
      ...s,
      order: idx,
    }));
    setConfig({ ...config, sections: next });
  }

  function handleAddCustomSection() {
    if (!config || !newSecTitle.trim()) return;
    const block: WebsiteSectionBlock = {
      id: `sec-custom-${Date.now()}`,
      type: 'custom_block',
      title: newSecTitle.trim(),
      subtitle: newSecSubtitle.trim() || 'Custom section added via Website Studio',
      ctaLabel: newSecCta.trim() || undefined,
      ctaLink: '/contact',
      visible: true,
      order: config.sections.length,
    };
    setConfig({ ...config, sections: [...config.sections, block] });
    setNewSecTitle('');
    setNewSecSubtitle('');
    setNewSecCta('');
  }

  function handleFeatureDrop(targetIdx: number) {
    if (!config || dragFeatureIdx === null || dragFeatureIdx === targetIdx) {
      setDragFeatureIdx(null);
      setDragOverFeatureIdx(null);
      return;
    }
    const next = reorderList(config.features, dragFeatureIdx, targetIdx).map((f, idx) => ({
      ...f,
      order: idx,
    }));
    setConfig({ ...config, features: next });
    setDragFeatureIdx(null);
    setDragOverFeatureIdx(null);
  }

  function handleAddFeature() {
    if (!config || !newFeatTitle.trim()) return;
    const feat: WebsiteFeatureItem = {
      id: `feat-custom-${Date.now()}`,
      title: newFeatTitle.trim(),
      badge: newFeatBadge.trim() || 'Feature',
      description: newFeatDesc.trim() || 'Custom highlight configured in Website Studio.',
      metricLabel: newFeatMetric.trim() || undefined,
      iconKey: newFeatIcon,
      visible: true,
      order: config.features.length,
    };
    setConfig({ ...config, features: [...config.features, feat] });
    setNewFeatTitle('');
    setNewFeatDesc('');
    setNewFeatMetric('');
  }

  const filteredSchools = useMemo(() => {
    const q = schoolSearch.trim().toLowerCase();
    if (!q) return onboardedSchools;
    return onboardedSchools.filter(
      (s) =>
        s.schoolName.toLowerCase().includes(q) ||
        s.cityState.toLowerCase().includes(q) ||
        s.board.toLowerCase().includes(q),
    );
  }, [onboardedSchools, schoolSearch]);

  const radiusClass =
    config?.design.borderRadius === 'sharp'
      ? 'rounded-md'
      : config?.design.borderRadius === 'pill'
        ? 'rounded-3xl'
        : 'rounded-2xl';

  return (
    <div className="space-y-5" data-testid="website-builder-module">
      {/* Top Studio Header Bar */}
      <div className="rounded-2xl border border-slate-200 bg-[#142B46] p-4 sm:p-5 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Globe className="h-5 w-5 text-[#D6B66D]" />
              <h1 className="text-lg sm:text-xl font-bold tracking-tight">
                {isCoo ? 'COO Public Site & Onboarded Schools Studio' : `${data.activeSchool.name} · Website Studio`}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-300/40 px-2.5 py-0.5 text-[10px] font-bold text-amber-100">
                {isCoo ? 'COO Full Access' : (
                  <>
                    <Lock className="h-3 w-3" />
                    Own School Website Only
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-slate-300">
              {isCoo
                ? 'Drag-and-drop layout builder, full theme & design customizer, phone/contact manager, feature creator, and live Onboarded Schools Website Panel.'
                : 'Customize your school website’s design, phone number, sections (drag & drop), and features—strictly isolated to your campus.'}
            </p>
          </div>

          {isCoo && (
            <div className="inline-flex rounded-xl bg-white/10 p-1 border border-white/10">
              <button
                type="button"
                data-testid="coo-tab-public-site"
                onClick={() => {
                  setEditingSchoolId(null);
                  setCooMode('public_main');
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  cooMode === 'public_main' && !editingSchoolId
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                Main Public Site
              </button>
              <button
                type="button"
                data-testid="coo-tab-onboarded-schools"
                onClick={() => {
                  setEditingSchoolId(null);
                  setCooMode('onboarded_schools');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  cooMode === 'onboarded_schools' || Boolean(editingSchoolId)
                    ? 'bg-[#D6B66D] text-slate-950 shadow-xs'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                <Building2 className="h-3.5 w-3.5" />
                Onboarded Schools ({onboardedSchools.length})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* COO ONBOARDED SCHOOLS WEBSITE PANEL */}
      {isCoo && cooMode === 'onboarded_schools' && !editingSchoolId && (
        <section className="space-y-4" data-testid="onboarded-schools-website-panel">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Onboarded Schools Website Panel ({onboardedSchools.length} Campuses)
              </h2>
              <p className="text-xs text-slate-500">
                Inspect live school microsites, theme palettes, contact numbers, or launch the drag-and-drop studio for any onboarded school.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="search"
                value={schoolSearch}
                onChange={(e) => setSchoolSearch(e.target.value)}
                placeholder="Search school, city, or board..."
                className="w-full rounded-lg border border-slate-300 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:border-[#142B46] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredSchools.map((s) => (
              <article
                key={s.schoolId}
                data-testid={`onboarded-school-card-${s.schoolId}`}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div
                    className="h-2 w-full"
                    style={{
                      background: `linear-gradient(90deg, ${s.primaryColor}, ${s.accentColor})`,
                    }}
                  />
                  <div className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 leading-snug">
                          {s.schoolName}
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          {s.cityState} · {s.board}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                          s.published
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {s.published ? 'Live' : 'Draft'}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-slate-600">
                      <p className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="font-mono text-[11px]">{s.phone}</span>
                      </p>
                      <p className="flex items-center gap-1.5 truncate">
                        <Globe className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="font-mono text-[11px] text-blue-900 truncate">
                          {s.livePath}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-500">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                        {s.visibleSectionsCount}/{s.totalSectionsCount} Sections
                      </span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                        {s.featuresCount} Features
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 px-4 py-3 flex items-center justify-between gap-2 bg-slate-50/60">
                  <a
                    href={s.livePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <ExternalLink className="h-3 w-3" />
                    Open Live Site
                  </a>
                  <button
                    type="button"
                    data-testid={`customize-school-btn-${s.schoolId}`}
                    onClick={() => setEditingSchoolId(s.schoolId)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#1E3B5C]"
                  >
                    <Palette className="h-3 w-3" />
                    Customize Site
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* DRAG & DROP WEBSITE BUILDER STUDIO (COO MAIN SITE OR SCHOOL ADMIN OWN SITE) */}
      {(!isCoo || cooMode === 'public_main' || Boolean(editingSchoolId)) && (
        <div className="space-y-4">
          {isCoo && editingSchoolId && (
            <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs">
              <span className="font-bold text-amber-950">
                Editing Onboarded School Website: {config?.siteName || editingSchoolId}
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditingSchoolId(null);
                  setCooMode('onboarded_schools');
                }}
                className="inline-flex items-center gap-1 font-bold text-[#142B46] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Onboarded Schools
              </button>
            </div>
          )}

          {error && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}
          {notice && (
            <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {loading || !config ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-xs font-semibold text-slate-600 gap-2">
              <RefreshCw className="h-4 w-4 animate-spin text-[#142B46]" />
              Loading Website Studio…
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              {/* LEFT 7 COLS: STUDIO CONTROLS */}
              <div className="xl:col-span-7 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
                {/* Editor Sub-Tabs + Save Action */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                  <div className="flex flex-wrap items-center gap-1">
                    {(
                      [
                        ['layout', 'Drag & Drop Layout', LayoutGrid],
                        ['design', 'Design & Theme', Palette],
                        ['contact', 'Phone & Contact', Phone],
                        ['features', `Features (${config.features.length})`, Sparkles],
                      ] as const
                    ).map(([id, label, Icon]) => (
                      <button
                        key={id}
                        type="button"
                        data-testid={`studio-tab-${id}`}
                        onClick={() => setEditorTab(id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                          editorTab === id
                            ? 'bg-[#142B46] text-white'
                            : 'text-slate-600 hover:bg-slate-200/70'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={editingSchoolLivePath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      View Live
                    </a>
                    <button
                      type="button"
                      data-testid="save-website-studio-btn"
                      disabled={saving}
                      onClick={() => void handleSave()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {saving ? 'Saving…' : 'Save & Publish'}
                    </button>
                  </div>
                </div>

                {/* TAB 1: DRAG & DROP SECTIONS BUILDER */}
                {editorTab === 'layout' && (
                  <div className="p-4 space-y-4">
                    <p className="text-xs text-slate-500">
                      Drag any section card by its grip handle (or use ↑ / ↓) to reorder the website layout. Toggle visibility or edit text inline.
                    </p>

                    <div className="space-y-2.5" data-testid="draggable-sections-list">
                      {config.sections.map((sec, idx) => (
                        <div
                          key={sec.id}
                          draggable
                          onDragStart={() => setDragSectionIdx(idx)}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragOverSectionIdx(idx);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            handleSectionDrop(idx);
                          }}
                          onDragEnd={() => {
                            setDragSectionIdx(null);
                            setDragOverSectionIdx(null);
                          }}
                          data-testid={`section-block-${sec.id}`}
                          className={`rounded-xl border p-3 transition-all ${
                            dragOverSectionIdx === idx && dragSectionIdx !== idx
                              ? 'border-[#142B46] bg-blue-50/60 ring-2 ring-[#142B46]/20'
                              : sec.visible
                                ? 'border-slate-200 bg-white'
                                : 'border-dashed border-slate-300 bg-slate-50 opacity-70'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <div
                              className="mt-1 cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-700"
                              title="Drag to reorder section"
                            >
                              <GripVertical className="h-4 w-4" />
                            </div>
                            <div className="flex-1 min-w-0 space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 uppercase">
                                  #{idx + 1} · {sec.type.replace('_', ' ')}
                                </span>
                                <input
                                  type="text"
                                  value={sec.title}
                                  onChange={(e) => {
                                    const next = [...config.sections];
                                    next[idx] = { ...sec, title: e.target.value };
                                    setConfig({ ...config, sections: next });
                                  }}
                                  className="flex-1 min-w-[180px] rounded-md border border-slate-200 px-2 py-1 text-xs font-bold text-slate-900 focus:border-[#142B46] focus:outline-none"
                                />
                              </div>
                              <input
                                type="text"
                                value={sec.subtitle}
                                onChange={(e) => {
                                  const next = [...config.sections];
                                  next[idx] = { ...sec, subtitle: e.target.value };
                                  setConfig({ ...config, sections: next });
                                }}
                                placeholder="Section subtitle..."
                                className="w-full rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 focus:border-[#142B46] focus:outline-none"
                              />
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveSection(idx, -1)}
                                title="Move up"
                                className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === config.sections.length - 1}
                                onClick={() => moveSection(idx, 1)}
                                title="Move down"
                                className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...config.sections];
                                  next[idx] = { ...sec, visible: !sec.visible };
                                  setConfig({ ...config, sections: next });
                                }}
                                title={sec.visible ? 'Hide section' : 'Show section'}
                                className={`rounded p-1 ${
                                  sec.visible
                                    ? 'text-emerald-700 hover:bg-emerald-50'
                                    : 'text-slate-400 hover:bg-slate-200'
                                }`}
                              >
                                {sec.visible ? (
                                  <Eye className="h-3.5 w-3.5" />
                                ) : (
                                  <EyeOff className="h-3.5 w-3.5" />
                                )}
                              </button>
                              {sec.type === 'custom_block' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setConfig({
                                      ...config,
                                      sections: config.sections.filter((s) => s.id !== sec.id),
                                    });
                                  }}
                                  title="Delete custom section"
                                  className="rounded p-1 text-rose-600 hover:bg-rose-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Add Custom Section Block */}
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3.5 space-y-2.5">
                      <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Plus className="h-3.5 w-3.5 text-[#142B46]" />
                        Add New Custom Section Block
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={newSecTitle}
                          onChange={(e) => setNewSecTitle(e.target.value)}
                          placeholder="Section Heading (e.g., Scholarship & Olympiad Desk)"
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={newSecCta}
                          onChange={(e) => setNewSecCta(e.target.value)}
                          placeholder="Optional CTA Button (e.g., Apply Now)"
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <input
                        type="text"
                        value={newSecSubtitle}
                        onChange={(e) => setNewSecSubtitle(e.target.value)}
                        placeholder="Short description for visitors..."
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomSection}
                        disabled={!newSecTitle.trim()}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E3B5C] disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Section to Page
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 2: DESIGN & THEME CUSTOMIZATION */}
                {editorTab === 'design' && (
                  <div className="p-4 space-y-5">
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-slate-800">1-Click Theme Presets</p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {PRESET_THEMES.map((preset) => {
                          const active = config.design.presetTheme === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() =>
                                setConfig({
                                  ...config,
                                  design: {
                                    ...config.design,
                                    presetTheme: preset.id,
                                    primaryColor: preset.primaryColor,
                                    accentColor: preset.accentColor,
                                    surfaceColor: preset.surfaceColor,
                                  },
                                })
                              }
                              className={`rounded-xl border p-2.5 text-left transition-all ${
                                active
                                  ? 'border-[#142B46] ring-2 ring-[#142B46]/20 bg-slate-50'
                                  : 'border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 mb-1.5">
                                <span
                                  className="h-4 w-4 rounded-full border border-black/10"
                                  style={{ backgroundColor: preset.primaryColor }}
                                />
                                <span
                                  className="h-4 w-4 rounded-full border border-black/10"
                                  style={{ backgroundColor: preset.accentColor }}
                                />
                              </div>
                              <p className="text-[11px] font-bold text-slate-900">{preset.label}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">Primary Brand Color</span>
                        <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-2.5 py-1.5">
                          <input
                            type="color"
                            value={config.design.primaryColor}
                            onChange={(e) =>
                              setConfig({
                                ...config,
                                design: {
                                  ...config.design,
                                  presetTheme: 'custom',
                                  primaryColor: e.target.value,
                                },
                              })
                            }
                            className="h-6 w-8 cursor-pointer border-0 bg-transparent"
                          />
                          <span className="font-mono text-xs text-slate-700">
                            {config.design.primaryColor}
                          </span>
                        </div>
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">Accent / Gold Color</span>
                        <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-2.5 py-1.5">
                          <input
                            type="color"
                            value={config.design.accentColor}
                            onChange={(e) =>
                              setConfig({
                                ...config,
                                design: {
                                  ...config.design,
                                  presetTheme: 'custom',
                                  accentColor: e.target.value,
                                },
                              })
                            }
                            className="h-6 w-8 cursor-pointer border-0 bg-transparent"
                          />
                          <span className="font-mono text-xs text-slate-700">
                            {config.design.accentColor}
                          </span>
                        </div>
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">Page Surface Color</span>
                        <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-2.5 py-1.5">
                          <input
                            type="color"
                            value={config.design.surfaceColor}
                            onChange={(e) =>
                              setConfig({
                                ...config,
                                design: {
                                  ...config.design,
                                  presetTheme: 'custom',
                                  surfaceColor: e.target.value,
                                },
                              })
                            }
                            className="h-6 w-8 cursor-pointer border-0 bg-transparent"
                          />
                          <span className="font-mono text-xs text-slate-700">
                            {config.design.surfaceColor}
                          </span>
                        </div>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">Typography Style</span>
                        <select
                          value={config.design.fontPairing}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              design: {
                                ...config.design,
                                fontPairing: e.target.value as WebsiteFontPairing,
                              },
                            })
                          }
                          className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
                        >
                          <option value="editorial_serif">Editorial Serif + Sans</option>
                          <option value="modern_sans">Modern SaaS Sans</option>
                          <option value="classic_institutional">Classic Institutional</option>
                        </select>
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">Card Corners</span>
                        <select
                          value={config.design.borderRadius}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              design: {
                                ...config.design,
                                borderRadius: e.target.value as WebsiteBorderRadius,
                              },
                            })
                          }
                          className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
                        >
                          <option value="sharp">Sharp & Structured</option>
                          <option value="rounded">Modern Rounded</option>
                          <option value="pill">Soft Pill Cards</option>
                        </select>
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">Hero Layout</span>
                        <select
                          value={config.design.heroStyle}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              design: {
                                ...config.design,
                                heroStyle: e.target.value as WebsiteHeroStyle,
                              },
                            })
                          }
                          className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
                        >
                          <option value="split_showcase">Split Showcase</option>
                          <option value="centered_banner">Centered Banner</option>
                          <option value="editorial_minimal">Editorial Minimal</option>
                        </select>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">Website Brand Name</span>
                        <input
                          type="text"
                          value={config.siteName}
                          onChange={(e) => setConfig({ ...config, siteName: e.target.value })}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">Short Logo Text</span>
                        <input
                          type="text"
                          value={config.logoText}
                          onChange={(e) => setConfig({ ...config, logoText: e.target.value })}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold"
                        />
                      </label>
                      <label className="block space-y-1 sm:col-span-2">
                        <span className="text-xs font-semibold text-slate-700">Tagline / Subtitle</span>
                        <input
                          type="text"
                          value={config.tagline}
                          onChange={(e) => setConfig({ ...config, tagline: e.target.value })}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {/* TAB 3: PHONE NUMBER & CONTACT CUSTOMIZATION */}
                {editorTab === 'contact' && (
                  <div className="p-4 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">Primary Phone Number</span>
                        <input
                          type="tel"
                          data-testid="studio-phone-input"
                          value={config.contact.phone}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              contact: { ...config.contact, phone: e.target.value },
                            })
                          }
                          placeholder="+91 99920 23224"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono font-semibold"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">WhatsApp Number</span>
                        <input
                          type="tel"
                          value={config.contact.whatsappNumber}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              contact: { ...config.contact, whatsappNumber: e.target.value },
                            })
                          }
                          placeholder="+91 99920 23224"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono font-semibold"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">Admissions / Desk Phone</span>
                        <input
                          type="tel"
                          value={config.contact.admissionsPhone}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              contact: { ...config.contact, admissionsPhone: e.target.value },
                            })
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">Official Email</span>
                        <input
                          type="email"
                          value={config.contact.email}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              contact: { ...config.contact, email: e.target.value },
                            })
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                        />
                      </label>

                      <label className="block space-y-1 sm:col-span-2">
                        <span className="text-xs font-semibold text-slate-700">Address / Campus Location</span>
                        <input
                          type="text"
                          value={config.contact.address}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              contact: { ...config.contact, address: e.target.value },
                            })
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">Office Hours</span>
                        <input
                          type="text"
                          value={config.contact.officeHours}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              contact: { ...config.contact, officeHours: e.target.value },
                            })
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">Primary CTA Button Text</span>
                        <input
                          type="text"
                          value={config.contact.primaryCtaLabel}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              contact: { ...config.contact, primaryCtaLabel: e.target.value },
                            })
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {/* TAB 4: ADD & REORDER FEATURES */}
                {editorTab === 'features' && (
                  <div className="p-4 space-y-4">
                    <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 space-y-2.5">
                      <p className="text-xs font-bold text-blue-950 flex items-center gap-1.5">
                        <Plus className="h-3.5 w-3.5" />
                        Add a New Feature Highlight
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          data-testid="new-feature-title-input"
                          value={newFeatTitle}
                          onChange={(e) => setNewFeatTitle(e.target.value)}
                          placeholder="Feature title (e.g., AI Robotics Lab)"
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={newFeatBadge}
                          onChange={(e) => setNewFeatBadge(e.target.value)}
                          placeholder="Badge (e.g., STEM)"
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <select
                          value={newFeatIcon}
                          onChange={(e) =>
                            setNewFeatIcon(e.target.value as WebsiteFeatureItem['iconKey'])
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          {FEATURE_ICON_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={newFeatDesc}
                          onChange={(e) => setNewFeatDesc(e.target.value)}
                          placeholder="Short explanation for visitors..."
                          className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={newFeatMetric}
                          onChange={(e) => setNewFeatMetric(e.target.value)}
                          placeholder="Outcome metric (optional)"
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <button
                        type="button"
                        data-testid="add-new-feature-btn"
                        disabled={!newFeatTitle.trim()}
                        onClick={handleAddFeature}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E3B5C] disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Feature
                      </button>
                    </div>

                    <div className="space-y-2">
                      {config.features.map((feat, idx) => (
                        <div
                          key={feat.id}
                          draggable
                          onDragStart={() => setDragFeatureIdx(idx)}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragOverFeatureIdx(idx);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            handleFeatureDrop(idx);
                          }}
                          onDragEnd={() => {
                            setDragFeatureIdx(null);
                            setDragOverFeatureIdx(null);
                          }}
                          className={`rounded-xl border p-3 flex items-start justify-between gap-2.5 transition-all ${
                            dragOverFeatureIdx === idx && dragFeatureIdx !== idx
                              ? 'border-[#142B46] bg-blue-50/60'
                              : feat.visible
                                ? 'border-slate-200 bg-white'
                                : 'border-dashed border-slate-300 bg-slate-50 opacity-65'
                          }`}
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            <GripVertical className="h-4 w-4 text-slate-400 mt-0.5 cursor-grab shrink-0" />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-900">
                                  {feat.badge}
                                </span>
                                <p className="text-xs font-bold text-slate-900">{feat.title}</p>
                                {feat.metricLabel && (
                                  <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                                    {feat.metricLabel}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-600 mt-0.5">{feat.description}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                const next = [...config.features];
                                next[idx] = { ...feat, visible: !feat.visible };
                                setConfig({ ...config, features: next });
                              }}
                              className="rounded p-1 text-slate-500 hover:bg-slate-100"
                              title={feat.visible ? 'Hide feature' : 'Show feature'}
                            >
                              {feat.visible ? (
                                <Eye className="h-3.5 w-3.5 text-emerald-700" />
                              ) : (
                                <EyeOff className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfig({
                                  ...config,
                                  features: config.features.filter((f) => f.id !== feat.id),
                                })
                              }
                              className="rounded p-1 text-rose-600 hover:bg-rose-50"
                              title="Remove feature"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT 5 COLS: LIVE INTERACTIVE PREVIEW CANVAS */}
              <div className="xl:col-span-5 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs sticky top-4">
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-3.5 py-2">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 font-mono text-[10px] text-slate-600 truncate max-w-[200px]">
                      {config.siteType === 'public_main'
                        ? 'https://thecounsellorai.com/'
                        : `https://thecounsellorai.com${editingSchoolLivePath}`}
                    </span>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    Live Preview
                  </span>
                </div>

                <div
                  className="p-4 space-y-3 max-h-[680px] overflow-y-auto"
                  style={{ backgroundColor: config.design.surfaceColor }}
                  data-testid="website-live-preview"
                >
                  {/* Mini Top Bar */}
                  <div
                    className={`${radiusClass} px-3.5 py-2.5 text-white flex items-center justify-between gap-2`}
                    style={{ backgroundColor: config.design.primaryColor }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-6 w-6 rounded-md flex items-center justify-center text-[10px] font-black text-slate-950 shrink-0"
                        style={{ backgroundColor: config.design.accentColor }}
                      >
                        {config.logoText.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="text-xs font-bold truncate">{config.siteName}</span>
                    </div>
                    <span className="text-[10px] font-mono text-white/90 whitespace-nowrap">
                      {config.contact.phone}
                    </span>
                  </div>

                  {/* Ordered Visible Sections Preview */}
                  {config.sections
                    .filter((s) => s.visible)
                    .map((sec) => (
                      <div
                        key={sec.id}
                        className={`${radiusClass} border border-slate-200/80 bg-white p-3.5 space-y-2 shadow-2xs`}
                      >
                        {sec.badge && (
                          <span
                            className="inline-block rounded-full px-2 py-0.5 text-[10px] font-bold text-slate-950"
                            style={{ backgroundColor: `${config.design.accentColor}40` }}
                          >
                            {sec.badge}
                          </span>
                        )}
                        <h4
                          className="text-sm font-bold leading-snug"
                          style={{ color: config.design.primaryColor }}
                        >
                          {sec.title}
                        </h4>
                        {sec.subtitle && (
                          <p className="text-[11px] text-slate-600 leading-relaxed">
                            {sec.subtitle}
                          </p>
                        )}

                        {sec.type === 'features_grid' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                            {config.features
                              .filter((f) => f.visible)
                              .slice(0, 6)
                              .map((f) => (
                                <div
                                  key={f.id}
                                  className="rounded-lg border border-slate-100 bg-slate-50 p-2 space-y-0.5"
                                >
                                  <p className="text-[11px] font-bold text-slate-900">{f.title}</p>
                                  <p className="text-[10px] text-slate-500 line-clamp-2">
                                    {f.description}
                                  </p>
                                </div>
                              ))}
                          </div>
                        )}

                        {sec.ctaLabel && (
                          <span
                            className="inline-block rounded-lg px-2.5 py-1 text-[10px] font-bold text-white"
                            style={{ backgroundColor: config.design.primaryColor }}
                          >
                            {sec.ctaLabel}
                          </span>
                        )}
                      </div>
                    ))}

                  {/* Contact Footer Strip Preview */}
                  <div
                    className={`${radiusClass} p-3 text-white text-[11px] flex flex-wrap items-center justify-between gap-2`}
                    style={{ backgroundColor: config.design.primaryColor }}
                  >
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" /> {config.contact.phone}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="h-3 w-3" /> {config.contact.whatsappNumber}
                    </span>
                    <span className="flex items-center gap-1 truncate">
                      <Mail className="h-3 w-3" /> {config.contact.email}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
