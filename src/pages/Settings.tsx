import React, { useState, useRef, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { useAuth } from '../context/AuthContext';
import { LogOut, Shield, User, Zap, TrendingUp, AlertTriangle, RotateCcw, Palette, Check, BookOpen, Lock } from 'lucide-react';
import { APP_THEMES } from '../constants/themes';
import { isProfane, cleanName } from '../utils/filter';

export const Settings: React.FC = () => {
  const { profile, clearCurrentLevelXP, updateProfilePicture, updateUserName, updateTheme } = useGame();
  const { user, logout, resetPassword } = useAuth();
  
  const [editName, setEditName] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [savingPfp, setSavingPfp] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile.name) setEditName(profile.name);
  }, [profile.name]);

  const handleSaveName = async () => {
    if (!editName.trim() || editName === profile.name) return;
    
    if (isProfane(editName)) {
      alert("Inappropriate name detected. Please choose another name.");
      return;
    }

    setSavingName(true);
    try {
      await updateUserName(cleanName(editName.trim()));
    } catch(err) {
      console.error('Failed to update name', err);
    } finally {
      setSavingName(false);
    }
  };

  const compressImage = (file: File, maxWidth: number, maxHeight: number): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Failed to get canvas context'));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = (error) => reject(error);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSavingPfp(true);
    try {
      const compressedBase64 = await compressImage(file, 256, 256);
      await updateProfilePicture(compressedBase64);
    } catch(err) {
      console.error('Failed to update profile picture', err);
      alert('Failed to update profile picture. Please try a different image.');
    } finally {
      setSavingPfp(false);
      e.target.value = '';
    }
  };
  
  return (
    <div className="settings-page">
      <header className="page-header mb-8">
        <div>
          <h1 className="page-title">SYSTEM CONFIG</h1>
          <p className="page-subtitle">Manage your account and system preferences.</p>
        </div>
      </header>

      <div className="settings-grid">
  
  {/* Card 1: Identity */}
  <div className="panel settings-card flex flex-col justify-between">
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 mb-2">
        <User size={18} color="var(--primary)" />
        <h3 className="settings-section-title">HUNTER IDENTITY</h3>
      </div>
      
      <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start mb-2">
        <div className="pfp-container" onClick={() => fileInputRef.current?.click()}>
          {profile.photoUrl ? (
            <img src={profile.photoUrl} alt="Hunter Profile" className="pfp-image" />
          ) : (
            <div className="pfp-placeholder">
              <User size={32} color="var(--text-muted)" />
            </div>
          )}
          <div className="pfp-overlay">
            <span style={{ fontSize: '0.65rem', fontWeight: 'bold' }}>{savingPfp ? 'SAVING...' : 'CHANGE'}</span>
          </div>
        </div>
        <input type="file" accept="image/*" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileChange} />
        
        <div className="w-full flex-1">
          <label className="input-label">Hunter Name</label>
          <div className="flex gap-2 w-full">
            <input 
              type="text" 
              className="input-field flex-1" 
              value={editName}
              onChange={e => setEditName(e.target.value)}
              placeholder="Enter Hunter Name"
              maxLength={15}
            />
            <button 
              className="btn-primary min-h-[44px]" 
              onClick={handleSaveName}
              disabled={savingName || !editName.trim() || editName === profile.name}
              style={{ padding: '0 1.25rem', flexShrink: 0 }}
            >
              {savingName ? '...' : 'SAVE'}
            </button>
          </div>
        </div>
      </div>

      <div className="settings-field">
        <label className="input-label">Account ID</label>
        <div className="settings-value mono">{user?.uid}</div>
      </div>
      <div className="settings-field">
        <label className="input-label">Email</label>
        <div className="settings-value">
          {user?.isAnonymous ? 'Guest Session (Anonymous)' : (user?.email || 'Linked Account')}
        </div>
      </div>
    </div>
  </div>

  {/* Card 2: Status */}
  <div className="panel settings-card flex flex-col justify-between">
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 mb-2">
        <TrendingUp size={18} color="var(--primary)" />
        <h3 className="settings-section-title">HUNTER STATUS</h3>
      </div>
      <div className="settings-field">
        <label className="input-label">Current Rank</label>
        <div className="settings-value rank">
          <Shield size={14} color="var(--secondary)" />
          {profile.rankTitle}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="settings-field">
          <label className="input-label">Level</label>
          <div className="settings-value highlight">
            <TrendingUp size={14} />
            {profile.level}
          </div>
        </div>
        <div className="settings-field">
          <label className="input-label">Total XP</label>
          <div className="settings-value highlight gold">
            <Zap size={14} />
            {profile.xp}
          </div>
        </div>
      </div>
    </div>
  </div>

  {/* Card 3: Appearance */}
  <div className="panel settings-card flex flex-col justify-between">
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 mb-2">
        <Palette size={18} color="var(--primary)" />
        <h3 className="settings-section-title">APPEARANCE</h3>
      </div>
      <p className="text-secondary" style={{ fontSize: '0.8rem', lineHeight: '1.6' }}>
        Select your system's aura. Changes are applied instantly.
      </p>
      <div className="theme-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))', gap: '1rem', marginTop: '0.5rem' }}>
        {(() => {
          const availableThemes = [...APP_THEMES];
          if (profile.inventory?.theme_shadow) {
            availableThemes.push({ id: 'shadow', name: 'Shadow Monarch (Exclusive)', color: '#9d4edd', unlockLevel: 1 });
          }
          return availableThemes;
        })().map(theme => {
          const isActive = (profile.theme || 'default') === theme.id;
          const isLocked = theme.unlockLevel !== undefined && profile.level < theme.unlockLevel;
          return (
            <button
              key={theme.id}
              onClick={() => { if (!isLocked) updateTheme(theme.id); }}
              className={`theme-btn ${isActive ? 'active' : ''}`}
              title={isLocked ? `Unlocks at Level ${theme.unlockLevel}` : theme.name}
              style={{
                width: '100%', aspectRatio: '1', borderRadius: '50%',
                background: isLocked ? 'var(--bg-secondary)' : theme.color,
                border: isActive ? '3px solid white' : isLocked ? '2px dashed var(--border)' : '2px solid transparent',
                boxShadow: isActive ? `0 0 15px ${theme.color}` : 'none',
                cursor: isLocked ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease', position: 'relative', opacity: isLocked ? 0.6 : 1
              }}
            >
              {isActive && !isLocked && <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: '#000' }}><Check size={16} strokeWidth={3} /></div>}
              {isLocked && <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--text-muted)' }}><Lock size={16} /></div>}
            </button>
          );
        })}
      </div>
    </div>
  </div>

  {/* Card 4: System Access */}
  <div className="panel settings-card flex flex-col justify-between">
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 mb-2">
        <Shield size={18} color="var(--text-muted)" />
        <h3 className="settings-section-title">SYSTEM ACCESS</h3>
      </div>
      <p className="text-secondary" style={{ fontSize: '0.8rem', lineHeight: '1.6' }}>
        Securely disconnect your terminal, or request a secure link to reset your access codes (password).
      </p>
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1.5rem' }}>
      {user?.providerData?.some(p => p.providerId === 'password') && user?.email && (
        <button 
          className="btn-secondary w-full flex items-center justify-center gap-2"
          onClick={async () => {
            if (user?.email) {
              try {
                await resetPassword(user.email);
                alert('Password reset link sent to ' + user.email);
              } catch (err: any) {
                console.error('Failed to send reset link:', err);
                alert('Failed to send reset link: ' + (err?.message || 'Please try again'));
              }
            }
          }}
        >
          <Shield size={16} />
          SEND PASSWORD RESET LINK
        </button>
      )}
      <button className="btn-secondary w-full flex items-center justify-center gap-2" onClick={logout}>
        <LogOut size={16} />
        DISCONNECT (LOGOUT)
      </button>
    </div>
  </div>

  {/* Card 5: Resources */}
  <div className="panel settings-card flex flex-col justify-between">
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 mb-2">
        <BookOpen size={18} color="var(--primary)" />
        <h3 className="settings-section-title">RESOURCES</h3>
      </div>
      <p className="text-secondary" style={{ fontSize: '0.8rem', lineHeight: '1.6' }}>
        Learn the core mechanics, ranking systems, and penalties of the system.
      </p>
    </div>
    <div style={{ marginTop: '1.5rem' }}>
      <a href="/guide" className="btn-secondary flex items-center justify-center gap-2 w-full" style={{ color: 'var(--primary)', borderColor: 'var(--primary)' }}>
        <BookOpen size={16} />
        OPEN HUNTER'S GUIDE
      </a>
    </div>
  </div>

  {/* Card 6: Danger Zone */}
  <div className="panel settings-card flex flex-col justify-between">
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 mb-2">
        <AlertTriangle size={18} color="var(--accent-red)" />
        <h3 className="settings-section-title" style={{ color: 'var(--accent-red)' }}>DANGER ZONE</h3>
      </div>
      <p className="text-secondary" style={{ fontSize: '0.8rem', lineHeight: '1.6' }}>
        Made a mistake? Reset your current level's XP back to 0.
        <br/><br/><i>Note: This will only clear the XP you've earned in your current level. You will keep your current Level and Rank. Cannot be undone.</i>
      </p>
    </div>
    <div style={{ marginTop: '1.5rem' }}>
      <button 
        className="btn-secondary w-full flex items-center justify-center gap-2" 
        style={{ color: 'var(--accent-red)', borderColor: 'rgba(255, 51, 102, 0.4)', background: 'var(--accent-red-subtle)' }}
        onClick={() => {
          if (window.confirm("WARNING: Are you absolutely sure you want to reset your current level's XP? You will keep your level, but lose progress to the next level.")) {
            clearCurrentLevelXP();
          }
        }}
      >
        <RotateCcw size={16} />
        RESET CURRENT LEVEL XP
      </button>
    </div>
  </div>

