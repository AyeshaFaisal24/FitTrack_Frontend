import React, { useState, useEffect } from 'react';
import GuideCharacter from '../components/GuideCharacter';
import { measurementsAPI } from '../services/api';

const FIELDS = [
  { key: 'chest', label: 'Chest', unit: 'cm', icon: '💪' },
  { key: 'waist', label: 'Waist', unit: 'cm', icon: '📏' },
  { key: 'hips', label: 'Hips', unit: 'cm', icon: '📐' },
  { key: 'bicep', label: 'Bicep', unit: 'cm', icon: '💪' },
  { key: 'thigh', label: 'Thigh', unit: 'cm', icon: '🦵' },
  { key: 'bodyFat', label: 'Body Fat', unit: '%', icon: '📊' },
];

export default function Measurements() {
  const [measurements, setMeasurements] = useState([]);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    chest: '', waist: '', hips: '', bicep: '', thigh: '', bodyFat: '', notes: ''
  });

  const load = async () => {
    try {
      const res = await measurementsAPI.getAll();
      setMeasurements(res.measurements);
      setProgress(res.progress);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await measurementsAPI.create(formData);
      await load();
      setFormData({ date: new Date().toISOString().split('T')[0], chest: '', waist: '', hips: '', bicep: '', thigh: '', bodyFat: '', notes: '' });
    } catch (err) { alert(err.message || 'Failed to save'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this measurement?')) return;
    try { await measurementsAPI.delete(id); setMeasurements(m => m.filter(x => x.id !== id)); }
    catch { alert('Failed to delete'); }
  };

  const latest = measurements[0];

  return (
    <div className="page-container">
      <GuideCharacter />
      <div className="page-header">
        <h1>Body Measurements 📏</h1>
        <p>Track your body composition changes over time</p>
      </div>

      {/* Latest + Progress */}
      {latest && (
        <div className="measurements-overview">
          <div className="measurement-card-grid">
            <h3 style={{ gridColumn: '1/-1', marginBottom: 8, color: 'var(--text-mid)', fontSize: '0.95rem' }}>Latest Measurements</h3>
            {FIELDS.map(({ key, label, unit, icon }) => {
              const val = latest[`${key === 'bodyFat' ? 'body_fat_percentage' : key + '_cm'}`];
              if (!val) return null;
              return (
                <div key={key} className="measure-chip">
                  <span>{icon}</span>
                  <div>
                    <span className="measure-chip-val">{parseFloat(val)}{unit}</span>
                    <span className="measure-chip-label">{label}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {progress && (
            <div className="progress-changes">
              <h3>📈 Progress Since First Entry</h3>
              <div className="change-row">
                {progress.waist_change !== null && (
                  <div className={`change-chip ${parseFloat(progress.waist_change) < 0 ? 'change-good' : 'change-bad'}`}>
                    Waist: {parseFloat(progress.waist_change) > 0 ? '+' : ''}{progress.waist_change}cm
                  </div>
                )}
                {progress.body_fat_change !== null && (
                  <div className={`change-chip ${parseFloat(progress.body_fat_change) < 0 ? 'change-good' : 'change-bad'}`}>
                    Body Fat: {parseFloat(progress.body_fat_change) > 0 ? '+' : ''}{progress.body_fat_change}%
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Form */}
      <div className="workout-form-card">
        <h2>Add Measurements</h2>
        <form onSubmit={handleSubmit} className="workout-form">
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label>Date</label>
            <input type="date" value={formData.date}
              onChange={e => setFormData({ ...formData, date: e.target.value })} required />
          </div>
          <div className="form-row">
            {FIELDS.slice(0, 2).map(({ key, label, unit }) => (
              <div key={key} className="form-group">
                <label>{label} ({unit})</label>
                <input type="number" step="0.1" value={formData[key]} placeholder={`e.g. ${key === 'bodyFat' ? '18.5' : '85'}`}
                  onChange={e => setFormData({ ...formData, [key]: e.target.value })} />
              </div>
            ))}
          </div>
          <div className="form-row">
            {FIELDS.slice(2, 4).map(({ key, label, unit }) => (
              <div key={key} className="form-group">
                <label>{label} ({unit})</label>
                <input type="number" step="0.1" value={formData[key]} placeholder="e.g. 90"
                  onChange={e => setFormData({ ...formData, [key]: e.target.value })} />
              </div>
            ))}
          </div>
          <div className="form-row">
            {FIELDS.slice(4).map(({ key, label, unit }) => (
              <div key={key} className="form-group">
                <label>{label} ({unit})</label>
                <input type="number" step="0.1" value={formData[key]} placeholder={key === 'bodyFat' ? 'e.g. 18.5' : 'e.g. 55'}
                  onChange={e => setFormData({ ...formData, [key]: e.target.value })} />
              </div>
            ))}
          </div>
          <div className="form-group">
            <label>Notes (optional)</label>
            <input type="text" value={formData.notes} placeholder="e.g. Morning measurement before breakfast"
              onChange={e => setFormData({ ...formData, notes: e.target.value })} />
          </div>
          <button type="submit" className="submit-btn" disabled={submitting}>
            {submitting ? '⏳ Saving...' : '📏 Save Measurements'}
          </button>
        </form>
      </div>

      {/* History */}
      <div className="workouts-section">
        <h2>Measurement History</h2>
        {loading ? <div className="loading-screen"><div className="loading-spinner"></div></div>
          : measurements.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">📏</span>
              <p>No measurements yet. Start tracking to see your progress!</p>
            </div>
          ) : (
            <div className="workout-table-container">
              <table className="workout-table">
                <thead>
                  <tr><th>Date</th><th>Chest</th><th>Waist</th><th>Hips</th><th>Bicep</th><th>Thigh</th><th>Body Fat</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {measurements.map(m => (
                    <tr key={m.id}>
                      <td>{new Date(m.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                      <td>{m.chest_cm ? `${m.chest_cm}cm` : '—'}</td>
                      <td>{m.waist_cm ? `${m.waist_cm}cm` : '—'}</td>
                      <td>{m.hips_cm ? `${m.hips_cm}cm` : '—'}</td>
                      <td>{m.bicep_cm ? `${m.bicep_cm}cm` : '—'}</td>
                      <td>{m.thigh_cm ? `${m.thigh_cm}cm` : '—'}</td>
                      <td>{m.body_fat_percentage ? `${m.body_fat_percentage}%` : '—'}</td>
                      <td><button className="delete-btn-small" onClick={() => handleDelete(m.id)}>Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
    </div>
  );
}
