import React from 'react';
import { 
  Swords, Shield, Zap, TrendingUp, Flame, 
  ChevronRight, Crown
} from 'lucide-react';

export const HunterGuide: React.FC = () => {
  return (
    <div className="guide-page">
      <header className="page-header mb-8">
        <div>
          <h1 className="page-title">HUNTER'S GUIDE</h1>
          <p className="page-subtitle">Understand the system. Master the grind. Level up your life.</p>
        </div>
      </header>

      {/* Core Concept */}
      <div className="guide-hero panel mb-8">
        <Swords size={36} color="var(--primary)" />
        <h2 className="text-gradient" style={{ fontSize: '1.3rem' }}>HOW THE SYSTEM WORKS</h2>
        <p className="guide-hero-text">
          Every habit you complete earns XP. XP levels you up. Levels increase your rank. 
          Compete with other Hunters on the global leaderboard. There is no ceiling. Only progress.
        </p>
      </div>

      {/* Rules Grid */}
      <div className="rules-grid">
        {/* Importance & XP */}
        <div className="rule-card panel">
          <div className="rule-icon" style={{ color: 'var(--accent-gold)' }}>
            <Zap size={24} />
          </div>
          <h3 className="rule-title">IMPORTANCE & XP</h3>
          <p className="rule-desc">Each quest has an importance level that determines its XP reward.</p>
          <div className="importance-table">
            <div className="imp-row">
              <span className="imp-badge normal">NORMAL</span>
              <span className="imp-arrow">→</span>
              <span className="imp-xp">+10 XP</span>
            </div>
            <div className="imp-row">
              <span className="imp-badge hard">HARD</span>
              <span className="imp-arrow">→</span>
              <span className="imp-xp">+15 XP</span>
            </div>
            <div className="imp-row">
              <span className="imp-badge extreme">EXTREME</span>
              <span className="imp-arrow">→</span>
              <span className="imp-xp">+20 XP</span>
            </div>
          </div>
        </div>

        {/* Habits vs Tasks */}
        <div className="rule-card panel">
          <div className="rule-icon" style={{ color: 'var(--accent-purple)' }}>
            <Swords size={24} />
          </div>
          <h3 className="rule-title">HABITS VS ONE-TIME TASKS</h3>
          <p className="rule-desc">When creating a quest, you can toggle if it is a recurring habit.</p>
          <div className="quest-type-boxes">
            <div className="q-box habit-box">
              <strong>RECURRING HABIT</strong>
              <span>Persists daily and resets at midnight. <br/><span style={{ color: 'var(--accent-red)', fontWeight: 'bold' }}>⚠️ PENALTY:</span> Miss it, and you lose <strong>5, 10, or 15 XP</strong> based on difficulty.</span>
            </div>
            <div className="q-box task-box">
              <strong>ONE-TIME TASK</strong>
              <span>Temporary. Permanently deleted at 11:59 PM. <br/><span style={{ color: 'var(--text-muted)' }}>No XP penalty if missed.</span></span>
            </div>
          </div>
        </div>

        {/* Leveling */}
        <div className="rule-card panel">
          <div className="rule-icon" style={{ color: 'var(--secondary)' }}>
            <TrendingUp size={24} />
          </div>
          <h3 className="rule-title">LEVELING UP</h3>
          <p className="rule-desc">Every 100 XP increases your level by 1. Simple, consistent, trackable.</p>
          <div className="level-example">
            <div className="lv-row"><span>0 XP</span><ChevronRight size={14} /><span>Level 1</span></div>
            <div className="lv-row"><span>100 XP</span><ChevronRight size={14} /><span>Level 2</span></div>
            <div className="lv-row"><span>500 XP</span><ChevronRight size={14} /><span>Level 6</span></div>
            <div className="lv-row"><span>1000 XP</span><ChevronRight size={14} /><span>Level 11</span></div>
            <div className="lv-row highlight"><span>∞ XP</span><ChevronRight size={14} /><span>∞ Level</span></div>
          </div>
        </div>

        {/* Ranks */}
        <div className="rule-card panel">
          <div className="rule-icon" style={{ color: 'var(--primary)' }}>
            <Shield size={24} />
          </div>
          <h3 className="rule-title">RANK PROGRESSION</h3>
          <p className="rule-desc">Every 10 levels, your rank increases. Ranks never end. How far can you go?</p>
          <div className="rank-table">
            <div className="rank-row"><span className="rank-levels">LV 1 – 10</span><span className="rank-name e-rank">E-Rank Novice</span></div>
            <div className="rank-row"><span className="rank-levels">LV 11 – 20</span><span className="rank-name d-rank">D-Rank Tracker</span></div>
            <div className="rank-row"><span className="rank-levels">LV 21 – 30</span><span className="rank-name c-rank">C-Rank Hunter</span></div>
            <div className="rank-row"><span className="rank-levels">LV 31 – 40</span><span className="rank-name b-rank">B-Rank Warrior</span></div>
            <div className="rank-row"><span className="rank-levels">LV 41 – 50</span><span className="rank-name a-rank">A-Rank Elite</span></div>
            <div className="rank-row"><span className="rank-levels">LV 51 – 60</span><span className="rank-name s-rank">S-Rank Master</span></div>
            <div className="rank-row"><span className="rank-levels">LV 61 – 70</span><span className="rank-name ss-rank">SS-Rank Phantom</span></div>
            <div className="rank-row"><span className="rank-levels">LV 71 – 80</span><span className="rank-name sss-rank">SSS-Rank Sovereign</span></div>
            <div className="rank-row infinite"><span className="rank-levels">LV 81+</span><span className="rank-name monarch">Monarch I, II, III...</span></div>
          </div>
        </div>


        {/* Leaderboard */}
        <div className="rule-card panel">
          <div className="rule-icon" style={{ color: 'var(--accent-green)' }}>
            <Crown size={24} />
          </div>
          <h3 className="rule-title">GLOBAL LEADERBOARD & IDENTITY</h3>
          <p className="rule-desc">
            All Hunters are ranked by XP. Customize your identity by setting your Hunter Name and clicking your avatar on the dashboard to upload a custom profile picture (PFP). These changes immediately sync to the global leaderboard. Your real name and email stay private.
          </p>
        </div>

        {/* Core Loop */}
        <div className="rule-card panel">
          <div className="rule-icon" style={{ color: 'var(--accent-red)' }}>
            <Flame size={24} />
          </div>
          <h3 className="rule-title">THE DAILY LOOP</h3>
          <p className="rule-desc">Complete quests. Earn XP. Level up. Climb ranks. Log your day. Stay consistent. Repeat.</p>
          <div className="loop-steps">
            <span className="loop-step">Create Quests</span>
            <ChevronRight size={12} color="var(--text-dim)" />
            <span className="loop-step">Complete Them</span>
            <ChevronRight size={12} color="var(--text-dim)" />
            <span className="loop-step">Earn XP</span>
            <ChevronRight size={12} color="var(--text-dim)" />
            <span className="loop-step">Level Up</span>
          </div>
        </div>
      </div>

      <style>{`
        .page-header { animation: fadeIn 0.3s ease; }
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

        .guide-hero {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 1rem;
          padding: 3rem 2rem;
          border-color: var(--primary-dim);
          background: radial-gradient(circle at top, rgba(123, 47, 255, 0.15) 0%, var(--bg-panel) 80%);
          position: relative;
          overflow: hidden;
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.05);
        }

        .guide-hero::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--primary), transparent);
          opacity: 0.5;
        }

        .guide-hero-text {
          max-width: 550px;
          color: var(--text-secondary);
          font-size: 1rem;
          line-height: 1.7;
        }

        .rules-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .rule-card {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
          animation: fadeInUp 0.5s ease both;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }

        .rule-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--border), transparent);
          opacity: 0.5;
        }

        @media (hover: hover) {
          .rule-card:hover {
            transform: translateY(-3px);
            box-shadow: var(--shadow-lg), 0 0 30px rgba(123, 47, 255, 0.08);
            border-color: color-mix(in srgb, var(--primary) 30%, var(--border));
          }
          
          .rule-card:hover .rule-icon {
            transform: scale(1.05);
            box-shadow: 0 0 15px currentColor;
          }
        }

        .rule-icon {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-md);
          background: var(--bg-elevated);
          border: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
          box-shadow: 0 4px 10px rgba(0,0,0,0.2);
        }

        .rule-title {
          font-size: 0.75rem;
          letter-spacing: 2.5px;
          color: var(--text-primary);
        }

        .rule-desc {
          font-size: 0.9rem;
          color: var(--text-secondary);
          line-height: 1.6;
        }

        /* QUEST TYPE BOXES */
        .quest-type-boxes {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-top: 0.5rem;
        }

        .q-box {
          padding: 0.85rem;
          background: var(--bg-base);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          position: relative;
          overflow: hidden;
          transition: all 0.2s ease;
        }
        
        .q-box:hover {
          border-color: var(--primary-dim);
          background: color-mix(in srgb, var(--bg-base) 80%, var(--primary-dim));
        }

        .q-box strong {
          display: block;
          font-family: var(--font-display);
          font-size: 0.75rem;
          letter-spacing: 1px;
          margin-bottom: 0.35rem;
        }

        .q-box span {
          display: block;
          font-size: 0.85rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }

        .habit-box strong { color: var(--primary); }
        .task-box strong { color: var(--text-muted); }

        /* IMPORTANCE TABLE */
        .importance-table {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-top: 0.5rem;
        }

        .imp-row {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.6rem 0.85rem;
          background: var(--bg-base);
          border-radius: var(--radius-sm);
          border: 1px solid var(--border);
        }

        .imp-badge {
          font-family: var(--font-display);
          font-size: 0.6rem;
          font-weight: 700;
          letter-spacing: 2px;
          padding: 0.25rem 0.6rem;
          border-radius: 100px;
        }

        .imp-badge.normal {
          color: var(--secondary);
          background: var(--secondary-subtle);
          border: 1px solid rgba(0, 229, 255, 0.2);
        }

        .imp-badge.hard {
          color: var(--accent-gold);
          background: rgba(255, 215, 0, 0.08);
          border: 1px solid rgba(255, 215, 0, 0.2);
        }

        .imp-badge.extreme {
          color: var(--accent-red);
          background: var(--accent-red-subtle);
          border: 1px solid rgba(255, 51, 102, 0.2);
        }

        .imp-arrow {
          color: var(--text-dim);
          font-size: 0.8rem;
        }

        .imp-xp {
          font-family: var(--font-display);
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--accent-gold);
          margin-left: auto;
        }

        /* LEVEL EXAMPLE */
        .level-example {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          margin-top: 0.5rem;
        }

        .lv-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-family: var(--font-mono);
          font-size: 0.75rem;
          color: var(--text-muted);
          padding: 0.4rem 0;
        }

        .lv-row.highlight {
          color: var(--secondary);
          font-weight: 600;
        }

        /* RANK TABLE */
        .rank-table {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.5rem;
          margin-top: 0.5rem;
        }

        .rank-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.6rem 0.8rem;
          background: var(--bg-base);
          border-radius: var(--radius-sm);
          border: 1px solid var(--border);
        }

        .rank-levels {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          color: var(--text-muted);
        }

        .rank-name {
          font-family: var(--font-display);
          font-size: 0.6rem;
          font-weight: 700;
          letter-spacing: 1px;
        }

        .e-rank { color: #888; }
        .d-rank { color: var(--secondary); }
        .c-rank { color: var(--accent-green); }
        .b-rank { color: var(--accent-gold); }
        .a-rank { color: var(--accent-orange); }
        .s-rank { color: var(--accent-red); }
        .ss-rank { color: #E040FB; }
        .sss-rank { color: #FF3366; }
        .monarch { color: var(--accent-gold); text-shadow: 0 0 10px var(--accent-gold-glow); }

        .rank-row.infinite {
          border-color: rgba(255, 215, 0, 0.2);
          background: rgba(255, 215, 0, 0.04);
          grid-column: span 2;
          justify-content: center;
          gap: 2rem;
        }

        /* LOOP */
        .loop-steps {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
          margin-top: 0.5rem;
        }

        .loop-step {
          font-family: var(--font-display);
          font-size: 0.6rem;
          font-weight: 600;
          letter-spacing: 1px;
          padding: 0.35rem 0.65rem;
          background: var(--bg-base);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--text-secondary);
        }

        @media (max-width: 768px) {
          .rules-grid {
            grid-template-columns: 1fr;
          }
          .rank-table {
            grid-template-columns: 1fr;
          }
          .rule-card {
            grid-column: span 1 !important;
          }
          .rank-row.infinite {
            grid-column: span 1 !important;
          }
          .guide-hero {
            padding: 1.75rem 1rem !important;
          }
        }
      `}</style>
    </div>
  );
};
