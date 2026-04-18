import React, { useState, useEffect } from 'react';
import GuideCharacter from '../components/GuideCharacter';
import { waterAPI } from '../services/api';

const QUICK_AMOUNTS = [150, 250, 330, 500, 750];
const DAILY_GOAL = 2500;

export default function Water() {
  const [data, setData] = useState({ todayLogs: [], todayTotal: 0, weeklyData: [] });
  const [loading, setLoading] = useState(true);
  const [customAmount, setCustomAmount] = useState('');
  const [adding, setAdding] = useState(false);

  const load = async () => {
    try {
      const res = await waterAPI.getLogs();
      setData(res);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const addWater = async (amount) => {
    setAdding(true);
    try {
      await waterAPI.logWater({ amount: parseInt(amount) });
      await load();
      setCustomAmount('');
    } catch (err) {
      alert(err.message || 'Failed to log water');
    } finally { setAdding(false); }
  };

  const handleDelete = async (id) => {
    try { await waterAPI.deleteLog(id); await load(); }
    catch { alert('Failed to delete'); }
  };

  const pct = Math.min(Math.round((data.todayTotal / DAILY_GOAL) * 100), 100);
  const remaining = Math.max(DAILY_GOAL - data.todayTotal, 0);

  const getStatusColor = () => {
    if (pct >= 100) return '#22c55e';
    if (pct >= 60) return '#3b82f6';
    if (pct >= 30) return '#eab308';
    return '#ef4444';
  };

  return (
    <div className="page-container">
      <GuideCharacter />
      <div className="page-header">
        <h1>Water Tracker 💧</h1>
        <p>Stay hydrated for peak performance and recovery</p>
      </div>

      {/* Progress Ring */}
      <div className="water-hero">
        <div className="water-progress-card">
          <div className="water-circle-wrap">
            <svg viewBox="0 0 120 120" className="water-circle-svg">
              <circle cx="60" cy="60" r="50" fill="none" stroke="#e8f0e9" strokeWidth="10" />
              <circle cx="60" cy="60" r="50" fill="none"
                stroke={getStatusColor()} strokeWidth="10"
                strokeDasharray={`${2 * Math.PI * 50}`}
                strokeDashoffset={`${2 * Math.PI * 50 * (1 - pct / 100)}`}
                strokeLinecap="round"
                transform="rotate(-90 60 60)"
                style={{ transition: 'stroke-dashoffset 0.8s ease' }}
              />
              <text x="60" y="55" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#2d3c2e">{data.todayTotal}</text>
              <text x="60" y="70" textAnchor="middle" fontSize="9" fill="#6b8070">ml today</text>
              <text x="60" y="82" textAnchor="middle" fontSize="9" fill={getStatusColor()} fontWeight="bold">{pct}%</text>
            </svg>
          </div>
          <div className="water-stats">
            <div className="water-stat"><span className="water-stat-val" style={{ color: getStatusColor() }}>{data.todayTotal} ml</span><span className="water-stat-label">Consumed Today</span></div>
            <div className="water-stat"><span className="water-stat-val">{DAILY_GOAL} ml</span><span className="water-stat-label">Daily Goal</span></div>
            <div className="water-stat"><span className="water-stat-val" style={{ color: remaining === 0 ? '#22c55e' : '#ef4444' }}>{remaining === 0 ? '✅ Done!' : `${remaining} ml`}</span><span className="water-stat-label">Remaining</span></div>
          </div>
        </div>

        {/* Weekly Bar Chart */}
        {data.weeklyData.length > 0 && (
          <div className="chart-card" style={{ flex: 1 }}>
            <h3>This Week</h3>
            <div className="chart-bars">
              {data.weeklyData.map(d => {
                const p = Math.round((parseInt(d.total_ml) / DAILY_GOAL) * 90);
                return (
                  <div key={d.day} className="bar-column">
                    <span className="bar-value" style={{ fontSize: '0.6rem' }}>{Math.round(parseInt(d.total_ml)/100)/10}L</span>
                    <div className="bar-wrapper">
                      <div className="bar" style={{ height: `${Math.max(p, 4)}%`, background: p >= 90 ? '#22c55e' : '#3b82f6' }}></div>
                    </div>
                    <span className="bar-label">{d.day}</span>
                  </div>
                );
              })}
            </div>
            <p className="chart-label">Daily water intake vs {DAILY_GOAL}ml goal</p>
          </div>
        )}
      </div>

      {/* Quick Add */}
      <div className="workout-form-card">
        <h2>Add Water 💧</h2>
        <div className="quick-add-section">
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem', marginBottom: 14 }}>Quick add:</p>
          <div className="quick-btns">
            {QUICK_AMOUNTS.map(amt => (
              <button key={amt} className="quick-water-btn" onClick={() => addWater(amt)} disabled={adding}>
                🥤 {amt}ml
              </button>
            ))}
          </div>
          <div className="custom-water-row">
            <input type="number" value={customAmount} placeholder="Custom amount (ml)"
              onChange={e => setCustomAmount(e.target.value)}
              min="1" max="2000" className="custom-water-input" />
            <button className="submit-btn" style={{ width: 'auto', padding: '11px 24px' }}
              onClick={() => customAmount && addWater(customAmount)} disabled={adding || !customAmount}>
              {adding ? '⏳' : '+ Add'}
            </button>
          </div>
        </div>
      </div>

      {/* Today's Log */}
      <div className="workouts-section">
        <h2>Today's Log</h2>
        {loading ? <div className="loading-screen"><div className="loading-spinner"></div></div>
          : data.todayLogs.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">💧</span>
              <p>No water logged today. Start hydrating! 🌊</p>
            </div>
          ) : (
            <div className="water-log-list">
              {data.todayLogs.map(log => (
                <div key={log.id} className="water-log-item">
                  <span className="water-log-icon">💧</span>
                  <span className="water-log-amount">{log.amount_ml} ml</span>
                  <span className="water-log-time">{log.time}</span>
                  <button className="delete-btn-small" onClick={() => handleDelete(log.id)}>×</button>
                </div>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}
