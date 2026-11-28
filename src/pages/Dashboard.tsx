import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { HabitCard } from '../components/HabitCard';
import { DailyLogModal } from '../components/DailyLogModal';
import { format } from 'date-fns';
import { Trophy, Zap, Target, TrendingUp, Calendar, Flame, Plus, FileText, Skull, ChevronRight, Lock, Sword, Shield, Axe, Bug, Coins, Crown, GripVertical } from 'lucide-react';
import { SHADOWS } from '../constants/shadows';
import { Reorder, useDragControls } from 'framer-motion';
import type { Habit } from '../types';

interface DraggableDashboardHabitRowProps {
  habit: Habit;
  index: number;
  completedHabitIds: string[];
}

const DraggableDashboardHabitRow: React.FC<DraggableDashboardHabitRowProps> = ({ habit, index, completedHabitIds }) => {
  const controls = useDragControls();

  return (
    <Reorder.Item 
      as="div"
      key={habit.id}
      id={habit.id}
      value={habit} 
      className="habit-row" 
      dragListener={false} 
      dragControls={controls}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.5) }}
      whileDrag={{ 
        scale: 1.02, 
        boxShadow: "0px 20px 40px rgba(0, 0, 0, 0.5)",
        zIndex: 50,
        borderRadius: "var(--radius-md)"
      }}
    >
      <div 
        className="reorder-controls"
        onPointerDown={(e) => controls.start(e)}
        title="Hold and drag to reorder"
      >
        <GripVertical size={14} className="drag-icon" />
        <span className="order-num">{index + 1}</span>
      </div>
      
      <div className="habit-card-wrapper">
        <HabitCard 
          habit={habit} 
          isCompleted={completedHabitIds.includes(habit.id)} 
        />
      </div>
    </Reorder.Item>
  );
};

