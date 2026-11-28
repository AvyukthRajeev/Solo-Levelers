import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Plus, X, AlertTriangle, GripVertical } from 'lucide-react';
import { Reorder, useDragControls } from 'framer-motion';
import { HabitCard } from '../components/HabitCard';
import type { Habit } from '../types';
import { IMPORTANCE_XP } from '../services/db';
import { format } from 'date-fns';

const PRESET_COLORS = ['#7B2FFF', '#00E5FF', '#FF3366', '#00FF88', '#FFD700', '#FF6B35', '#E040FB', '#00BCD4'];
const PRESET_CATEGORIES = ['Fitness', 'Study', 'Business', 'Health', 'Creative', 'Social', 'Mindset', 'Custom'];

const IMPORTANCE_OPTIONS = [
  { value: 'normal', label: 'NORMAL', xp: 10, color: 'var(--secondary)', desc: 'Standard daily habits' },
  { value: 'hard', label: 'HARD', xp: 15, color: 'var(--accent-gold)', desc: 'Challenging tasks that push you' },
  { value: 'extreme', label: 'EXTREME', xp: 20, color: 'var(--accent-red)', desc: 'High-difficulty, high-reward quests' },
];

interface DraggableHabitRowProps {
  habit: Habit;
  index: number;
  completedHabitIds: string[];
  openEdit: (habit: Habit) => void;
  handleDelete: (id: string) => void;
}

const DraggableHabitRow: React.FC<DraggableHabitRowProps> = ({ habit, index, completedHabitIds, openEdit, handleDelete }) => {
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
          showActions 
          onEdit={openEdit} 
          onDelete={handleDelete} 
        />
      </div>
    </Reorder.Item>
  );
};

