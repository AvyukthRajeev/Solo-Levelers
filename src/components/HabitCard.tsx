import React from 'react';
import type { Habit } from '../types';
import { Check, Flame, Zap, Pencil, Trash2 } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { format } from 'date-fns';

interface HabitCardProps {
  habit: Habit;
  isCompleted?: boolean;
  onEdit?: (habit: Habit) => void;
  onDelete?: (id: string) => void;
  showActions?: boolean;
}

export const HabitCard: React.FC<HabitCardProps> = ({ 
  habit, 
  isCompleted = false, 
  onEdit,
  onDelete,
  showActions = false 
}) => {
  const { toggleHabitCompletion } = useGame();
  
  const handleToggle = () => {
    toggleHabitCompletion(habit.id, format(new Date(), 'yyyy-MM-dd'));
  };

  const accentColor = habit.color || 'var(--primary)';

  return (
    <div 
      className={`habit-card ${isCompleted ? 'completed' : ''}`}
      style={{ '--habit-color': accentColor } as React.CSSProperties}
    >
      {/* Completion indicator strip */}
      <div className="habit-strip" />

      <div className="habit-body">
        <div className="habit-top">
          <div className="habit-meta">
            <h4 className="habit-name">{habit.name}</h4>
            <div className="habit-badges">
              <span className="habit-category">{habit.category}</span>
              <span className={`importance-badge ${habit.importance || 'normal'}`}>
                {(habit.importance || 'normal').toUpperCase()}
              </span>
            </div>
          </div>

          <button 
            className={`check-btn ${isCompleted ? 'checked' : ''}`} 
            onClick={handleToggle}
            aria-label={isCompleted ? 'Mark incomplete' : 'Mark complete'}
          >
            {isCompleted && <Check size={16} strokeWidth={3} />}
          </button>
        </div>

        <div className="habit-bottom">
          <div className="habit-stats">
            <div className="stat-chip">
              <Flame size={12} />
              <span>{habit.streak || 0}</span>
            </div>
            <div className="stat-chip xp-chip">
              <Zap size={12} />
              <span>+{habit.xpReward} XP</span>
            </div>
          </div>

          {showActions && (
            <div className="habit-actions">
              {onEdit && (
                <button className="action-btn" onClick={() => onEdit(habit)}>
                  <Pencil size={14} />
                </button>
              )}
              {onDelete && (
                <button className="action-btn delete" onClick={() => onDelete(habit.id)}>
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* XP float animation on completion */}
      {isCompleted && (
        <div className="xp-float" key={habit.id + '-xp'}>+{habit.xpReward} XP</div>
      )}

      <style>{`
        .habit-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          overflow: hidden;
          display: flex;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          animation: fadeInUp 0.4s ease;
          width: 100%;
          min-width: 0;
        }

        @media (hover: hover) {
          .habit-card:hover {
            border-color: var(--border-hover);
            background: var(--bg-card-hover);
            transform: translateY(-2px);
            box-shadow: var(--shadow-md);
          }
        }

        .habit-card.completed {
          border-color: color-mix(in srgb, var(--habit-color) 40%, transparent);
          background: color-mix(in srgb, var(--habit-color) 4%, var(--bg-card));
        }

        .habit-strip {
          width: 4px;
          min-height: 100%;
          background: var(--border);
          transition: background 0.3s ease;
          flex-shrink: 0;
        }

        .habit-card.completed .habit-strip {
          background: var(--habit-color);
          box-shadow: 0 0 10px color-mix(in srgb, var(--habit-color) 50%, transparent);
        }

        .habit-body {
          flex: 1;
          min-width: 0;
          padding: 1.1rem 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        @media (max-width: 640px) {
          .habit-body {
            padding: 0.85rem 0.95rem;
            gap: 0.65rem;
          }
        }

        .habit-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 0.75rem;
        }

        .habit-meta {
          flex: 1;
          min-width: 0;
        }

        .habit-name {
          font-family: var(--font-body);
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--text-primary);
          text-transform: none;
          letter-spacing: 0.3px;
          margin-bottom: 0.35rem;
          line-height: 1.3;
          word-break: break-word;
        }

        @media (max-width: 640px) {
          .habit-name {
            font-size: 1rem;
          }
        }

        .habit-card.completed .habit-name {
          color: var(--habit-color);
        }

        .habit-badges {
          display: flex;
          gap: 0.35rem;
          align-items: center;
          flex-wrap: wrap;
        }

        .habit-category {
          font-family: var(--font-display);
          font-size: 0.55rem;
          font-weight: 600;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          color: var(--text-muted);
          background: var(--bg-base);
          padding: 0.2rem 0.55rem;
          border-radius: 100px;
          border: 1px solid var(--border);
          white-space: nowrap;
        }

        .importance-badge {
          font-family: var(--font-display);
          font-size: 0.5rem;
          font-weight: 700;
          letter-spacing: 1.5px;
          padding: 0.2rem 0.5rem;
          border-radius: 100px;
          white-space: nowrap;
        }

        .importance-badge.normal {
          color: var(--secondary);
          background: var(--secondary-subtle);
          border: 1px solid rgba(0, 229, 255, 0.2);
        }

        .importance-badge.hard {
          color: var(--accent-gold);
          background: rgba(255, 215, 0, 0.08);
          border: 1px solid rgba(255, 215, 0, 0.2);
        }

        .importance-badge.extreme {
          color: var(--accent-red);
          background: var(--accent-red-subtle);
          border: 1px solid rgba(255, 51, 102, 0.2);
        }

        /* CHECK BUTTON - 44px mobile touch zone */
        .check-btn {
          width: 40px;
          height: 40px;
          min-width: 40px;
          min-height: 40px;
          border-radius: 10px;
          border: 2px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          background: var(--bg-base);
          color: transparent;
          flex-shrink: 0;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }

        @media (hover: hover) {
          .check-btn:hover {
            border-color: var(--habit-color);
            background: color-mix(in srgb, var(--habit-color) 10%, transparent);
            box-shadow: 0 0 14px color-mix(in srgb, var(--habit-color) 35%, transparent);
          }
        }

        .check-btn:active {
          border-color: var(--habit-color);
          background: color-mix(in srgb, var(--habit-color) 25%, transparent);
          transform: scale(0.92);
        }

        .check-btn.checked {
          background: var(--habit-color);
          border-color: var(--habit-color);
          color: white;
          box-shadow: 0 0 18px color-mix(in srgb, var(--habit-color) 50%, transparent);
          animation: checkPop 0.3s ease;
        }

        /* BOTTOM STATS */
        .habit-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .habit-stats {
          display: flex;
          gap: 0.5rem;
          align-items: center;
        }

        .stat-chip {
          display: flex;
          align-items: center;
          gap: 0.3rem;
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: var(--text-muted);
          padding: 0.25rem 0.55rem;
          border-radius: 4px;
          background: rgba(0,0,0,0.3);
          border: 1px solid rgba(255,255,255,0.03);
          white-space: nowrap;
        }

        .stat-chip svg {
          color: var(--accent-red);
        }

        .xp-chip svg {
          color: var(--accent-gold);
        }

        .xp-chip {
          color: var(--accent-gold);
          font-weight: 600;
        }

        /* ACTION BUTTONS */
        .habit-actions {
          display: flex;
          gap: 0.4rem;
          align-items: center;
          transition: opacity 0.2s ease;
          opacity: 1;
        }

        @media (hover: hover) {
          .habit-actions {
            opacity: 0;
          }
          .habit-card:hover .habit-actions {
            opacity: 1;
          }
        }

        .action-btn {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-muted);
          transition: all 0.2s ease;
          border: 1px solid var(--border);
          background: var(--bg-base);
          -webkit-tap-highlight-color: transparent;
        }

        @media (hover: hover) {
          .action-btn:hover {
            color: var(--text-primary);
            background: var(--bg-elevated);
            border-color: var(--border-hover);
          }

          .action-btn.delete:hover {
            color: var(--accent-red);
            background: var(--accent-red-subtle);
            border-color: rgba(255, 51, 102, 0.3);
          }
        }

        .action-btn:active {
          transform: scale(0.9);
          border-color: var(--primary);
          color: var(--primary);
        }

        .action-btn.delete:active {
          border-color: var(--accent-red);
          color: var(--accent-red);
        }

        /* XP FLOAT */
        .xp-float {
          position: absolute;
          top: 0.75rem;
          right: 3.75rem;
          font-family: var(--font-display);
          font-size: 0.75rem;
          font-weight: 800;
          color: var(--accent-gold);
          pointer-events: none;
          animation: xpFloat 1.5s ease forwards;
          text-shadow: 0 0 12px var(--accent-gold-glow);
        }
      `}</style>
    </div>
  );
};
