import React from 'react';
import { useGame } from '../context/GameContext';
import { useAuth } from '../context/AuthContext';
import { 
  Activity, 
  Target, 
  BarChart3, 
  Settings,
  ChevronRight,
  Flame,
  Zap,
  Crown,
  BookOpen
} from 'lucide-react';
import { SLLogo } from './SLLogo';

interface LayoutProps {
  children: React.ReactNode;
  currentPath: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentPath }) => {
  const { profile, updateProfilePicture } = useGame();
  const { user } = useAuth();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const xpProgress = Math.min(100, (profile.xp % 100));
  const displayName = profile.name || user?.displayName || user?.email?.split('@')[0] || 'Hunter';

  const navItems = [
    { path: '/', icon: Activity, label: 'Command Center', shortLabel: 'Home' },
    { path: '/habits', icon: Target, label: 'Quest Board', shortLabel: 'Quests' },
    { path: '/stats', icon: BarChart3, label: 'Stats', shortLabel: 'Stats' },
    { path: '/leaderboard', icon: Crown, label: 'Rankings', shortLabel: 'Ranks' },
    { path: '/guide', icon: BookOpen, label: 'Guide', shortLabel: 'Guide' },
    { path: '/settings', icon: Settings, label: 'Config', shortLabel: 'Config' },
  ];

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onerror = () => {
      alert('Failed to read image file. Please try another image.');
    };
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => {
        alert('Invalid image file. Please select a valid PNG, JPG, or WebP image.');
      };
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 128;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const base64Url = canvas.toDataURL('image/jpeg', 0.8);
          updateProfilePicture(base64Url);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <SLLogo size={22} />
          <span className="logo-text text-gradient">SOLO LEVELERS</span>
        </div>

        {/* Hunter Status Card */}
        <div className="player-card">
          <input 
            type="file" 
            ref={fileInputRef} 
            style={{ display: 'none' }} 
            accept="image/*"
            onChange={handleFileChange}
          />
          <div className="player-avatar-wrapper">
            <div className="player-avatar" onClick={handleAvatarClick} style={{ cursor: 'pointer', overflow: 'hidden' }} title="Click to change profile picture">
              <img src={profile.photoUrl || "/neon_pfp.png"} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div className="avatar-ring"></div>
              <div className="avatar-edit-overlay">
                <span style={{ fontSize: '0.6rem', fontWeight: 700 }}>EDIT</span>
              </div>
            </div>
          </div>

          <h3 className="player-name">{displayName}</h3>
          
          <div className="player-rank-container">
            <div className="player-rank badge badge-cyan">
              <Flame size={10} />
              <span>{profile.rankTitle}</span>
            </div>
          </div>

          <div className="player-level-section">
            <div className="level-header">
              <div className="level-tag">
                <span className="level-label">LV</span>
                <span className="level-number">{profile.level}</span>
              </div>
              <span className="xp-label">{profile.xp} XP</span>
            </div>
            <div className="progress-bar-bg">
              <div 
                className="progress-bar-fill" 
                style={{ 
                  width: `${xpProgress}%`,
                  background: 'linear-gradient(90deg, var(--primary), var(--secondary))'
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <a 
              key={item.path}
              href={item.path} 
              className={`nav-link ${currentPath === item.path ? 'active' : ''}`}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
              {currentPath === item.path && <ChevronRight size={14} className="nav-arrow" />}
            </a>
          ))}
        </nav>

        {/* Bottom Stats */}
        <div className="sidebar-footer">
          <div className="footer-stat">
            <Zap size={14} color="var(--accent-gold)" />
            <span>{profile.xp} Total XP</span>
          </div>
        </div>
      </aside>

        {/* Mobile Header (Sticky Status) */}
        <div className="mobile-header">
          <div className="mh-left">
            <div 
              onClick={handleAvatarClick} 
              style={{ width: '32px', height: '32px', borderRadius: '50%', overflow: 'hidden', flexShrink: 0, border: '1.5px solid var(--primary-dim)', cursor: 'pointer' }}
            >
              <img src={profile.photoUrl || "/neon_pfp.png"} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div className="mh-player-info">
              <span className="mh-name">{displayName}</span>
              <span className="mh-rank">{profile.rankTitle}</span>
            </div>
          </div>
          <div className="mh-right">
            <div className="mh-level-box">
              <span className="mh-lvl-lbl">LV</span>
              <span className="mh-lvl-num">{profile.level}</span>
            </div>
            <div className="mh-xp-bar-container">
              <span className="mh-xp-text">{profile.xp} XP</span>
              <div className="progress-bar-bg" style={{ height: '4px', width: '60px' }}>
                <div 
                  className="progress-bar-fill" 
                  style={{ 
                    width: `${xpProgress}%`,
                    background: 'linear-gradient(90deg, var(--primary), var(--secondary))'
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Bottom Navigation */}
        <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
          {navItems.map(item => {
            const isActive = currentPath === item.path;
            return (
              <a 
                key={item.path}
                href={item.path}
                className={`mobile-nav-item ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <div className="icon-wrapper">
                  <item.icon size={20} strokeWidth={isActive ? 2.5 : 1.75} />
                  {isActive && <div className="active-dot" />}
                </div>
                <span className="mobile-nav-label">{item.shortLabel}</span>
              </a>
            );
          })}
        </nav>

        <main className="main-content">
          {children}
        </main>

      <style>{`
        .app-layout {
          display: flex;
          min-height: 100vh;
          min-height: 100dvh;
          background-color: var(--bg-base);
          position: relative;
        }

        .sidebar {
          width: 260px;
          height: 100vh;
          height: 100dvh;
          position: fixed;
          left: 0;
          top: 0;
          background-color: var(--bg-elevated);
          border-right: 1px solid var(--border);
          padding: 1.15rem 0.95rem;
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
          z-index: 100;
          overflow-y: auto;
          transition: transform 0.3s ease;
        }

        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          padding: 0.25rem 0.4rem;
          margin-bottom: 0.35rem;
          flex-shrink: 0;
        }

        .logo-text {
          font-family: var(--font-display);
          font-size: 1.08rem;
          font-weight: 900;
          letter-spacing: 1.5px;
          white-space: nowrap;
        }

        /* CENTERED HUNTER STATUS CARD */
        .player-card {
          background: linear-gradient(135deg, var(--bg-card) 0%, rgba(123, 47, 255, 0.1) 100%);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 0.85rem 0.95rem;
          margin-bottom: 0.5rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          position: relative;
          overflow: hidden;
          flex-shrink: 0;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
        }

        .player-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--primary), var(--secondary), transparent);
        }

        .player-avatar-wrapper {
          display: flex;
          justify-content: center;
          width: 100%;
          margin-bottom: 0.35rem;
        }

        .player-avatar {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          flex-shrink: 0;
        }

        .avatar-ring {
          position: absolute;
          inset: -2px;
          border-radius: 50%;
          border: 1.5px solid var(--secondary);
          opacity: 0.7;
          box-shadow: 0 0 12px var(--secondary-glow);
        }

        .avatar-edit-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.65);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.2s ease;
          border-radius: 50%;
          color: white;
        }

        .player-avatar:hover .avatar-edit-overlay {
          opacity: 1;
        }

        .player-name {
          font-family: var(--font-body);
          font-size: 0.95rem;
          font-weight: 700;
          text-transform: none;
          letter-spacing: 0.4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          line-height: 1.2;
          color: var(--text-primary);
          margin-bottom: 0.25rem;
          max-width: 100%;
        }

        .player-rank-container {
          display: flex;
          justify-content: center;
          width: 100%;
          margin-bottom: 0.45rem;
        }

        .player-rank {
          font-size: 0.58rem !important;
          padding: 0.15rem 0.5rem !important;
          line-height: 1;
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          border-radius: 99px;
        }

        .player-level-section {
          width: 100%;
          margin-top: 0;
        }

        .level-header {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          margin-bottom: 0.25rem;
          width: 100%;
        }

        .level-tag {
          display: flex;
          align-items: baseline;
          gap: 0.25rem;
        }

        .level-label {
          font-family: var(--font-display);
          font-size: 0.6rem;
          color: var(--text-muted);
          letter-spacing: 1px;
        }

        .level-number {
          font-family: var(--font-display);
          font-size: 1.15rem;
          font-weight: 900;
          color: var(--secondary);
          text-shadow: 0 0 10px var(--secondary-glow);
          line-height: 1;
        }

        .xp-label {
          font-family: var(--font-mono);
          font-size: 0.65rem;
          color: var(--text-muted);
        }

        .progress-bar-bg {
          width: 100%;
          height: 5px;
          background: rgba(255, 255, 255, 0.06);
          border-radius: 3px;
          overflow: hidden;
          position: relative;
        }

        /* NAVIGATION */
        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
          overflow-x: hidden;
          padding-right: 0.25rem;
          flex-shrink: 0;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          padding: 0.72rem 0.95rem;
          border-radius: var(--radius-sm);
          color: var(--text-muted);
          font-family: var(--font-body);
          font-weight: 600;
          font-size: 0.92rem;
          letter-spacing: 0.4px;
          transition: all 0.2s ease;
          border: 1px solid transparent;
          position: relative;
        }

        .nav-link:hover {
          color: var(--text-secondary);
          background: rgba(255, 255, 255, 0.02);
        }

        .nav-link.active {
          color: var(--text-primary);
          background: var(--primary-subtle);
          border-color: rgba(123, 47, 255, 0.2);
        }

        .nav-link.active svg:first-child {
          color: var(--primary);
        }

        .nav-arrow {
          margin-left: auto;
          color: var(--primary);
          opacity: 0.7;
        }

        /* FOOTER */
        .sidebar-footer {
          padding-top: 1rem;
          border-top: 1px solid var(--border);
          margin-top: auto;
          flex-shrink: 0;
        }

        .footer-stat {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 0.75rem;
          font-family: var(--font-mono);
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        /* MAIN */
        .main-content {
          margin-left: 280px;
          padding: 2rem 2.5rem;
          width: calc(100% - 280px);
          min-height: 100vh;
          min-height: 100dvh;
        }

        .mobile-header {
          display: none;
        }

        .mobile-overlay {
          display: none;
        }

        /* RESPONSIVE LAYOUT - Mobile, small tablets, and vertical/portrait monitors */
        @media (max-width: 1024px), (orientation: portrait), (max-aspect-ratio: 1/1) {
          .sidebar {
            display: none;
          }

          .mobile-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: calc(58px + env(safe-area-inset-top));
            padding-top: env(safe-area-inset-top);
            background: rgba(10, 10, 26, 0.92);
            backdrop-filter: blur(16px);
            -webkit-backdrop-filter: blur(16px);
            border-bottom: 1px solid rgba(255, 255, 255, 0.08);
            z-index: 1000;
            padding-left: 1rem;
            padding-right: 1rem;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
          }

          .mh-left {
            display: flex;
            align-items: center;
            gap: 0.65rem;
            flex: 1;
            min-width: 0;
          }

          .mh-player-info {
            display: flex;
            flex-direction: column;
            min-width: 0;
            gap: 2px;
          }

          .mh-name {
            font-size: 0.95rem;
            font-weight: 700;
            line-height: 1.1;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            color: var(--text-primary);
          }

          .mh-rank {
            font-family: var(--font-display);
            font-size: 0.55rem;
            color: var(--secondary);
            letter-spacing: 1px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .mh-right {
            display: flex;
            align-items: center;
            gap: 0.65rem;
            flex-shrink: 0;
          }

          .mh-level-box {
            display: flex;
            align-items: baseline;
            gap: 0.2rem;
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid var(--border);
            padding: 0.2rem 0.45rem;
            border-radius: var(--radius-sm);
          }
          
          .mh-lvl-lbl {
            font-family: var(--font-display);
            font-size: 0.55rem;
            color: var(--text-muted);
            font-weight: 700;
          }

          .mh-lvl-num {
            font-family: var(--font-display);
            font-size: 1.15rem;
            font-weight: 900;
            color: var(--primary);
            text-shadow: 0 0 10px var(--primary-glow);
          }

          .mh-xp-bar-container {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 0.2rem;
          }

          .mh-xp-text {
            font-family: var(--font-mono);
            font-size: 0.6rem;
            color: var(--text-secondary);
            font-weight: 600;
          }

          .mobile-bottom-nav {
            display: flex;
            align-items: center;
            justify-content: space-around;
            position: fixed;
            bottom: 0;
            left: 0;
            width: 100%;
            height: calc(62px + env(safe-area-inset-bottom));
            padding-bottom: env(safe-area-inset-bottom);
            background: rgba(8, 8, 22, 0.94);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border-top: 1px solid rgba(255, 255, 255, 0.08);
            z-index: 1000;
            box-shadow: 0 -4px 25px rgba(0, 0, 0, 0.6);
          }

          .mobile-nav-item {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
            color: var(--text-muted);
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
            position: relative;
            padding: 4px 0;
            -webkit-tap-highlight-color: transparent;
          }

          .mobile-nav-item:active {
            transform: scale(0.92);
          }

          .mobile-nav-item.active {
            color: var(--primary);
          }

          .mobile-nav-label {
            font-family: var(--font-display);
            font-size: 0.58rem;
            letter-spacing: 0.5px;
            font-weight: 600;
            margin-top: 2px;
            color: inherit;
            white-space: nowrap;
          }

          .icon-wrapper {
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 32px;
            height: 26px;
          }

          .active-dot {
            position: absolute;
            bottom: -3px;
            width: 4px;
            height: 4px;
            border-radius: 50%;
            background: var(--primary);
            box-shadow: 0 0 8px var(--primary-glow);
          }

          .main-content {
            margin-left: 0;
            width: 100%;
            min-width: 0;
            max-width: 100vw;
            overflow-x: hidden;
            padding: 1rem;
            padding-top: calc(64px + env(safe-area-inset-top));
            padding-bottom: calc(76px + env(safe-area-inset-bottom));
          }
        }
      `}</style>
    </div>
  );
};