export const Dashboard: React.FC = () => {
  const { habits, logs, profile, reorderHabits } = useGame();
  const [showDailyLog, setShowDailyLog] = useState(false);
  const [todayStr, setTodayStr] = useState(format(new Date(), 'yyyy-MM-dd'));

  React.useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        setTodayStr(format(new Date(), 'yyyy-MM-dd'));
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleVisibilityChange);
    };
  }, []);
  const todayLog = logs.find(l => l.date === todayStr);
  const completedHabitIds = todayLog?.completedHabitIds || [];
  
  const totalHabits = habits.length;
  const completedToday = completedHabitIds.length;
  const completionRate = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;
  const remainingQuests = totalHabits - completedToday;



  // Motivational messages based on completion
  const getMessage = () => {
    if (totalHabits === 0) return { text: "No quests assigned. Go to the Quest Board to begin.", sub: "The system awaits your first move." };
    if (completionRate === 100) return { text: "All quests completed. You have exceeded expectations.", sub: "Rest. Tomorrow the grind continues." };
    if (completionRate >= 75) return { text: "Almost there. Do not falter now.", sub: `${remainingQuests} quest${remainingQuests !== 1 ? 's' : ''} remaining.` };
    if (completionRate >= 50) return { text: "Halfway. The weak stop here. You won't.", sub: "Push through the resistance." };
    if (completionRate > 0) return { text: "You've started. Now finish what you began.", sub: "Discipline is choosing between what you want now and what you want most." };
    return { text: "The day has begun. Your quests are waiting.", sub: "Every completed quest brings you closer to the next level." };
  };

  const message = getMessage();

  const statCards = [
    { 
      label: 'COMPLETION', 
      value: `${completionRate}%`, 
      icon: <Target size={22} />, 
      color: completionRate === 100 ? 'var(--accent-green)' : 'var(--secondary)',
      glow: completionRate === 100 ? 'var(--accent-green-glow)' : 'var(--secondary-glow)'
    },
    { 
      label: 'XP TODAY', 
      value: `+${(() => {
        const habitSum = completedHabitIds.reduce((acc, id) => {
          const h = habits.find(h => h.id === id);
          return acc + (h?.xpReward || 0);
        }, 0);
        if (habitSum === 0 && typeof todayLog?.xpEarned === 'number' && todayLog.xpEarned > 0) {
          return todayLog.xpEarned;
        }
        return habitSum;
      })()}`, 
      icon: <Zap size={22} />, 
      color: 'var(--accent-gold)',
      glow: 'var(--accent-gold-glow)'
    },
    { 
      label: 'QUESTS DONE', 
      value: `${completedToday}/${totalHabits}`, 
      icon: <Trophy size={22} />, 
      color: 'var(--primary)',
      glow: 'var(--primary-glow)'
    },
    { 
      label: 'LEVEL', 
      value: `${profile.level}`, 
      icon: <TrendingUp size={22} />, 
      color: 'var(--secondary)',
      glow: 'var(--secondary-glow)'
    }
  ];

  return (
    <div className="dashboard">
      {/* Page Header */}
      <header className="page-header mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">COMMAND CENTER</h1>
          <p className="page-subtitle">Welcome back, {profile.name || 'Hunter'}. {format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
        </div>
        <div className="header-actions flex gap-3">
          <button className="btn-secondary" onClick={() => setShowDailyLog(true)}>
            <FileText size={16} />
            LOG TODAY
          </button>
          <a href="/habits" className="btn-primary">
            <Plus size={16} />
            NEW QUEST
          </a>
        </div>
      </header>

      {/* Stats Row */}
      <div className="stats-row mb-8">
        {statCards.map((stat, i) => (
          <div 
            key={stat.label} 
            className="stat-card panel"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <div className="stat-icon" style={{ color: stat.color, boxShadow: `0 0 20px ${stat.glow}` }}>
              {stat.icon}
            </div>
            <div className="stat-text">
              <span className="stat-label">{stat.label}</span>
              <span className="stat-value" style={{ color: stat.color }}>{stat.value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        <div className="quests-section">


          <div className="section-header mb-4">
            <div className="flex items-center gap-3">
              <Target size={18} color="var(--primary)" />
              <h2 className="section-title">DAILY QUESTS</h2>
            </div>
            <span className="badge badge-primary">
              {completedToday}/{totalHabits}
            </span>
          </div>

          {habits.length === 0 ? (
            <div className="panel empty-state">
              <Target size={40} color="var(--text-dim)" />
              <p className="empty-title">No Quests Assigned</p>
              <p className="empty-sub">Visit the Quest Board to create your first quest.</p>
              <a href="/habits" className="btn-primary mt-4">
                <Plus size={14} />
                CREATE QUEST
              </a>
            </div>
          ) : (
            <Reorder.Group as="div" axis="y" values={habits} onReorder={reorderHabits} className="quests-list">
              {habits.map((habit, i) => (
                <DraggableDashboardHabitRow 
                  key={habit.id}
                  habit={habit}
                  index={i}
                  completedHabitIds={completedHabitIds}
                />
              ))}
            </Reorder.Group>
          )}

          {/* Shadow Army Showcase */}
          <div className="section-header mt-8 mb-4">
            <div className="flex items-center gap-3">
              <Skull size={18} color="var(--accent-purple)" />
              <h2 className="section-title text-purple-500 font-bold tracking-[2px]">SHADOW ARMY SHOWCASE</h2>
            </div>
          </div>
          <div className="shadow-army-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '1rem', width: '100%' }}>
            {SHADOWS.map(shadow => {
              const isUnlocked = profile.level >= shadow.unlockLevel || (profile.unlockedShadows?.includes(shadow.id) ?? false);
              
              let Icon = Skull;
              if (shadow.icon === 'Sword') Icon = Sword;
              if (shadow.icon === 'Shield') Icon = Shield;
              if (shadow.icon === 'Axe') Icon = Axe;
              if (shadow.icon === 'Flame') Icon = Flame;
              if (shadow.icon === 'Bug') Icon = Bug;
              if (shadow.icon === 'Coins') Icon = Coins;
              if (shadow.icon === 'Crown') Icon = Crown;
              if (shadow.icon === 'Zap') Icon = Zap;

              return (
                <div 
                  key={shadow.id} 
                  className={`panel shadow-card ${isUnlocked ? 'unlocked' : 'locked'}`}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem',
                    padding: '1.5rem 1rem', textAlign: 'center',
                    background: isUnlocked ? 'var(--bg-secondary)' : 'var(--bg-base)',
                    border: isUnlocked ? '1px solid var(--accent-purple)' : '1px dashed var(--border)',
                    boxShadow: isUnlocked ? '0 0 15px rgba(157, 78, 221, 0.2)' : 'none',
                    opacity: isUnlocked ? 1 : 0.5
                  }}
                >
                  <div style={{ color: isUnlocked ? 'var(--accent-purple)' : 'var(--text-muted)' }}>
                    {isUnlocked ? <Icon size={32} /> : <Lock size={32} />}
                  </div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 700, margin: '0.5rem 0 0.25rem', color: isUnlocked ? '#fff' : 'var(--text-muted)' }}>
                    {isUnlocked ? shadow.name : '???'}
                  </h4>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>
                    {isUnlocked ? shadow.description : `Unlocks at Lv. ${shadow.unlockLevel}`}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right Column */}
        <div className="side-section">
          {/* System Message */}
          <div className="panel system-message">
            <div className="sys-label">
              <Flame size={12} color="var(--accent-red)" />
              <span>SYSTEM MESSAGE</span>
            </div>
            <p className="sys-text">{message.text}</p>
            <p className="sys-sub">{message.sub}</p>
          </div>

          {/* Shadow Army Side Widget (Hidden since we have main showcase now) */}

          {/* Progress Ring */}
          <div className="panel progress-panel">
            <h3 className="section-label mb-4">TODAY'S PROGRESS</h3>
            <div className="ring-container">
              <svg viewBox="0 0 120 120" className="progress-ring">
                <circle cx="60" cy="60" r="52" fill="none" stroke="var(--border)" strokeWidth="6" />
                <circle 
                  cx="60" cy="60" r="52" fill="none" 
                  stroke="url(#ringGradient)" 
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 52}`}
                  strokeDashoffset={`${2 * Math.PI * 52 * (1 - completionRate / 100)}`}
                  transform="rotate(-90 60 60)"
                  style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)' }}
                />
                <defs>
                  <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="var(--primary)" />
                    <stop offset="100%" stopColor="var(--secondary)" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="ring-center">
                <span className="ring-value">{completionRate}</span>
                <span className="ring-unit">%</span>
              </div>
            </div>
          </div>

          {/* Quick Log */}
          <button className="panel quick-log-btn w-full" onClick={() => setShowDailyLog(true)}>
            <Calendar size={18} color="var(--primary)" />
            <span>Log Daily Metrics</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Daily Log Modal */}
      <DailyLogModal isOpen={showDailyLog} onClose={() => setShowDailyLog(false)} />

      <style>{`
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          animation: fadeIn 0.4s ease;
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

        .header-actions {
          display: flex;
          gap: 0.75rem;
        }

        /* STATS ROW */
        .stats-row {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          animation: fadeInUp 0.5s ease both;
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-base);
          border: 1px solid var(--border);
          flex-shrink: 0;
        }

        .stat-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .stat-label {
          font-family: var(--font-display);
          font-size: 0.55rem;
          font-weight: 600;
          letter-spacing: 2px;
          color: var(--text-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .stat-value {
          font-family: var(--font-display);
          font-size: 1.6rem;
          font-weight: 800;
          line-height: 1.1;
          white-space: nowrap;
        }

        .dashboard {
          width: 100%;
          max-width: 100%;
          margin: 0 auto;
        }

        /* DASHBOARD GRID */
        .dashboard-grid {
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 1.5rem;
          align-items: start;
          width: 100%;
        }

        .quests-section {
          width: 100%;
          min-width: 0;
        }

        .side-section {
          width: 100%;
          min-width: 0;
        }

        .shadow-army-grid {
          width: 100%;
        }

        @media (max-width: 1024px), (orientation: portrait), (max-aspect-ratio: 1/1) {
          .stats-row {
            grid-template-columns: repeat(2, 1fr);
            gap: 0.75rem;
          }
          .dashboard-grid {
            display: flex;
            flex-direction: column;
            gap: 1.5rem;
            align-items: stretch;
            width: 100%;
          }
          .quests-section {
            width: 100%;
          }
          .side-section {
            width: 100%;
          }
        }

        @media (max-width: 640px) {
          .page-title {
            font-size: 1.5rem;
          }
          .page-subtitle {
            font-size: 0.75rem;
          }
          .header-actions {
            width: 100%;
            gap: 0.5rem;
          }
          .header-actions .btn-secondary,
          .header-actions .btn-primary {
            flex: 1;
            padding: 0.75rem 0.5rem;
            font-size: 0.72rem;
            justify-content: center;
          }
          .stat-card {
            padding: 0.85rem 0.75rem;
            gap: 0.65rem;
          }
          .stat-icon {
            width: 38px;
            height: 38px;
          }
          .stat-value {
            font-size: 1.25rem;
          }
          .shadow-army-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 0.65rem !important;
          }
          .shadow-card {
            padding: 1rem 0.75rem !important;
          }
          .empty-state {
            padding: 2rem 1rem;
          }
        }

        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .section-title {
          font-size: 0.9rem;
          color: var(--text-primary);
        }

        .section-label {
          font-family: var(--font-display);
          font-size: 0.6rem;
          font-weight: 600;
          letter-spacing: 2.5px;
          color: var(--text-muted);
        }

        .quests-list {
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
          width: 100%;
        }

        .habit-row {
          display: flex;
          align-items: stretch;
          gap: 0.4rem;
          width: 100%;
          min-width: 0;
        }

        .reorder-controls {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.15rem;
          min-width: 26px;
          padding: 0 4px;
          cursor: grab;
          touch-action: none;
          user-select: none;
          color: var(--text-dim);
          border-radius: 6px;
          transition: all 0.2s ease;
        }

        .reorder-controls:hover, .reorder-controls:active {
          color: var(--primary);
          background: var(--primary-subtle);
        }

        .drag-icon {
          opacity: 0.6;
        }

        .order-num {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          font-weight: 700;
          color: inherit;
          line-height: 1;
        }

        .habit-card-wrapper {
          flex: 1;
          min-width: 0;
        }

        /* EMPTY STATE */
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 3rem 2rem;
          gap: 0.5rem;
          width: 100%;
        }

        .empty-title {
          font-family: var(--font-display);
          font-size: 0.85rem;
          color: var(--text-secondary);
          letter-spacing: 2px;
          margin-top: 0.5rem;
        }

        .empty-sub {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        /* SYSTEM MESSAGE */
        .system-message {
          border-color: rgba(255, 51, 102, 0.2);
          background: linear-gradient(180deg, var(--bg-panel) 0%, rgba(255, 51, 102, 0.03) 100%);
        }

        .sys-label {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          font-family: var(--font-display);
          font-size: 0.55rem;
          letter-spacing: 2.5px;
          color: var(--accent-red);
          margin-bottom: 0.75rem;
        }

        .sys-text {
          font-family: var(--font-mono);
          font-size: 0.85rem;
          color: var(--text-primary);
          line-height: 1.6;
          margin-bottom: 0.5rem;
        }

        .sys-sub {
          font-size: 0.8rem;
          color: var(--text-muted);
          line-height: 1.5;
        }

        /* PROGRESS RING */
        .progress-panel {
          text-align: center;
        }

        .ring-container {
          position: relative;
          width: 140px;
          height: 140px;
          margin: 0 auto;
        }

        .progress-ring {
          width: 100%;
          height: 100%;
        }

        .ring-center {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          display: flex;
          align-items: baseline;
          gap: 2px;
        }

        .ring-value {
          font-family: var(--font-display);
          font-size: 2.2rem;
          font-weight: 900;
          color: var(--text-primary);
        }

        .ring-unit {
          font-family: var(--font-display);
          font-size: 0.9rem;
          color: var(--text-muted);
        }

        /* QUICK LOG */
        .quick-log-btn {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          cursor: pointer;
          text-align: left;
          font-weight: 600;
          color: var(--text-secondary);
          transition: all 0.2s ease;
          min-height: 48px;
        }

        .quick-log-btn:hover {
          border-color: var(--primary-dim);
          color: var(--text-primary);
          background: var(--primary-subtle);
        }

        .quick-log-btn svg:last-child {
          margin-left: auto;
          opacity: 0.4;
        }

        /* SIDE SECTION */
        .side-section {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .shadow-army {
          background: linear-gradient(180deg, var(--bg-panel) 0%, rgba(123, 47, 255, 0.03) 100%);
          border-color: rgba(123, 47, 255, 0.2);
        }

        .shadow-badge {
          background: var(--bg-elevated);
          border: 1px solid var(--border);
          padding: 0.4rem 0.8rem;
          border-radius: var(--radius-sm);
          font-family: var(--font-display);
          font-size: 0.75rem;
          letter-spacing: 1px;
          color: var(--text-primary);
          box-shadow: 0 0 10px rgba(123, 47, 255, 0.1);
          transition: all 0.2s ease;
        }

        .shadow-badge:hover {
          border-color: var(--accent-purple);
          box-shadow: 0 0 15px rgba(123, 47, 255, 0.3);
          transform: translateY(-2px);
        }
      `}</style>
    </div>
  );
};
