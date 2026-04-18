import React, { useState, useEffect } from 'react';
import GuideCharacter from '../components/GuideCharacter';
import { sleepAPI } from '../services/api';

const QUALITY_LABELS = { 1: '😴 Very Poor', 2: '😕 Poor', 3: '😐 Fair', 4: '😊 Good', 5: '🌟 Excellent' };
const QUALITY_COLORS = { 1: '#ef4444', 2: '#f97316', 3: '#eab308', 4: '#22c55e', 5: '#10b981' };

export default function Sleep() {
  const [logs, setLogs] = useState([]);
  const [weeklyStats, setWeeklyStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    bedtime: '22:30',
    wakeTime: '06:30',
    qualityRating: '4',
    notes: ''
  });

  const load = async () => {
    try {
      const res = await sleepAPI.getLogs();
      setLogs(res.logs);
      setWeeklyStats(res.weeklyStats);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await sleepAPI.createLog(formData);
      await load();
      setFormData({ ...formData, notes: '' });
    } catch (err) {
      alert(err.message || 'Failed to log sleep');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this sleep log?')) return;
    try { await sleepAPI.deleteLog(id); setLogs(l => l.filter(x => x.id !== id)); }
    catch { alert('Failed to delete'); }
  };

  const getSleepStatus = (hours) => {
    if (!hours) return null;
    if (hours >= 7 && hours <= 9) return { label: 'Optimal ✅', color: '#22c55e' };
    if (hours >= 6) return { label: 'Acceptable ⚠️', color: '#eab308' };
    return { label: 'Too Little ❌', color: '#ef4444' };
  };

  return (
    <div className="page-container">
      <GuideCharacter />
      <div className="page-header">
        <h1>Sleep Tracker 😴</h1>
        <p>Monitor your sleep patterns for better recovery and performance</p>
      </div>

      {/* Weekly Stats */}
      {weeklyStats && (
        <div className="sleep-stats-grid">
          <div className="sleep-stat-card">
            <div className="sleep-stat-icon">⏰</div>
            <div>
              <div className="sleep-stat-val">{weeklyStats.avg_duration || '—'}h</div>
              <div className="sleep-stat-label">Avg Duration (7 days)</div>
            </div>
          </div>
          <div className="sleep-stat-card">
            <div className="sleep-stat-icon">⭐</div>
            <div>
              <div className="sleep-stat-val">{weeklyStats.avg_quality || '—'}/5</div>
              <div className="sleep-stat-label">Avg Quality (7 days)</div>
            </div>
          </div>
          <div className="sleep-stat-card">
            <div className="sleep-stat-icon">📅</div>
            <div>
              <div className="sleep-stat-val">{weeklyStats.total_logs || 0}</div>
              <div className="sleep-stat-label">Logs This Week</div>
            </div>
          </div>
          <div className="sleep-stat-card">
            <div className="sleep-stat-icon">🎯</div>
            <div>
              <div className="sleep-stat-val" style={{ color: weeklyStats.avg_duration >= 7 ? '#22c55e' : '#ef4444' }}>
                {weeklyStats.avg_duration >= 7 ? 'On Track' : 'Need More'}
              </div>
              <div className="sleep-stat-label">Goal: 7-9 hours</div>
            </div>
          </div>
        </div>
      )}

      {/* Log Form */}
      <div className="workout-form-card">
        <h2>Log Sleep 🌙</h2>
        <form onSubmit={handleSubmit} className="workout-form">
          <div className="form-row">
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Quality Rating</label>
              <select value={formData.qualityRating}
                onChange={e => setFormData({ ...formData, qualityRating: e.target.value })}>
                {[5,4,3,2,1].map(n => <option key={n} value={n}>{QUALITY_LABELS[n]}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Bedtime 🌙</label>
              <input type="time" value={formData.bedtime}
                onChange={e => setFormData({ ...formData, bedtime: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Wake Time ☀️</label>
              <input type="time" value={formData.wakeTime}
                onChange={e => setFormData({ ...formData, wakeTime: e.target.value })} required />
            </div>
          </div>
          <div className="form-group">
            <label>Notes (optional)</label>
            <input type="text" value={formData.notes} placeholder="e.g. Had trouble falling asleep..."
              onChange={e => setFormData({ ...formData, notes: e.target.value })} />
          </div>
          <button type="submit" className="submit-btn" disabled={submitting}>
            {submitting ? '⏳ Logging...' : '🌙 Log Sleep'}
          </button>
        </form>
      </div>

      {/* Sleep History */}
      <div className="workouts-section">
        <h2>Sleep History</h2>
        {loading ? <div className="loading-screen"><div className="loading-spinner"></div></div>
          : logs.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">😴</span>
              <p>No sleep logs yet. Start tracking your sleep tonight!</p>
            </div>
          ) : (
            <div className="workout-table-container">
              <table className="workout-table">
                <thead>
                  <tr><th>Date</th><th>Bedtime</th><th>Wake Time</th><th>Duration</th><th>Quality</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {logs.map(log => {
                    const status = getSleepStatus(parseFloat(log.duration_hours));
                    return (
                      <tr key={log.id}>
                        <td>{new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                        <td>{log.bedtime}</td>
                        <td>{log.wake_time}</td>
                        <td><strong>{log.duration_hours}h</strong></td>
                        <td>
                          <span style={{ color: QUALITY_COLORS[log.quality] }}>
                            {'★'.repeat(log.quality)}{'☆'.repeat(5 - log.quality)}
                          </span>
                        </td>
                        <td>{status && <span style={{ color: status.color, fontSize: '0.82rem', fontWeight: 600 }}>{status.label}</span>}</td>
                        <td><button className="delete-btn-small" onClick={() => handleDelete(log.id)}>Delete</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
      </div>

      {/* Tips */}
      <div className="nutrition-tips" style={{ marginTop: 24 }}>
        <h3>💡 Sleep Tips for Better Recovery</h3>
        <ul>
          <li>Aim for 7-9 hours of sleep every night for optimal recovery</li>
          <li>Keep a consistent bedtime — even on weekends</li>
          <li>Avoid screens 1 hour before bed to improve sleep quality</li>
          <li>A cool, dark room (18-20°C) promotes deeper sleep</li>
          <li>Avoid heavy meals or caffeine within 3 hours of bedtime</li>
        </ul>
      </div>
    </div>
  );
}