</div>
      
      {/* Subtle bottom spacer for safe area clearance */}
      <div style={{ height: '20px', width: '100%' }}></div>

      <style>{`
        .page-header {
          animation: fadeIn 0.3s ease;
        }

        .page-title {
          font-size: 2rem;
          color: var(--text-primary);
          text-shadow: 0 0 30px var(--primary-glow);
          margin-bottom: 0.25rem;
        }

        .page-subtitle {
          font-family: var(--font-mono);
          font-size: 0.8rem;
          color: var(--text-muted);
          letter-spacing: 1px;
        }

        .settings-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
        }

        .settings-card {
          position: relative;
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .settings-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--border), transparent);
          opacity: 0.5;
        }

        @media (hover: hover) {
          .settings-card:hover {
            transform: translateY(-3px);
            box-shadow: var(--shadow-lg), 0 0 30px rgba(123, 47, 255, 0.06);
            border-color: color-mix(in srgb, var(--primary) 25%, var(--border));
          }
        }

        @media (max-width: 768px), (orientation: portrait), (max-aspect-ratio: 1/1) {
          .page-title {
            font-size: 1.5rem;
          }
          .settings-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }
          .settings-card {
            padding: 1.15rem 1rem;
          }
        }

        .settings-section-title {
          font-size: 0.7rem;
          letter-spacing: 2.5px;
          color: var(--text-secondary);
        }

        .settings-field {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .settings-value {
          font-family: var(--font-body);
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-primary);
          padding: 0.65rem 0.85rem;
          background: var(--bg-base);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .settings-value.mono {
          font-family: var(--font-mono);
          font-size: 0.75rem;
          color: var(--text-muted);
          word-break: break-all;
        }

        .settings-value.rank {
          color: var(--secondary);
          font-family: var(--font-display);
          font-size: 0.85rem;
          letter-spacing: 1.5px;
        }

        .settings-value.highlight {
          color: var(--secondary);
          font-family: var(--font-display);
          font-size: 1.2rem;
          font-weight: 800;
        }

        .settings-value.gold {
          color: var(--accent-gold);
        }

        .pfp-container {
          position: relative;
          width: 80px;
          height: 80px;
          border-radius: 50%;
          overflow: hidden;
          cursor: pointer;
          border: 2px solid var(--border);
          flex-shrink: 0;
          background: var(--bg-base);
        }

        .pfp-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .pfp-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pfp-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: rgba(0,0,0,0.7);
          color: white;
          text-align: center;
          padding: 4px 0;
          font-family: var(--font-mono);
          opacity: 0;
          transition: opacity 0.2s ease;
        }

        .pfp-container:hover .pfp-overlay {
          opacity: 1;
        }
      `}</style>
    </div>
  );
};
