import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import type { BlogArticle, UserAccount } from './types';
import type { WorkspaceData } from './types/workspace';
import {
  apiRequest,
  attemptSilentSessionRefresh,
  isAuthTerminationError,
  registerAuthRefreshListener,
} from './utils/api';
import { PublicPortal } from './components/PublicPortal';
import { SchoolMicrositePage } from './components/public/SchoolMicrositePage';
import { UnifiedLoginModal, type PublicDemoAccount } from './components/UnifiedLoginModal';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { ModuleErrorBoundary } from './components/ModuleErrorBoundary';
import { RaiMotionProvider } from './components/motion/RaiMotionSystem';
import { applyPublicPageSeo } from './utils/seoClient';

const ErpWorkspace = lazy(() =>
  import('./components/ErpWorkspace').then((m) => ({ default: m.ErpWorkspace })),
);
const SsbAcademyWorkspace = lazy(() =>
  import('./components/ssb/SsbAcademyWorkspace').then((m) => ({ default: m.SsbAcademyWorkspace })),
);
const FreeCareerIntelligenceWorkspace = lazy(() =>
  import('./components/career/FreeCareerIntelligenceWorkspace').then((m) => ({
    default: m.FreeCareerIntelligenceWorkspace,
  })),
);
const StudyIqPublicPage = lazy(() =>
  import('./components/public/StudyIqPublicPage').then((m) => ({
    default: m.StudyIqPublicPage,
  })),
);
const PersonalCounsellingPage = lazy(() =>
  import('./components/public/PersonalCounsellingPage').then((m) => ({
    default: m.PersonalCounsellingPage,
  })),
);
const StudentHubWorkspace = lazy(() =>
  import('./components/studentHub/StudentHubWorkspace').then((m) => ({
    default: m.StudentHubWorkspace,
  })),
);

