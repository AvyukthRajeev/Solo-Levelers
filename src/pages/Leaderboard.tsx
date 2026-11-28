import React, { useEffect, useState } from 'react';
import { getLeaderboard, getUserRankNumber } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { useGame } from '../context/GameContext';
import type { LeaderboardEntry } from '../types';
import { Trophy, Zap, User, Flame, Crown, RefreshCw } from 'lucide-react';


const MEDAL_COLORS = [
  { border: '#FFD700', glow: 'rgba(255,215,0,0.45)', bg: 'rgba(255,215,0,0.08)', crown: '#FFD700', label: '1ST' },
  { border: '#C0C0C0', glow: 'rgba(192,192,192,0.35)', bg: 'rgba(192,192,192,0.06)', crown: '#C0C0C0', label: '2ND' },
  { border: '#CD7F32', glow: 'rgba(205,127,50,0.35)', bg: 'rgba(205,127,50,0.06)', crown: '#CD7F32', label: '3RD' },
];

const Avatar: React.FC<{ photoUrl?: string; size: number; glow?: string }> = ({ photoUrl, size, glow }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: '50%',
      overflow: 'hidden',
      flexShrink: 0,
      border: `2px solid ${glow ?? 'var(--border)'}`,
      boxShadow: glow ? `0 0 14px ${glow}` : 'none',
      background: 'var(--bg-card)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    {photoUrl ? (
      <img src={photoUrl} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    ) : (
      <User size={size * 0.5} color="var(--text-muted)" />
    )}
  </div>
);

/* ───────────────────────────────────────────────── Podium card ── */

const PodiumCard: React.FC<{
  entry: LeaderboardEntry;
  place: 0 | 1 | 2;
  isMe: boolean;
}> = ({ entry, place, isMe }) => {
  const m = MEDAL_COLORS[place];
  const heights = [120, 80, 60]; // visual height difference for the 3 podiums
  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.5rem',
        order: place === 0 ? 1 : place === 1 ? 0 : 2, // gold in center, silver left, bronze right
      }}
    >
      {/* Crown */}
      <Crown
        size={place === 0 ? 26 : 20}
        fill={m.crown}
        color={m.crown}
        style={{ filter: `drop-shadow(0 0 8px ${m.glow})`, flexShrink: 0 }}
      />

      {/* Avatar */}
      <div style={{ position: 'relative' }}>
        <Avatar photoUrl={entry.photoUrl} size={place === 0 ? 68 : 54} glow={m.border} />
        {isMe && (
          <span
            style={{
              position: 'absolute',
              bottom: -6,
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'var(--primary)',
              color: '#fff',
              fontSize: '0.55rem',
              fontWeight: 700,
              letterSpacing: '1px',
              padding: '1px 6px',
              borderRadius: 99,
              whiteSpace: 'nowrap',
              fontFamily: 'var(--font-display)',
            }}
          >
            YOU
          </span>
        )}
      </div>

      {/* Name */}
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: place === 0 ? '0.7rem' : '0.6rem',
          fontWeight: 700,
          color: m.crown,
          letterSpacing: '1px',
          textAlign: 'center',
          maxWidth: 90,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          marginTop: isMe ? '0.4rem' : 0,
        }}
      >
        {entry.name || 'Hunter'}
      </span>

      {/* Rank title */}
      <span
        style={{
          fontSize: '0.6rem',
          color: 'var(--text-muted)',
          fontFamily: 'var(--font-display)',
          letterSpacing: '0.5px',
          textAlign: 'center',
        }}
      >
        {entry.rank?.replace('-Rank', '') ?? '—'}
      </span>

      {/* Podium base */}
      <div
        style={{
          width: '100%',
          height: `${heights[place]}px`,
          background: `linear-gradient(180deg, ${m.bg} 0%, rgba(0,0,0,0.0) 100%)`,
          border: `1px solid ${m.border}`,
          borderBottom: 'none',
          borderRadius: '10px 10px 0 0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-start',
          paddingTop: '0.65rem',
          gap: '0.3rem',
          boxShadow: `0 0 20px ${m.glow}`,
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: place === 0 ? '1.4rem' : '1.1rem',
            fontWeight: 900,
            color: m.crown,
            lineHeight: 1,
          }}
        >
          {m.label}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Zap size={11} color="var(--accent-gold)" />
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.65rem',
              color: 'var(--text-secondary)',
              fontWeight: 700,
            }}
          >
            {entry.xp} XP
          </span>
        </div>
      </div>
    </div>
  );
};

