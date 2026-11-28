import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { 
  PieChart, Pie, Cell, 
  BarChart, Bar, XAxis, YAxis, Tooltip, 
  ResponsiveContainer, 
  AreaChart, Area
} from 'recharts';
import { format, subDays } from 'date-fns';
import { TrendingUp, Target, Calendar, Zap, FileText, Trash2, Edit2 } from 'lucide-react';
import { DailyLogModal } from '../components/DailyLogModal';

const CustomTooltip = ({ active, payload, label, unit = 'completed' }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'var(--bg-panel)',
        border: '1px solid var(--border)',
        borderRadius: '6px',
        padding: '0.5rem 0.75rem',
        fontSize: '0.8rem'
      }}>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} style={{ color: p.color, fontWeight: 600 }}>
            {unit === 'xp' ? `+${p.value} XP` : `${p.value} completed`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const Stats: React.FC = () => {
  const { habits, logs, profile, deleteDailyLog } = useGame();
  const [activeTab, setActiveTab] = useState<'analytics' | 'logs'>('analytics');
  const [showDailyLog, setShowDailyLog] = useState(false);
  const [editLogDate, setEditLogDate] = useState<string | undefined>(undefined);

  const handleDeleteLog = async (logId: string) => {
    try {
      await deleteDailyLog(logId);
    } catch (err) {
      console.error('Failed to delete log:', err);
    }
  };

  const validLogs = logs.filter(log => {
    const hasNotes = !!(log.notes && log.notes.trim().length > 0);
    const hasRealMetrics = !!(log.metrics && Object.values(log.metrics).some(val => val !== undefined && val !== null && val !== ''));
    return hasNotes || hasRealMetrics;
  });

  // Category distribution
  const categoryCounts = habits.reduce((acc, habit) => {
    acc[habit.category] = (acc[habit.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(categoryCounts).map(([name, value]) => ({ name, value }));
  const COLORS = ['#7B2FFF', '#00E5FF', '#FF3366', '#00FF88', '#FFD700', '#FF6B35', '#E040FB', '#00BCD4'];

  // Last 7 days
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const log = logs.find(l => l.date === dateStr);
    return {
      name: format(date, 'EEE'),
      completed: (log?.completedHabitIds || []).length
    };
  });

  // Last 14 days XP trend
  const xpTrend = Array.from({ length: 14 }).map((_, i) => {
    const date = subDays(new Date(), 13 - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const log = logs.find(l => l.date === dateStr);
    const habitSum = (log?.completedHabitIds || []).reduce((acc, id) => {
      const h = habits.find(hab => hab.id === id);
      return acc + (h?.xpReward || 0);
    }, 0);
    const dailyXP = habitSum > 0 ? habitSum : (typeof log?.xpEarned === 'number' && log.xpEarned > 0 ? log.xpEarned : 0);
    return {
      name: format(date, 'dd'),
      xp: dailyXP
    };
  });

  const summaryStats = [
    { label: 'TOTAL XP', value: profile.xp, icon: <Zap size={18} />, color: 'var(--accent-gold)' },
    { label: 'CURRENT LEVEL', value: profile.level, icon: <TrendingUp size={18} />, color: 'var(--secondary)' },
    { label: 'DAYS LOGGED', value: validLogs.length, icon: <Calendar size={18} />, color: 'var(--primary)' },
    { label: 'ACTIVE QUESTS', value: habits.length, icon: <Target size={18} />, color: 'var(--accent-green)' },
  ];

  return (
    <div className="stats-page">
      <header className="page-header mb-8" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">DAILY LOGS & ANALYTICS</h1>
          <p className="page-subtitle">Track your history. Analyze your performance. Evolve.</p>
        </div>
        <button className="btn-secondary" onClick={() => setShowDailyLog(true)}>
          <FileText size={16} />
          LOG TODAY
        </button>
      </header>

      <div className="flex gap-3 mb-6 w-full stats-tabs">
        <button 
          className={`flex-1 min-h-[44px] ${activeTab === 'analytics' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('analytics')}
        >
          ANALYTICS
        </button>
        <button 
          className={`flex-1 min-h-[44px] ${activeTab === 'logs' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('logs')}
        >
          LOG HISTORY
        </button>
      </div>

      {/* Summary Row */}
      <div className="stats-row mb-8" style={{ display: 'grid', gap: '1rem' }}>
        {summaryStats.map((stat, i) => (
          <div key={stat.label} className="panel stat-card" style={{ animationDelay: `${i * 0.08}s` }}>
            <div className="stat-icon" style={{ color: stat.color }}>
              {stat.icon}
            </div>
            <div className="stat-text">
              <span className="stat-label">{stat.label}</span>
              <span className="stat-value" style={{ color: stat.color }}>{stat.value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="charts-grid" style={{ display: activeTab === 'analytics' ? 'grid' : 'none', gap: '1.5rem' }}>
        {/* Bar Chart */}
        <div className="panel chart-panel">
          <h3 className="chart-title">WEEKLY PERFORMANCE</h3>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={last7Days} barCategoryGap="30%">
                <XAxis 
                  dataKey="name" 
                  stroke="var(--text-dim)" 
                  tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                  axisLine={{ stroke: 'var(--border)' }}
                />
                <YAxis 
                  stroke="var(--text-dim)" 
                  tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                  axisLine={{ stroke: 'var(--border)' }}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="completed" fill="var(--primary)" radius={[4, 4, 0, 0]}>
                  {last7Days.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={index === 6 ? 'var(--secondary)' : 'var(--primary)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="panel chart-panel">
          <h3 className="chart-title">QUEST DISTRIBUTION</h3>
          {habits.length === 0 ? (
            <div className="flex items-center justify-center" style={{ height: 280 }}>
              <p className="text-muted">No quests to analyze.</p>
            </div>
          ) : (
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--bg-panel)', 
                      borderColor: 'var(--border)', 
                      borderRadius: '6px',
                      fontSize: '0.8rem'
                    }}
                    itemStyle={{ color: 'var(--text-primary)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          {/* Legend */}
          <div className="pie-legend">
            {pieData.map((entry, i) => (
              <div key={entry.name} className="legend-item">
                <span className="legend-dot" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                <span>{entry.name}</span>
                <span className="legend-count">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* XP Trend Area Chart */}
        <div className="panel chart-panel xp-trend-panel">
          <h3 className="chart-title">XP TREND (14 DAYS)</h3>
          <div style={{ width: '100%', height: 220, minWidth: 0 }}>
            <ResponsiveContainer>
              <AreaChart data={xpTrend}>
                <defs>
                  <linearGradient id="xpGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="name" 
                  stroke="var(--text-dim)"
                  tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'var(--font-mono)' }}
                  axisLine={{ stroke: 'var(--border)' }}
                />
                <YAxis 
                  stroke="var(--text-dim)"
                  tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'var(--font-mono)' }}
                  axisLine={{ stroke: 'var(--border)' }}
                />
                <Tooltip content={<CustomTooltip unit="xp" />} />
                <Area 
                  type="monotone" 
                  dataKey="xp" 
                  stroke="var(--primary)" 
                  strokeWidth={2}
                  fill="url(#xpGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      {/* Log History */}
      <div style={{ display: activeTab === 'logs' ? 'flex' : 'none', flexDirection: 'column', gap: '1rem' }}>
        {validLogs.length === 0 ? (
          <div className="panel flex flex-col items-center justify-center p-12 text-center">
            <Calendar size={32} color="var(--text-dim)" className="mb-4" />
            <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-secondary)' }}>NO LOGS FOUND</h3>
            <p className="text-muted text-sm mt-2">Complete quests and log your daily progress to see history here.</p>
          </div>
        ) : (
          [...validLogs].sort((a, b) => b.date.localeCompare(a.date)).map((log, i) => (
            <div key={log.date} className="panel" style={{ animation: `fadeInUp 0.4s ease both`, animationDelay: `${i * 0.05}s` }}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontSize: '1.1rem', letterSpacing: '1px' }}>
                    {format(new Date(log.date + 'T00:00:00'), 'EEEE, MMMM d, yyyy')}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="badge badge-primary">{log.completedHabitIds?.length || 0} QUESTS DONE</span>
                    <span className="badge" style={{ background: 'var(--accent-gold-subtle)', color: 'var(--accent-gold)', border: '1px solid var(--accent-gold)' }}>
                      +{(log.completedHabitIds || []).reduce((acc, id) => {
                        const h = habits.find(hab => hab.id === id);
                        return acc + (h?.xpReward || 0);
                      }, 0)} XP
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setEditLogDate(log.date)}
                    className="btn-secondary"
                    style={{ padding: '0.5rem', color: 'var(--text-primary)' }}
                    title="Edit Log"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => handleDeleteLog(log.id || log.date)}
                    className="btn-secondary"
                    style={{ padding: '0.5rem', color: 'var(--accent-red)' }}
                    title="Delete Log"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              
              {log.notes && (
                <div style={{ padding: '1rem', background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: '8px', marginBottom: '1rem' }}>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    "{log.notes}"
                  </p>
                </div>
              )}

              {log.metrics && Object.keys(log.metrics).length > 0 && (
                <div>
                  <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '2px', marginBottom: '0.5rem' }}>LOGGED METRICS</h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {Object.entries(log.metrics).map(([key, value]) => (
                      <div key={key} style={{ padding: '0.35rem 0.75rem', background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>{key}:</span>
                        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', fontWeight: 600 }}>{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {(showDailyLog || !!editLogDate) && (
        <DailyLogModal 
          isOpen={showDailyLog || !!editLogDate} 
          onClose={() => {
            setShowDailyLog(false);
            setEditLogDate(undefined);
          }} 
          initialDate={editLogDate}
        />
      )}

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

        .log-date {
          font-family: var(--font-mono);
          font-size: 0.65rem;
          color: var(--text-dim);
          letter-spacing: 1px;
        }

        .stats-row {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
        }

        .charts-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          width: 100%;
          min-width: 0;
        }

        .xp-trend-panel {
          grid-column: span 2;
        }

        .chart-panel {
          padding: 1.5rem;
          min-width: 0;
          overflow: hidden;
        }

        @media (max-width: 1024px), (orientation: portrait), (max-aspect-ratio: 1/1) {
          .stats-row {
            grid-template-columns: repeat(2, 1fr);
            gap: 0.75rem;
          }
          .charts-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }
          .xp-trend-panel {
            grid-column: span 1;
          }
        }

        @media (max-width: 640px) {
          .page-header {
            flex-direction: column;
            gap: 1rem;
            align-items: stretch;
          }
          .page-header button {
            width: 100%;
            justify-content: center;
            min-height: 44px;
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
          .chart-panel {
            padding: 1rem;
          }
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          animation: fadeInUp 0.5s ease both;
          min-width: 0;
        }

        .stat-icon {
          width: 44px;
          height: 44px;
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
          font-size: 0.5rem;
          font-weight: 600;
          letter-spacing: 2px;
          color: var(--text-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .stat-value {
          font-family: var(--font-display);
          font-size: 1.5rem;
          font-weight: 800;
          line-height: 1.1;
          white-space: nowrap;
        }

        .chart-title {
          font-size: 0.65rem;
          letter-spacing: 2.5px;
          color: var(--text-muted);
          margin-bottom: 1.25rem;
        }

        .pie-legend {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid var(--border);
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .legend-count {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          color: var(--text-muted);
        }
      `}</style>
    </div>
  );
};