function parseSpecialPublicRoute(pathname: string): {
  kind: 'counselling' | 'student_hub' | null;
  section: string | null;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const cMatch = clean.match(/^\/counselling(?:\/([^/?#]+))?$/i);
  if (cMatch) return { kind: 'counselling', section: cMatch[1] ? decodeURIComponent(cMatch[1]) : null };
  const hMatch = clean.match(/^\/student-hub(?:\/([^/?#]+))?$/i);
  if (hMatch) return { kind: 'student_hub', section: hMatch[1] ? decodeURIComponent(hMatch[1]) : null };
  return { kind: null, section: null };
}

function parseStudyPlannerRoute(pathname: string): {
  active: boolean;
  examSlug: string | null;
  parentShareCode: string | null;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.toLowerCase() === '/study-planner') {
    return { active: true, examSlug: null, parentShareCode: null };
  }
  const parentMatch = clean.match(/^\/study-planner\/parent\/([^/?#]+)$/i);
  if (parentMatch) {
    return { active: true, examSlug: null, parentShareCode: decodeURIComponent(parentMatch[1]) };
  }
  const examMatch = clean.match(/^\/study-planner\/([^/?#]+)$/i);
  if (examMatch) {
    return { active: true, examSlug: decodeURIComponent(examMatch[1]), parentShareCode: null };
  }
  return { active: false, examSlug: null, parentShareCode: null };
}

interface PublicOverviewPayload {
  schoolsCount: number;
  demoLoginEnabled?: boolean;
  schools: Array<{ id: string; name: string; code: string; city: string; state: string; board: string }>;
  demoAccounts: PublicDemoAccount[];
  publishedBlogs: BlogArticle[];
}

function isStandaloneSsbRole(role?: UserAccount['role']): boolean {
  return role === 'ssb_student' || role === 'ssb_admin';
}

function isStandaloneCareerRole(role?: UserAccount['role']): boolean {
  return role === 'career_user' || role === 'career_admin';
}

function isStandaloneHubOrClientRole(role?: UserAccount['role']): boolean {
  return role === 'independent_student' || role === 'counselling_client';
}

const WorkspaceBootSkeleton = () => (
  <div className="min-h-screen bg-[#F6F8FB] flex" aria-busy="true" aria-label="Loading workspace">
    <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-[#0D1E33] bg-[#142B46] p-5 space-y-5">
      <div className="flex items-center gap-3 pb-4 border-b border-[#254264]">
        <div className="h-10 w-10 rounded-lg bg-[#254264]" />
        <div className="space-y-2 flex-1">
          <div className="h-4 w-24 rounded bg-[#254264]" />
          <div className="h-3 w-32 rounded bg-[#1E3B5C]" />
        </div>
      </div>
      <div className="space-y-2.5">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="h-9 rounded-lg bg-[#1E3B5C]/75" />
        ))}
      </div>
    </aside>
    <div className="flex-1 min-w-0 flex flex-col">
      <header className="h-14 border-b border-slate-200 bg-white px-6 flex items-center justify-between">
        <div className="h-4 w-48 rounded bg-slate-200" />
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-44 rounded-lg bg-slate-100" />
          <div className="h-8 w-24 rounded-lg bg-slate-200" />
        </div>
      </header>
      <main className="p-6 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
        <div className="space-y-2 pb-4 border-b border-slate-200">
          <div className="h-3.5 w-44 rounded bg-amber-100" />
          <div className="h-7 w-72 rounded bg-slate-200" />
          <div className="h-4 w-56 rounded bg-slate-100" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="h-3 w-24 rounded bg-slate-200" />
              <div className="h-6 w-20 rounded bg-slate-300/70" />
            </div>
          ))}
        </div>
        <div className="h-64 rounded-xl border border-slate-200 bg-white p-6 flex items-center justify-center text-xs font-medium text-slate-500">
          Loading authorised Rai Plus workspace...
        </div>
      </main>
    </div>
  </div>
);

export default function App() {
  const [publicData, setPublicData] = useState<PublicOverviewPayload | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [hasCookieSession, setHasCookieSession] = useState(false);
  const [activeUser, setActiveUser] = useState<UserAccount | null>(null);
  const [workspaceData, setWorkspaceData] = useState<WorkspaceData | null>(null);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [isFirstLoginPasswordPrompt, setIsFirstLoginPasswordPrompt] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [directSchoolSlug, setDirectSchoolSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const match = window.location.pathname.match(/^\/school\/([^/?#]+)/i);
    return match ? decodeURIComponent(match[1]) : null;
  });
  const [studyPlannerRoute, setStudyPlannerRoute] = useState(() =>
    typeof window === 'undefined'
      ? { active: false, examSlug: null as string | null, parentShareCode: null as string | null }
      : parseStudyPlannerRoute(window.location.pathname),
  );
  const [specialRoute, setSpecialRoute] = useState(() =>
    typeof window === 'undefined'
      ? { kind: null as 'counselling' | 'student_hub' | null, section: null as string | null }
      : parseSpecialPublicRoute(window.location.pathname),
  );

  const navigatePublicPath = useCallback((targetPath: string) => {
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    const schoolMatch = targetPath.match(/^\/school\/([^/?#]+)/i);
    setDirectSchoolSlug(schoolMatch ? decodeURIComponent(schoolMatch[1]) : null);
    setStudyPlannerRoute(parseStudyPlannerRoute(targetPath));
    setSpecialRoute(parseSpecialPublicRoute(targetPath));
    applyPublicPageSeo(targetPath, false);
  }, []);

  const navigateStudyPlannerPath = navigatePublicPath;

  useEffect(() => {
    const syncPublicRoutes = () => {
      const match = window.location.pathname.match(/^\/school\/([^/?#]+)/i);
      setDirectSchoolSlug(match ? decodeURIComponent(match[1]) : null);
      setStudyPlannerRoute(parseStudyPlannerRoute(window.location.pathname));
      setSpecialRoute(parseSpecialPublicRoute(window.location.pathname));
    };
    window.addEventListener('popstate', syncPublicRoutes);
    return () => window.removeEventListener('popstate', syncPublicRoutes);
  }, []);

  useEffect(() => {
    try {
      sessionStorage.removeItem('vs360_token');
    } catch {
      // ignore storage restrictions
    }
  }, []);

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const loadPublicOverview = useCallback(async () => {
    try {
      const res = await apiRequest<PublicOverviewPayload>('/api/public/overview');
      setPublicData(res);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load platform overview.');
    }
  }, []);

  const loadWorkspace = useCallback(async (activeToken: string | null) => {
    setLoadingWorkspace(true);
    setError(null);
    try {
      const ws = await apiRequest<WorkspaceData>('/api/workspace', {}, activeToken || undefined);
      setWorkspaceData(ws);
      setActiveUser(ws.user);
      setHasCookieSession(true);
    } catch (err) {
      // Only log the user out on a genuine 401/account-deactivated auth failure — NEVER on transient network drops!
      if (isAuthTerminationError(err)) {
        setToken(null);
        setHasCookieSession(false);
        setActiveUser(null);
        setWorkspaceData(null);
        setError(
          err instanceof Error
            ? err.message
            : 'Your session expired or was revoked. Please sign in again.',
        );
      } else {
        setError(
          err instanceof Error
            ? `Temporary connection issue: ${err.message} (Your session is still active — click Retry.)`
            : 'Temporary network interruption. Your session is still active — please retry.',
        );
      }
    } finally {
      setLoadingWorkspace(false);
    }
  }, []);

  // Multi-tab auth sync + automatic silent refresh listener (prevents conflicting tabs & unexpected teacher logouts)
  useEffect(() => {
    registerAuthRefreshListener((refreshed, errMsg) => {
      if (refreshed?.token) {
        setToken(refreshed.token);
        setHasCookieSession(true);
      } else if (errMsg && /deactivated|suspended|revoked|expired/i.test(errMsg)) {
        setToken(null);
        setHasCookieSession(false);
        setActiveUser(null);
        setWorkspaceData(null);
        setError(errMsg);
      }
    });

    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        bc = new BroadcastChannel('rai_plus_auth_sync');
        bc.onmessage = (ev) => {
          const msg = ev.data as { type?: string } | null;
          if (msg?.type === 'LOGOUT') {
            setToken(null);
            setHasCookieSession(false);
            setActiveUser(null);
            setWorkspaceData(null);
          } else if (msg?.type === 'LOGIN') {
            void attemptSilentSessionRefresh().then((r) => {
              if (r?.token) {
                setToken(r.token);
                setHasCookieSession(true);
                void loadWorkspace(r.token);
              }
            });
          }
        };
      } catch {
        bc = null;
      }
    }

    const onStorageSync = (ev: StorageEvent) => {
      if (ev.key === 'rai_plus_auth_event' && ev.newValue) {
        if (ev.newValue.startsWith('LOGOUT:')) {
          setToken(null);
          setHasCookieSession(false);
          setActiveUser(null);
          setWorkspaceData(null);
        }
      }
    };
    window.addEventListener('storage', onStorageSync);

    return () => {
      registerAuthRefreshListener(null);
      bc?.close();
      window.removeEventListener('storage', onStorageSync);
    };
  }, [loadWorkspace]);

  // Proactive background session refresh (every 15 min + on tab return) so teachers stay logged in seamlessly
  useEffect(() => {
    if (!token && !hasCookieSession) return;
    let lastRefreshAt = Date.now();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        lastRefreshAt = Date.now();
        void attemptSilentSessionRefresh();
      }
    }, 15 * 60 * 1000);

    const onVisibility = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastRefreshAt > 10 * 60 * 1000) {
        lastRefreshAt = Date.now();
        void attemptSilentSessionRefresh();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [token, hasCookieSession]);

  // Restore existing HttpOnly cookie session on page refresh / browser reopen (with automatic refresh fallback)
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const me = await apiRequest<{ user: UserAccount; activeSchoolId: string | null }>(
          '/api/auth/me',
          {},
          undefined,
          [],
        );
        if (!cancelled && me?.user?.id) {
          setHasCookieSession(true);
          setActiveUser(me.user);
          if (
            !isStandaloneSsbRole(me.user.role) &&
            !isStandaloneCareerRole(me.user.role) &&
            !isStandaloneHubOrClientRole(me.user.role)
          ) {
            void loadWorkspace(null);
          }
        }
      } catch {
        // Not signed in yet — stay on public portal
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadWorkspace]);

  useEffect(() => {
    void loadPublicOverview();
  }, [loadPublicOverview]);

  function handleLoginSuccess(payload: {
    token: string;
    user: UserAccount;
    activeSchoolId: string | null;
  }) {
    setHasCookieSession(true);
    setToken(payload.token);
    setActiveUser(payload.user);
    setLoginOpen(false);
    if (payload.user.mustChangePassword) {
      setIsFirstLoginPasswordPrompt(true);
      setPasswordModalOpen(true);
    } else {
      setIsFirstLoginPasswordPrompt(false);
      setPasswordModalOpen(false);
    }
    if (
      isStandaloneSsbRole(payload.user.role) ||
      isStandaloneCareerRole(payload.user.role) ||
      isStandaloneHubOrClientRole(payload.user.role)
    ) {
      setWorkspaceData(null);
    } else {
      void loadWorkspace(payload.token);
    }
  }

  function handlePasswordChanged(updatedUser: UserAccount) {
    setActiveUser(updatedUser);
    setWorkspaceData((prev) => (prev ? { ...prev, user: updatedUser } : prev));
    setIsFirstLoginPasswordPrompt(false);
  }

  function handleLogout() {
    const activeToken = token;
    setToken(null);
    setHasCookieSession(false);
    setActiveUser(null);
    setWorkspaceData(null);
    setPasswordModalOpen(false);
    setIsFirstLoginPasswordPrompt(false);
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('rai_plus_auth_sync');
        bc.postMessage({ type: 'LOGOUT' });
        bc.close();
      }
      localStorage.setItem('rai_plus_auth_event', `LOGOUT:${Date.now()}`);
    } catch {
      // ignore storage restrictions
    }
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#/app/')) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    void apiRequest('/api/auth/logout', { method: 'POST' }, activeToken || undefined).catch(() => {
      // ignore if already expired
    });
    void loadPublicOverview();
  }

  const isAuthenticated = Boolean(token || hasCookieSession);

  const quotaBanner = mapsQuotaExceeded ? (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
      <span>
        Google Maps Platform quota reached. If you are the app owner, visit{' '}
        <a
          href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-semibold text-amber-950 hover:text-amber-800"
        >
          maps developer site
        </a>{' '}
        for instructions to update your account.
      </span>
    </div>
  ) : null;

  // Public Personal Counselling Centre (/counselling, /counselling/n3c, /habits, /stress, /book)
  if (specialRoute.kind === 'counselling') {
    return (
      <RaiMotionProvider>
        <ModuleErrorBoundary scope="app" onReset={() => navigatePublicPath('/')}>
          {quotaBanner}
          <Suspense fallback={<WorkspaceBootSkeleton />}>
            <PersonalCounsellingPage
              initialSection={specialRoute.section}
              currentUser={activeUser}
              token={token}
              onNavigatePath={navigatePublicPath}
              onBackHome={() => navigatePublicPath('/')}
              onOpenLogin={() => setLoginOpen(true)}
              onAuthSuccess={(payload) => {
                handleLoginSuccess(payload);
                navigatePublicPath('/student-hub');
              }}
            />
          </Suspense>
          <UnifiedLoginModal
            isOpen={loginOpen}
            onClose={() => setLoginOpen(false)}
            demoAccounts={publicData?.demoAccounts ?? []}
            demoLoginEnabled={publicData?.demoLoginEnabled ?? true}
            schools={publicData?.schools ?? []}
            onLoginSuccess={(payload) => {
              navigatePublicPath('/');
              handleLoginSuccess(payload);
            }}
          />
        </ModuleErrorBoundary>
      </RaiMotionProvider>
    );
  }

  // Public & Authenticated Independent Student Hub (/student-hub, /student-hub/register, /games, or logged-in independent_student / counselling_client)
  if (
    specialRoute.kind === 'student_hub' ||
    (isAuthenticated && activeUser && isStandaloneHubOrClientRole(activeUser.role))
  ) {
    return (
      <RaiMotionProvider>
        <ModuleErrorBoundary scope="app" onReset={() => navigatePublicPath('/')}>
          {quotaBanner}
          <Suspense fallback={<WorkspaceBootSkeleton />}>
            <StudentHubWorkspace
              initialSection={specialRoute.section}
              currentUser={activeUser}
              token={token}
              onNavigatePath={navigatePublicPath}
              onBackHome={() => navigatePublicPath('/')}
              onOpenLogin={() => setLoginOpen(true)}
              onLogout={() => {
                handleLogout();
                navigatePublicPath('/');
              }}
              onAuthSuccess={(payload) => {
                handleLoginSuccess(payload);
                navigatePublicPath('/student-hub/dashboard');
              }}
            />
          </Suspense>
          <UnifiedLoginModal
            isOpen={loginOpen}
            onClose={() => setLoginOpen(false)}
            demoAccounts={publicData?.demoAccounts ?? []}
            demoLoginEnabled={publicData?.demoLoginEnabled ?? true}
            schools={publicData?.schools ?? []}
            onLoginSuccess={(payload) => {
              if (!isStandaloneHubOrClientRole(payload.user.role)) {
                navigatePublicPath('/');
              }
              handleLoginSuccess(payload);
            }}
          />
        </ModuleErrorBoundary>
      </RaiMotionProvider>
    );
  }

  // Public Rai Plus StudyIQ Routes (/study-planner, /study-planner/jee, /neet, /nda, /general, /parent/:code)
  if (studyPlannerRoute.active) {
    return (
      <RaiMotionProvider>
        <ModuleErrorBoundary
          scope="app"
          onReset={() => {
            setStudyPlannerRoute({ active: false, examSlug: null, parentShareCode: null });
            if (typeof window !== 'undefined') {
              window.history.pushState({}, '', '/');
            }
          }}
        >
          {quotaBanner}
          <Suspense fallback={<WorkspaceBootSkeleton />}>
            <StudyIqPublicPage
              initialExamSlug={studyPlannerRoute.examSlug}
              initialParentShareCode={studyPlannerRoute.parentShareCode}
              onNavigatePath={navigateStudyPlannerPath}
              onBackToRaiPlus={() => {
                setStudyPlannerRoute({ active: false, examSlug: null, parentShareCode: null });
                if (typeof window !== 'undefined') {
                  window.history.pushState({}, '', '/');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              onOpenErpLogin={() => setLoginOpen(true)}
            />
          </Suspense>
          <UnifiedLoginModal
            isOpen={loginOpen}
            onClose={() => setLoginOpen(false)}
            demoAccounts={publicData?.demoAccounts ?? []}
            demoLoginEnabled={publicData?.demoLoginEnabled ?? true}
            schools={publicData?.schools ?? []}
            onLoginSuccess={(payload) => {
              setStudyPlannerRoute({ active: false, examSlug: null, parentShareCode: null });
              if (typeof window !== 'undefined') {
                window.history.pushState({}, '', '/');
              }
              handleLoginSuccess(payload);
            }}
          />
        </ModuleErrorBoundary>
      </RaiMotionProvider>
    );
  }

  // Direct Onboarded School Microsite Route (/school/:slug) — works whether signed in or public!
  if (directSchoolSlug) {
    return (
      <RaiMotionProvider>
        <ModuleErrorBoundary scope="app" onReset={() => setDirectSchoolSlug(null)}>
          {quotaBanner}
          <SchoolMicrositePage
            schoolSlug={directSchoolSlug}
            onSelectSchoolSlug={(nextSlug) => {
              setDirectSchoolSlug(nextSlug);
              if (typeof window !== 'undefined') {
                window.history.pushState({}, '', `/school/${encodeURIComponent(nextSlug)}`);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            onBackToRaiPlus={() => {
              setDirectSchoolSlug(null);
              if (typeof window !== 'undefined') {
                window.history.pushState({}, '', '/');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            onOpenLogin={() => setLoginOpen(true)}
          />
          <UnifiedLoginModal
            isOpen={loginOpen}
            onClose={() => setLoginOpen(false)}
            demoAccounts={publicData?.demoAccounts ?? []}
            demoLoginEnabled={publicData?.demoLoginEnabled ?? true}
            schools={publicData?.schools ?? []}
            onLoginSuccess={(payload) => {
              setDirectSchoolSlug(null);
              if (typeof window !== 'undefined') {
                window.history.pushState({}, '', '/');
              }
              handleLoginSuccess(payload);
            }}
          />
        </ModuleErrorBoundary>
      </RaiMotionProvider>
    );
  }

  // Standalone Isolated Workspace 1: Rai Plus SSB Academy
  if (isAuthenticated && activeUser && isStandaloneSsbRole(activeUser.role)) {
    return (
      <RaiMotionProvider>
        <ModuleErrorBoundary scope="app" onReset={handleLogout}>
          {quotaBanner}
          <Suspense fallback={<WorkspaceBootSkeleton />}>
            <SsbAcademyWorkspace
              token={token || ''}
              onSwitchUser={() => setLoginOpen(true)}
              onLogout={handleLogout}
            />
          </Suspense>
          <UnifiedLoginModal
            isOpen={loginOpen}
            onClose={() => setLoginOpen(false)}
            demoAccounts={publicData?.demoAccounts ?? []}
            demoLoginEnabled={publicData?.demoLoginEnabled ?? true}
            schools={publicData?.schools ?? []}
            onLoginSuccess={handleLoginSuccess}
          />
          <ChangePasswordModal
            isOpen={passwordModalOpen}
            onClose={() => setPasswordModalOpen(false)}
            user={activeUser}
            token={token || ''}
            isFirstLoginPrompt={isFirstLoginPasswordPrompt}
            onPasswordChanged={handlePasswordChanged}
          />
        </ModuleErrorBoundary>
      </RaiMotionProvider>
    );
  }

  // Standalone Isolated Workspace 2: Rai Plus Free Career Intelligence (₹0)
  if (isAuthenticated && activeUser && isStandaloneCareerRole(activeUser.role)) {
    return (
      <RaiMotionProvider>
        <ModuleErrorBoundary scope="app" onReset={handleLogout}>
          {quotaBanner}
          <Suspense fallback={<WorkspaceBootSkeleton />}>
            <FreeCareerIntelligenceWorkspace
              token={token || ''}
              onSwitchUser={() => setLoginOpen(true)}
              onLogout={handleLogout}
            />
          </Suspense>
          <UnifiedLoginModal
            isOpen={loginOpen}
            onClose={() => setLoginOpen(false)}
            demoAccounts={publicData?.demoAccounts ?? []}
            demoLoginEnabled={publicData?.demoLoginEnabled ?? true}
            schools={publicData?.schools ?? []}
            onLoginSuccess={handleLoginSuccess}
          />
          <ChangePasswordModal
            isOpen={passwordModalOpen}
            onClose={() => setPasswordModalOpen(false)}
            user={activeUser}
            token={token || ''}
            isFirstLoginPrompt={isFirstLoginPasswordPrompt}
            onPasswordChanged={handlePasswordChanged}
          />
        </ModuleErrorBoundary>
      </RaiMotionProvider>
    );
  }

  if (isAuthenticated && loadingWorkspace && !workspaceData) {
    return (
      <RaiMotionProvider>
        <WorkspaceBootSkeleton />
      </RaiMotionProvider>
    );
  }

  if (isAuthenticated && workspaceData) {
    return (
      <RaiMotionProvider>
        <ModuleErrorBoundary scope="app" onReset={() => void loadWorkspace(token)}>
          {quotaBanner}
          <Suspense fallback={<WorkspaceBootSkeleton />}>
            <ErpWorkspace
              data={workspaceData}
              token={token || ''}
              onRefresh={() => loadWorkspace(token)}
              onSwitchUser={() => setLoginOpen(true)}
              onLogout={handleLogout}
              onOpenChangePassword={() => {
                setIsFirstLoginPasswordPrompt(Boolean(workspaceData.user.mustChangePassword));
                setPasswordModalOpen(true);
              }}
            />
          </Suspense>
          <UnifiedLoginModal
            isOpen={loginOpen}
            onClose={() => setLoginOpen(false)}
            demoAccounts={publicData?.demoAccounts ?? []}
            demoLoginEnabled={publicData?.demoLoginEnabled ?? true}
            schools={publicData?.schools ?? []}
            onLoginSuccess={handleLoginSuccess}
          />
          <ChangePasswordModal
            isOpen={passwordModalOpen}
            onClose={() => setPasswordModalOpen(false)}
            user={workspaceData.user}
            token={token || ''}
            isFirstLoginPrompt={isFirstLoginPasswordPrompt}
            onPasswordChanged={handlePasswordChanged}
          />
        </ModuleErrorBoundary>
      </RaiMotionProvider>
    );
  }

  async function handleQuickRoleLogin(userId: string) {
    const res = await apiRequest<{
      token: string;
      user: UserAccount;
      activeSchoolId: string | null;
    }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
    handleLoginSuccess(res);
  }

  return (
    <RaiMotionProvider>
      <ModuleErrorBoundary scope="app" onReset={() => void loadPublicOverview()}>
      {quotaBanner}
      {error && (
        <div
          role="alert"
          className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 text-xs text-amber-950 flex flex-wrap items-center justify-center gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => {
              setError(null);
              void loadPublicOverview();
            }}
            className="rounded-md border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
          >
            Retry Connection
          </button>
        </div>
      )}
      <PublicPortal
        schoolsCount={publicData?.schoolsCount ?? 2}
        schools={publicData?.schools ?? []}
        demoAccounts={publicData?.demoAccounts ?? []}
        publishedBlogs={publicData?.publishedBlogs ?? []}
        onQuickLoginRole={publicData?.demoLoginEnabled === false ? undefined : handleQuickRoleLogin}
        onAuthSuccess={handleLoginSuccess}
        onOpenStudyPlanner={(targetPath = '/study-planner') => navigateStudyPlannerPath(targetPath)}
        onOpenLogin={() => {
          setError(null);
          if (!publicData || (!Array.isArray(publicData.demoAccounts) && publicData.demoLoginEnabled !== false)) {
            void loadPublicOverview();
          }
          setLoginOpen(true);
        }}
      />
      <UnifiedLoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        demoAccounts={publicData?.demoAccounts ?? []}
        demoLoginEnabled={publicData?.demoLoginEnabled ?? true}
        schools={publicData?.schools ?? []}
        onLoginSuccess={handleLoginSuccess}
      />
      </ModuleErrorBoundary>
    </RaiMotionProvider>
  );
}
