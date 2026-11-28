import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { format } from 'date-fns';
import { X, Heart, Battery, FileText, Save } from 'lucide-react';

interface DailyLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDate?: string;
}

interface MetricEntry {
  key: string;
  label: string;
  value: string;
  type: 'time' | 'number' | 'text' | 'slider';
  icon: React.ReactNode;
}

export const DailyLogModal: React.FC<DailyLogModalProps> = ({ isOpen, onClose, initialDate }) => {
  const { logActivity, logs } = useGame();
  
  const [logDate, setLogDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [metrics, setMetrics] = useState<MetricEntry[]>([
    { key: 'mood', label: 'Mood (1-10)', value: '5', type: 'slider', icon: <Heart size={16} /> },
    { key: 'energy', label: 'Energy (1-10)', value: '5', type: 'slider', icon: <Battery size={16} /> },
  ]);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const prevDateRef = React.useRef(logDate);
  const initializedRef = React.useRef(false);

  // Reset to initialDate or today's date when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setLogDate(initialDate || format(new Date(), 'yyyy-MM-dd'));
    }
  }, [isOpen, initialDate]);

  // Load data for the selected date
  React.useEffect(() => {
    if (!isOpen) {
      initializedRef.current = false;
      return;
    }

    if (!initializedRef.current || prevDateRef.current !== logDate) {
      const existingLog = logs.find(l => l.date === logDate);
      if (existingLog) {
        setNotes(existingLog.notes || '');
        setMetrics([
          { key: 'mood', label: 'Mood (1-10)', value: existingLog.metrics?.mood || '5', type: 'slider', icon: <Heart size={16} /> },
          { key: 'energy', label: 'Energy (1-10)', value: existingLog.metrics?.energy || '5', type: 'slider', icon: <Battery size={16} /> },
        ]);
      } else {
        setNotes('');
        setMetrics([
          { key: 'mood', label: 'Mood (1-10)', value: '5', type: 'slider', icon: <Heart size={16} /> },
          { key: 'energy', label: 'Energy (1-10)', value: '5', type: 'slider', icon: <Battery size={16} /> },
        ]);
      }
      prevDateRef.current = logDate;
      initializedRef.current = true;
    }
  }, [isOpen, logDate, logs]);



  const updateMetric = (key: string, value: string) => {
    setMetrics(prev => prev.map(m => m.key === key ? { ...m, value } : m));
  };

  const handleSave = async () => {
    if (!logDate) {
      alert('Please select a valid date.');
      return;
    }
    setSaving(true);
    try {
      const metricsObj: Record<string, any> = {};
      metrics.forEach(m => {
        if (m.value) {
          if (m.key === 'mood' || m.key === 'energy') {
            let num = parseInt(m.value, 10);
            if (isNaN(num)) num = 5;
            if (num > 10) num = 10;
            if (num < 1) num = 1;
            metricsObj[m.key] = num.toString();
          } else {
            metricsObj[m.key] = m.value;
          }
        }
      });
      
      await logActivity(logDate, metricsObj, notes);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content panel daily-log-modal">
        {/* Header */}
        <div className="log-header">
          <div>
            <h2 className="text-gradient">DAILY LOG</h2>
            <div className="mt-2" style={{ display: 'flex', alignItems: 'center' }}>
              <input 
                type="date" 
                className="input-field"
                value={logDate}
                onChange={(e) => setLogDate(e.target.value)}
                max={format(new Date(), 'yyyy-MM-dd')}
                style={{ 
                  padding: '0.25rem 0.5rem', 
                  fontSize: '0.85rem', 
                  color: 'var(--text-secondary)',
                  fontFamily: 'var(--font-mono)',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)'
                }}
              />
            </div>
          </div>
          <button className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="divider" />

        {/* Metrics Grid */}
        <div className="metrics-section">
          <h3 className="section-label">TRACK YOUR DAY</h3>
          <div className="metrics-grid">
            {metrics.map(metric => (
              <div key={metric.key} className="metric-item">
                <label className="metric-label">
                  {metric.icon}
                  <span>{metric.label}</span>
                </label>
                {metric.type === 'slider' ? (
                  <div className="range-container">
                    <select
                      className="input-field custom-select"
                      value={metric.value}
                      onChange={(e) => updateMetric(metric.key, e.target.value)}
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                        <option key={num} value={num}>{num}</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <input 
                    type={metric.type === 'time' ? 'time' : metric.type === 'number' ? 'number' : 'text'}
                    className="input-field metric-input"
                    value={metric.value}
                    onChange={(e) => updateMetric(metric.key, e.target.value)}
                    min={metric.type === 'number' ? '0' : undefined}
                    placeholder={metric.type === 'number' ? '0' : ''}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="divider" />

        {/* Notes */}
        <div className="notes-section">
          <div className="flex items-center justify-between mb-2">
            <h3 className="section-label" style={{ marginBottom: 0 }}>
              <FileText size={14} />
              NOTES
            </h3>
            <span className="text-[10px] font-mono tracking-widest text-muted/50">
              {notes.length}/2000
            </span>
          </div>
          <textarea 
            className="input-field notes-textarea"
            rows={3}
            maxLength={2000}
            placeholder="How was your day? Any reflections..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {/* Save */}
        <button className="btn-primary w-full mt-6" onClick={handleSave} disabled={saving}>
          <Save size={16} />
          {saving ? 'SAVING...' : 'SAVE LOG ENTRY'}
        </button>

        <style>{`
          .daily-log-modal {
            max-width: 580px;
          }

          .log-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
          }

          .log-header h2 {
            font-size: 1.4rem;
          }

          .section-label {
            font-family: var(--font-display);
            font-size: 0.65rem;
            font-weight: 600;
            letter-spacing: 2.5px;
            color: var(--text-muted);
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
          }

          .metrics-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 0.75rem;
          }

          .metric-item {
            display: flex;
            flex-direction: column;
            gap: 0.4rem;
          }

          .metric-label {
            display: flex;
            align-items: center;
            gap: 0.4rem;
            font-family: var(--font-body);
            font-size: 0.8rem;
            font-weight: 600;
            color: var(--text-secondary);
          }

          .metric-label svg {
            color: var(--primary);
            opacity: 0.7;
          }

          .metric-input {
            padding: 0.65rem 0.85rem;
            font-size: 0.9rem;
          }

          .range-container {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 0.25rem 0.25rem 0.25rem 0;
            height: 42px;
          }

          .range-value {
            font-family: var(--font-mono);
            font-size: 1.1rem;
            font-weight: 700;
            color: var(--primary);
            min-width: 24px;
            text-align: center;
          }

          .custom-select {
            flex: 1;
            font-size: 1.1rem;
            text-align: center;
            font-weight: 700;
            color: var(--primary);
            cursor: pointer;
            -webkit-appearance: none;
            appearance: none;
          }

          .notes-textarea {
            resize: vertical;
            min-height: 80px;
            line-height: 1.6;
          }

          @media (max-width: 640px) {
            .daily-log-modal {
              width: 96%;
              max-height: 92dvh;
              padding: 1.25rem 1rem;
            }
            .metrics-grid {
              gap: 0.75rem;
            }
          }
        `}</style>
      </div>
    </div>
  );
};
