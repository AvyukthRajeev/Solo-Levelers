import React from 'react';
import { useGame } from '../context/GameContext';
import { APP_THEMES } from '../constants/themes';
import { Palette } from 'lucide-react';

export const ThemePickerModal: React.FC = () => {
  const { profile, updateTheme } = useGame();

  // Only show if theme is undefined or not in the list (including exclusive 'shadow' theme)
  const hasValidTheme = profile.theme && (
    profile.theme === 'shadow' || APP_THEMES.some(t => t.id === profile.theme)
  );

  if (hasValidTheme) return null;

  return (
    <div className="modal-overlay" style={{ zIndex: 9999 }}>
      <div className="modal-content theme-picker-modal" style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
          <Palette size={40} color="var(--primary)" />
        </div>

        <h2 className="text-gradient" style={{ fontSize: '1.5rem', marginBottom: '0.5rem', letterSpacing: '2px' }}>
          CHOOSE YOUR AURA
        </h2>

        <p className="text-secondary" style={{ marginBottom: '1.5rem', fontSize: '0.85rem' }}>
          Select a system theme color. You can change this later in Settings.
        </p>

        <div className="theme-options-grid">
          {APP_THEMES.map(theme => {
            const isUnlocked = theme.id === 'default' ||
              profile.level >= (theme.unlockLevel ?? 1) ||
              (profile.unlockedAuras?.includes(theme.id) ?? false);
            return (
              <div key={theme.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', opacity: isUnlocked ? 1 : 0.3 }}>
                <button
                  onClick={() => isUnlocked && updateTheme(theme.id)}
                  title={isUnlocked ? theme.name : 'Locked (Level Up to Unlock!)'}
                  aria-label={theme.name}
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    background: theme.color,
                    border: '2px solid transparent',
                    cursor: isUnlocked ? 'pointer' : 'not-allowed',
                    transition: 'all 0.2s ease',
                    boxShadow: `0 0 10px ${theme.color}40`,
                    WebkitTapHighlightColor: 'transparent'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = isUnlocked ? 'scale(1.1)' : 'scale(1)';
                    e.currentTarget.style.boxShadow = isUnlocked ? `0 0 20px ${theme.color}` : 'none';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.boxShadow = isUnlocked ? `0 0 10px ${theme.color}40` : 'none';
                  }}
                />
                <span style={{ fontSize: '0.65rem', color: isUnlocked ? 'var(--text-secondary)' : 'var(--text-dim)', fontWeight: 600 }}>
                  {isUnlocked ? theme.name : 'LOCKED'}
                </span>
              </div>
            );
          })}
        </div>

        <style>{`
          .theme-picker-modal {
            padding: 2rem 1.5rem;
            max-width: 480px;
          }
          .theme-options-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 1rem;
            margin-bottom: 1.5rem;
            justify-items: center;
          }
          @media (max-width: 480px) {
            .theme-picker-modal {
              padding: 1.5rem 1rem;
            }
            .theme-options-grid {
              grid-template-columns: repeat(3, 1fr);
              gap: 0.75rem;
            }
          }
        `}</style>

      </div>
    </div>
  );
};
