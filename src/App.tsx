import { useCallback, useEffect, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { LandingPage } from './components/LandingPage';
import { WorkspaceShell } from './components/WorkspaceShell';
import { api, setAuthToken } from './services/api';
import type { ModuleKey, WorkspaceData } from './types/careeros';

export default function App() {
  const [view, setView] = useState<'landing' | 'workspace'>('landing');
  const [activeModule, setActiveModule] = useState<ModuleKey>('overview');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [workspace, setWorkspace] = useState<WorkspaceData | null>(null);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  const loadWorkspace = useCallback(async () => {
    setLoadingWorkspace(true);
    try {
      const ws = await api.getWorkspace();
      setWorkspace(ws);
      setView('workspace');
    } catch {
      setWorkspace(null);
      setAuthToken(null);
      setView('landing');
    } finally {
      setLoadingWorkspace(false);
    }
  }, []);

  useEffect(() => {
    api.health().catch(() => {
      // Initial background health check
    });
  }, []);

  async function handleLaunchDemo(targetModule: ModuleKey = 'overview') {
    setActiveModule(targetModule);
    setLoadingWorkspace(true);
    try {
      await api.loginDemo();
      await loadWorkspace();
    } finally {
      setLoadingWorkspace(false);
    }
  }

  function handleOpenModule(moduleKey: ModuleKey) {
    setActiveModule(moduleKey);
    if (workspace) {
      setView('workspace');
    } else {
      handleLaunchDemo(moduleKey);
    }
  }

  function handleSignOut() {
    setAuthToken(null);
    setWorkspace(null);
    setDemoMode(false);
    setView('landing');
  }

  if (loadingWorkspace && !workspace) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-5 text-center">
          <p className="font-display text-base font-bold text-slate-900">CareerOS</p>
          <p className="mt-1 text-xs text-slate-600">Loading your connected student profile...</p>
        </div>
      </div>
    );
  }

  if (view === 'workspace' && workspace) {
    return (
      <WorkspaceShell
        workspace={workspace}
        activeModule={activeModule}
        demoMode={demoMode}
        onSelectModule={setActiveModule}
        onToggleDemoMode={setDemoMode}
        onWorkspaceUpdate={setWorkspace}
        onGoHome={() => setView('landing')}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <>
      <LandingPage
        isAuthenticated={Boolean(workspace)}
        onGetStarted={() => setAuthModalOpen(true)}
        onOpenModule={handleOpenModule}
        onLaunchDemo={() => handleLaunchDemo('overview')}
      />
      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={async () => {
          setAuthModalOpen(false);
          await loadWorkspace();
        }}
      />
    </>
  );
}
