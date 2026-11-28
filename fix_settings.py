import os
filepath = r'c:\Antigravity\SElF improvement\src\pages\Settings.tsx'
with open(filepath, 'r') as f:
    content = f.read()

start_str = '<div className="settings-columns">'
end_str = '{/* Explicit spacer to prevent mobile browser UI cut-off */}'
start_idx = content.find(start_str)
end_idx = content.find(end_str)

new_jsx = """<div className="settings-grid">
  
  {/* Card 1: Identity */}
  <div className="panel settings-card flex flex-col justify-between">
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 mb-2">
        <User size={18} color="var(--primary)" />
        <h3 className="settings-section-title">HUNTER IDENTITY</h3>
      </div>
      
      <div className="flex gap-4 items-center mb-2">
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
        
        <div className="flex-1">
          <label className="input-label">Hunter Name</label>
          <div className="flex gap-2">
            <input 
              type="text" 
              className="input-field flex-1" 
              value={editName}
              onChange={e => setEditName(e.target.value)}
              placeholder="Enter Hunter Name"
              maxLength={15}
            />
            <button 
              className="btn-primary" 
              onClick={handleSaveName}
              disabled={savingName || !editName.trim() || editName === profile.name}
              style={{ padding: '0 1rem', flexShrink: 0 }}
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
        <div className="settings-value">{user?.email}</div>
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
      <button 
        className="btn-secondary w-full flex items-center justify-center gap-2"
        onClick={async () => {
          if (user?.email) {
            try {
              await resetPassword(user.email);
              alert('Password reset link sent to ' + user.email);
            } catch (err) {
              alert('Failed to send reset link');
            }
          }
        }}
      >
        <Shield size={16} />
        SEND PASSWORD RESET LINK
      </button>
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
      
"""

content = content[:start_idx] + new_jsx + content[end_idx:]

css_old = ".settings-columns {\n          display: flex;\n          gap: 1.5rem;\n          align-items: flex-start;\n          width: 100%;\n        }\n\n        .settings-col {\n          display: flex;\n          flex-direction: column;\n          gap: 1.5rem;\n          flex: 1;\n          min-width: 0;\n        }"
css_new = ".settings-grid {\n          display: grid;\n          grid-template-columns: 1fr 1fr;\n          gap: 1.5rem;\n        }"
content = content.replace(css_old, css_new)

media_old = ".settings-columns {\n            flex-direction: column;\n          }"
media_new = ".settings-grid {\n            grid-template-columns: 1fr;\n          }"
content = content.replace(media_old, media_new)

with open(filepath, 'w') as f:
    f.write(content)