/* ───────────────────────────────────────────────── Row card ── */

const RankRow: React.FC<{
  entry: LeaderboardEntry;
  index: number;
  isMe: boolean;
  userExactRank: number | null;
}> = ({ entry, index, isMe, userExactRank }) => {
  const rankNum = index >= 50 && isMe ? (userExactRank ? `#${userExactRank}` : '—') : `#${index + 1}`;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.75rem 1rem',
        borderRadius: 14,
        border: `1px solid ${isMe ? 'var(--primary)' : 'var(--border)'}`,
        background: isMe
          ? 'linear-gradient(135deg, var(--primary-subtle) 0%, rgba(0,229,255,0.04) 100%)'
          : 'var(--bg-panel)',
        boxShadow: isMe ? '0 0 18px var(--primary-glow)' : 'none',
        transition: 'all 0.2s ease',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* isMe glow line */}
      {isMe && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 2,
            background: 'linear-gradient(90deg, transparent, var(--primary), var(--secondary), transparent)',
          }}
        />
      )}

      {/* Rank number */}
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '0.7rem',
          fontWeight: 900,
          color: isMe ? 'var(--primary)' : 'var(--text-muted)',
          minWidth: 32,
          textAlign: 'center',
          flexShrink: 0,
        }}
      >
        {rankNum}
      </span>

      {/* Avatar */}
      <Avatar
        photoUrl={entry.photoUrl}
        size={40}
        glow={isMe ? 'var(--primary)' : undefined}
      />

      {/* Name & rank */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'nowrap' }}>
          <span
            style={{
              fontFamily: 'var(--font-body)',
              fontWeight: 700,
              fontSize: '0.9rem',
              color: isMe ? 'var(--primary)' : 'var(--text-primary)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {entry.name || 'Unknown Hunter'}
          </span>
          {isMe && (
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '0.55rem',
                color: 'var(--primary)',
                fontWeight: 700,
                letterSpacing: '1px',
                flexShrink: 0,
                opacity: 0.8,
              }}
            >
              YOU
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
          <Flame size={10} color="var(--secondary)" />
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.58rem',
              color: 'var(--secondary)',
              letterSpacing: '0.5px',
              fontWeight: 700,
            }}
          >
            {entry.rank?.replace('-Rank', '') ?? '—'}
          </span>
        </div>
      </div>

      {/* Level & XP block */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', flexShrink: 0, gap: 2 }}>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '0.85rem',
            fontWeight: 900,
            color: 'var(--primary)',
          }}
        >
          LV {entry.level}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Zap size={10} color="var(--accent-gold)" />
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.65rem',
              color: 'var(--text-muted)',
              fontWeight: 700,
            }}
          >
            {entry.xp}
          </span>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────── Main page ── */