export const Habits: React.FC = () => {
  const { habits, logs, addHabit, updateHabit, deleteHabit, reorderHabits } = useGame();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [form, setForm] = useState({
    name: '',
    category: 'General',
    color: '#7B2FFF',
    icon: 'Activity',
    frequency: 'daily' as 'daily' | 'weekly' | string[],
    importance: 'normal' as 'normal' | 'hard' | 'extreme',
    xpReward: 10,
    isHabit: false
  });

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

  const resetForm = () => {
    setForm({ name: '', category: 'General', color: '#7B2FFF', icon: 'Activity', frequency: 'daily', importance: 'normal', xpReward: 10, isHabit: false });
    setEditingHabit(null);
  };

  const openCreate = () => { resetForm(); setIsModalOpen(true); };

  const openEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setForm({
      name: habit.name,
      category: habit.category,
      color: habit.color,
      icon: habit.icon,
      frequency: habit.frequency,
      importance: habit.importance || 'normal',
      xpReward: habit.xpReward,
      isHabit: habit.isHabit ?? false
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    if (!editingHabit && habits.length >= 15) {
      alert("MAXIMUM QUEST LIMIT REACHED (15). Delete existing quests to add new ones.");
      return;
    }

    const xpReward = IMPORTANCE_XP[form.importance] || 10;
    const payload = {
      ...form,
      xpReward,
      targetDate: form.isHabit ? '' : format(new Date(), 'yyyy-MM-dd')
    };
    
    if (editingHabit) {
      await updateHabit(editingHabit.id, payload);
    } else {
      await addHabit(payload as any);
    }
    
    setIsModalOpen(false);
    resetForm();
  };

  const handleDelete = async (id: string) => {
    const target = habits.find(h => h.id === id);
    const label = target ? `"${target.name}"` : 'this quest';
    if (window.confirm(`Delete ${label}? This cannot be undone.`)) {
      await deleteHabit(id);
    }
  };



  return (
    <div className="habits-page">
      <header className="page-header mb-8">
        <div>
          <h1 className="page-title">QUEST BOARD</h1>
          <p className="page-subtitle">Create, manage, and reorder your quests.</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          <Plus size={16} />
          CREATE QUEST
        </button>
      </header>

      <div className="flex items-center gap-3 mb-6">
        <span className="badge badge-primary">{habits.length} Active</span>
        <span className="badge badge-green">{completedHabitIds.length} Done Today</span>
      </div>

      {habits.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '0.85rem', color: 'var(--text-secondary)', letterSpacing: '2px' }}>NO QUESTS INITIALIZED</p>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Click "Create Quest" to define your first habit.</p>
        </div>
      ) : (
        <Reorder.Group as="div" axis="y" values={habits} onReorder={reorderHabits} className="habits-list">
          {habits.map((habit, i) => (
            <DraggableHabitRow 
              key={habit.id}
              habit={habit}
              index={i}
              completedHabitIds={completedHabitIds}
              openEdit={openEdit}
              handleDelete={handleDelete}
            />
          ))}
        </Reorder.Group>
      )}

      {isModalOpen && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setIsModalOpen(false)}>
          <div className="modal-content panel">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-gradient" style={{ fontSize: '1.3rem' }}>{editingHabit ? 'EDIT QUEST' : 'NEW QUEST'}</h2>
              <button className="btn-icon" onClick={() => setIsModalOpen(false)}><X size={18} /></button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div>
                <label className="input-label">Quest Name</label>
                <input type="text" className="input-field" placeholder="e.g. 100 Pushups, Read 30 mins..." value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} autoFocus required />
              </div>

              <div>
                <label className="input-label">Category</label>
                <div className="category-chips">
                  {PRESET_CATEGORIES.map(cat => (
                    <button key={cat} type="button" className={`category-chip ${form.category === cat ? 'active' : ''}`} onClick={() => setForm({...form, category: cat})}>{cat}</button>
                  ))}
                </div>
                <input type="text" className="input-field mt-2" placeholder="Or type a custom category..." value={!PRESET_CATEGORIES.includes(form.category) ? form.category : ''} onFocus={() => { if (form.category === 'General') setForm({...form, category: ''}); }} onChange={(e) => setForm({...form, category: e.target.value})} style={{ fontSize: '0.85rem' }} />
              </div>
              
              {/* HABIT TOGGLE */}
              <div className="system-quest-toggle flex flex-col gap-3" style={{ padding: '1rem', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', width: '100%' }}>
                  <div style={{ flex: 1, paddingRight: '1rem' }}>
                    <label style={{ display: 'block', color: 'var(--text-primary)', fontFamily: 'var(--font-display)', fontSize: '0.8rem', letterSpacing: '1px', marginBottom: '0.2rem' }}>RECURRING HABIT</label>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>If checked, this task resets daily. Otherwise, it will be deleted at the end of the day.</p>
                  </div>
                  <label style={{ position: 'relative', display: 'inline-block', width: '40px', height: '22px', flexShrink: 0, marginTop: '2px' }}>
                    <input type="checkbox" style={{ opacity: 0, width: 0, height: 0 }} checked={form.isHabit} onChange={(e) => setForm({...form, isHabit: e.target.checked})} />
                    <span style={{ position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: form.isHabit ? 'var(--primary)' : 'var(--bg-base)', transition: '.4s', borderRadius: '34px', border: form.isHabit ? 'none' : '1px solid var(--border)' }}>
                      <span style={{ position: 'absolute', content: '""', height: '14px', width: '14px', left: form.isHabit ? '22px' : '3px', bottom: form.isHabit ? '4px' : '3px', backgroundColor: 'white', transition: '.4s', borderRadius: '50%' }}></span>
                    </span>
                  </label>
                </div>

                {form.isHabit && (
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', padding: '0.75rem', background: 'rgba(255, 51, 102, 0.05)', border: '1px solid rgba(255, 51, 102, 0.2)', borderRadius: 'var(--radius-sm)' }}>
                    <AlertTriangle size={14} color="var(--accent-red)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                      <span style={{ color: 'var(--accent-red)', fontWeight: 'bold' }}>PENALTY WARNING:</span> If a recurring habit is left unchecked by midnight, the System will deduct <strong>5, 10, or 15 XP</strong> (depending on difficulty) as a penalty (XP cannot drop below 0).
                    </p>
                  </div>
                )}
              </div>

              {/* IMPORTANCE SELECTOR */}
              <div>
                <label className="input-label">Importance</label>
                <div className="importance-selector">
                  {IMPORTANCE_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`importance-option ${form.importance === opt.value ? 'active' : ''}`}
                      onClick={() => setForm({...form, importance: opt.value as any, xpReward: opt.xp})}
                      style={{ '--imp-color': opt.color } as React.CSSProperties}
                    >
                      <span className="imp-label">{opt.label}</span>
                      <span className="imp-xp">+{opt.xp} XP</span>
                      <span className="imp-desc">{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="input-label">Color Theme</label>
                <div className="color-grid">
                  {PRESET_COLORS.map(color => (
                    <button key={color} type="button" className={`color-dot ${form.color === color ? 'selected' : ''}`} style={{ backgroundColor: color }} onClick={() => setForm({...form, color})} />
                  ))}
                </div>
              </div>

              <div className="divider" />
              <button type="submit" className="btn-primary w-full">{editingHabit ? 'SAVE CHANGES' : 'INITIALIZE QUEST'}</button>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .page-header { display: flex; justify-content: space-between; align-items: flex-start; animation: fadeIn 0.3s ease; }
        .page-title { font-size: 2rem; color: var(--text-primary); text-shadow: 0 0 30px var(--primary-glow); margin-bottom: 0.25rem; }
        .page-subtitle { font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted); letter-spacing: 1px; }

        @media (max-width: 640px) {
          .page-header {
            flex-direction: column;
            gap: 1rem;
            align-items: stretch;
          }
          .page-header .btn-primary {
            width: 100%;
            padding: 0.85rem 1rem;
            font-size: 0.8rem;
            min-height: 46px;
          }
          .page-title {
            font-size: 1.5rem;
          }
        }

        .habits-list {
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

        /* REORDER CONTROLS */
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

        .category-chips { display: flex; flex-wrap: wrap; gap: 0.4rem; }
        .category-chip {
          padding: 0.4rem 0.75rem; border-radius: 100px; font-family: var(--font-body);
          font-size: 0.8rem; font-weight: 600; color: var(--text-muted);
          background: var(--bg-base); border: 1px solid var(--border); transition: all 0.2s ease;
          -webkit-tap-highlight-color: transparent;
        }
        .category-chip:hover { color: var(--text-secondary); border-color: var(--border-hover); }
        .category-chip.active { color: var(--primary); border-color: var(--primary); background: var(--primary-subtle); }

        .importance-selector { display: flex; gap: 0.65rem; }
        .importance-option {
          flex: 1; display: flex; flex-direction: column; align-items: center; gap: 0.3rem;
          padding: 0.85rem 0.5rem; border-radius: var(--radius-md); background: var(--bg-base);
          border: 2px solid var(--border); transition: all 0.25s ease; text-align: center;
          -webkit-tap-highlight-color: transparent;
        }
        .importance-option:hover {
          border-color: var(--imp-color);
          background: color-mix(in srgb, var(--imp-color) 5%, var(--bg-base));
        }
        .importance-option.active {
          border-color: var(--imp-color);
          background: color-mix(in srgb, var(--imp-color) 8%, var(--bg-base));
          box-shadow: 0 0 20px color-mix(in srgb, var(--imp-color) 30%, transparent);
        }
        .imp-label {
          font-family: var(--font-display); font-size: 0.65rem; font-weight: 800;
          letter-spacing: 1.5px; color: var(--text-muted); transition: color 0.2s ease;
        }
        .importance-option.active .imp-label { color: var(--imp-color); }
        .imp-xp { font-family: var(--font-display); font-size: 1.05rem; font-weight: 900; color: var(--imp-color); }
        .imp-desc { font-size: 0.65rem; color: var(--text-dim); line-height: 1.2; }

        @media (max-width: 640px) {
          .modal-content {
            padding: 1.25rem 1rem;
            max-height: 92dvh;
            width: 96%;
          }
          .importance-selector {
            gap: 0.4rem;
          }
          .importance-option {
            padding: 0.65rem 0.35rem;
          }
          .imp-desc {
            display: none;
          }
          .imp-label {
            font-size: 0.6rem;
          }
          .imp-xp {
            font-size: 0.95rem;
          }
        }

        .color-grid { display: flex; flex-wrap: wrap; gap: 0.6rem; }
        .color-dot {
          width: 32px; height: 32px; border-radius: 50%;
          border: 3px solid transparent; transition: all 0.2s ease; cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .color-dot:hover { transform: scale(1.15); }
        .color-dot.selected { border-color: white; box-shadow: 0 0 15px currentColor; transform: scale(1.15); }
      `}</style>
    </div>
  );
};
