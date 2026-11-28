import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { GameProvider, useGame } from './context/GameContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Habits } from './pages/Habits';
import { Stats } from './pages/Stats';
import { Settings } from './pages/Settings';
import { Login } from './pages/Login';
import { Leaderboard } from './pages/Leaderboard';
import { HunterGuide } from './pages/HunterGuide';
import { ThemePickerModal } from './components/ThemePickerModal';
import { SLLogo } from './components/SLLogo';

const AuthenticatedApp: React.FC<{ currentPath: string }> = ({ currentPath }) => {
  const { isInitialLoaded } = useGame();

  if (!isInitialLoaded) {
    return (
      <div className="login-page">
        <div className="bg-grid"></div>
        <div className="bg-glow"></div>
        <div className="login-container" style={{ textAlign: 'center', padding: '3.5rem 1.5rem', maxWidth: '440px' }}>
          <div className="login-logo" style={{ marginBottom: '1.5rem' }}>
            <SLLogo size={52} />
          </div>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid rgba(0, 229, 255, 0.15)',
            borderTop: '3px solid #00e5ff',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
            margin: '0 auto 1.5rem'
          }} />
          <h2 style={{ 
            color: '#fff', 
            fontFamily: 'var(--font-display, sans-serif)', 
            letterSpacing: '3px', 
            fontSize: '1.25rem', 
            fontWeight: 800,
            marginBottom: '0.6rem' 
          }}>
            AWAKENING SYSTEM...
          </h2>
          <p style={{ 
            color: 'var(--text-secondary, #94a3b8)', 
            fontSize: '0.85rem',
            letterSpacing: '0.5px' 
          }}>
            Synchronizing Hunter data & quest registry...
          </p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  const routes: Record<string, React.ReactNode> = {
    '/': <Dashboard />,
    '/habits': <Habits />,
    '/stats': <Stats />,
    '/leaderboard': <Leaderboard />,
    '/guide': <HunterGuide />,
    '/settings': <Settings />,
  };

  const pageContent = routes[currentPath] || <Dashboard />;

  return (
    <>
      <ThemePickerModal />
      <Layout currentPath={currentPath}>
        {pageContent}
      </Layout>
    </>
  );
};

const AppContent = () => {
  const { user } = useAuth();
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    };

    const originalPushState = window.history.pushState;
    window.history.pushState = function(...args: any[]) {
      originalPushState.apply(this, args as any);
      handleLocationChange();
    };

    window.addEventListener('popstate', handleLocationChange);
    
    const handleLinkClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest('a');
      
      if (anchor && anchor.href && anchor.href.startsWith(window.location.origin)) {
        e.preventDefault();
        const path = new URL(anchor.href).pathname;
        if (path !== window.location.pathname) {
          window.history.pushState({}, '', path);
        }
      }
    };
    
    document.addEventListener('click', handleLinkClick);

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      document.removeEventListener('click', handleLinkClick);
      window.history.pushState = originalPushState;
    };
  }, []);

  if (!user) {
    return <Login />;
  }

  return (
    <GameProvider>
      <AuthenticatedApp currentPath={currentPath} />
    </GameProvider>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