export const Leaderboard: React.FC = () => {
  const { user } = useAuth();
  const { profile } = useGame();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const [userExactRank, setUserExactRank] = useState<number | null>(null);

  const fetchLeaderboard = async () => {
    setLoading(true);
    setSpinning(true);
    try {
      const data = await getLeaderboard(50);

      if (user && profile && !data.find((d) => d.id === user.uid)) {
        data.push({
          id: user.uid,
          name: profile.name || 'Unknown Hunter',
          photoUrl: profile.photoUrl,
          xp: profile.xp || 0,
          level: profile.level || 1,
          rank: profile.rankTitle || 'E-Rank Novice',
        } as LeaderboardEntry);

        const exactRank = await getUserRankNumber(profile.xp || 0);
        setUserExactRank(exactRank);
      } else {
        setUserExactRank(null);
      }

      setEntries(data as LeaderboardEntry[]);
    } catch (err) {
      console.error('Failed to load leaderboard', err);
    } finally {
      setLoading(false);
      setTimeout(() => setSpinning(false), 600);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const top3 = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <div style={{ minHeight: '90vh', paddingBottom: '2rem' }}>
      {/* ── Header ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.5rem',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Trophy size={26} color="var(--accent-gold)" style={{ filter: 'drop-shadow(0 0 8px rgba(255,215,0,0.5))' }} />
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.1rem, 4vw, 1.5rem)',
              fontWeight: 900,
              letterSpacing: '4px',
              background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              margin: 0,
            }}
          >
            RANKINGS
          </h1>
        </div>

        <button
          onClick={fetchLeaderboard}
          disabled={loading}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 1rem',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--primary-subtle)',
            border: '1px solid var(--primary-dim)',
            color: 'var(--primary)',
            fontFamily: 'var(--font-display)',
            fontSize: '0.7rem',
            fontWeight: 700,
            letterSpacing: '1px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
            transition: 'all 0.2s',
          }}
        >
          <RefreshCw size={14} style={{ animation: spinning ? 'lb-spin 0.6s linear infinite' : 'none' }} />
          REFRESH
        </button>
      </div>

      {/* ── Content ── */}
      {loading ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            padding: '4rem 0',
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              border: '3px solid rgba(123,47,255,0.2)',
              borderTop: '3px solid var(--primary)',
              borderRadius: '50%',
              animation: 'lb-spin 0.8s linear infinite',
            }}
          />
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '2px' }}>
            FETCHING HUNTERS...
          </span>
        </div>
      ) : entries.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '4rem 1rem',
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-display)',
            fontSize: '0.75rem',
            letterSpacing: '2px',
          }}
        >
          NO HUNTERS REGISTERED YET.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* ── Podium (top 3) ── */}
          {top3.length >= 1 && (
            <div
              style={{
                background: 'linear-gradient(180deg, rgba(123,47,255,0.06) 0%, rgba(0,229,255,0.02) 100%)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-xl)',
                padding: '1.5rem 1rem 0',
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              {/* subtle grid bg */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundImage:
                    'linear-gradient(rgba(123,47,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(123,47,255,0.04) 1px, transparent 1px)',
                  backgroundSize: '30px 30px',
                  pointerEvents: 'none',
                }}
              />

              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.6rem',
                  letterSpacing: '3px',
                  color: 'var(--text-muted)',
                  textAlign: 'center',
                  marginBottom: '1.25rem',
                  position: 'relative',
                  zIndex: 1,
                }}
              >
                ◆ TOP HUNTERS ◆
              </p>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  position: 'relative',
                  zIndex: 1,
                }}
              >
                {[
                  top3[1] ?? null, // silver left
                  top3[0],        // gold centre
                  top3[2] ?? null, // bronze right
                ]
                  .filter(Boolean)
                  .map((e, visualIdx) => {
                    // Map visual index back to actual place
                    const actualPlace = (top3[1] && top3[2])
                      ? ([1, 0, 2][visualIdx] as 0 | 1 | 2)
                      : (top3.length === 2
                        ? ([1, 0][visualIdx] as 0 | 1 | 2)
                        : 0);
                    return (
                      <PodiumCard
                        key={e!.id}
                        entry={e! as LeaderboardEntry & { photoUrl?: string }}
                        place={actualPlace}
                        isMe={e!.id === user?.uid}
                      />
                    );
                  })}
              </div>
            </div>
          )}

          {/* ── Rest of the list ── */}
          {rest.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.58rem',
                  letterSpacing: '2px',
                  color: 'var(--text-muted)',
                  marginBottom: '0.25rem',
                  paddingLeft: '0.25rem',
                }}
              >
                ◆ RANKINGS
              </p>
              {rest.map((entry, i) => (
                <RankRow
                  key={entry.id}
                  entry={entry}
                  index={i + 3}
                  isMe={entry.id === user?.uid}
                  userExactRank={userExactRank}
                />
              ))}
            </div>
          )}

          {/* If the current user is NOT in top-3 but IS in entries (within top-50) they appear in rest */}
          {/* If user is below top-50 their card was pushed at the end — still in rest, but already handled */}

        </div>
      )}

      <style>{`
        @keyframes lb-spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
