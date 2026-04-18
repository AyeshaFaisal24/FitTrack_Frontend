import React, { useState, useEffect } from 'react';
// import { useAuth } from '../context/AuthContext';
import GuideCharacter from '../components/GuideCharacter';
import { workoutsAPI } from '../services/api';

const WORKOUT_TYPES = ['Running', 'Cycling', 'Swimming', 'Weight Training', 'Yoga', 'HIIT', 'Walking', 'Sports'];
const WORKOUT_ICONS = { Running: '🏃', Cycling: '🚴', Swimming: '🏊', 'Weight Training': '🏋️', Yoga: '🧘', HIIT: '⚡', Walking: '🚶', Sports: '⚽' };

export default function Workouts() {
  // const { user } = useAuth();
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    type: 'Running', duration: '', calories: '', date: new Date().toISOString().split('T')[0]
  });

  const loadWorkouts = async () => {
    try {
      const res = await workoutsAPI.getWorkouts();
      setWorkouts(res.workouts);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadWorkouts(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await workoutsAPI.createWorkout(formData);
      await loadWorkouts();
      setFormData({ type: 'Running', duration: '', calories: '', date: new Date().toISOString().split('T')[0] });
    } catch (err) {
      alert(err.message || 'Failed to log workout');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this workout?')) return;
    try {
      await workoutsAPI.deleteWorkout(id);
      setWorkouts(w => w.filter(x => x.id !== id));
    } catch (err) {
      alert('Failed to delete workout');
    }
  };

  const totalCalories = workouts.reduce((sum, w) => sum + parseInt(w.calories || 0), 0);

  return (
    <div className="page-container">
      <GuideCharacter />

      <div className="page-header">
        <h1>Log Workout 🏋️‍♂️</h1>
        <p>Track your exercises and stay consistent</p>
      </div>

      {/* Quick Stats */}
      {workouts.length > 0 && (
        <div className="workout-quick-stats">
          <div className="qs-item">
            <span className="qs-icon">📅</span>
            <div><span className="qs-val">{workouts.length}</span><span className="qs-label">Total Sessions</span></div>
          </div>
          <div className="qs-item">
            <span className="qs-icon">🔥</span>
            <div><span className="qs-val">{totalCalories.toLocaleString()}</span><span className="qs-label">Total Calories</span></div>
          </div>
          <div className="qs-item">
            <span className="qs-icon">⏱️</span>
            <div><span className="qs-val">{workouts.reduce((s, w) => s + parseInt(w.duration || 0), 0)}</span><span className="qs-label">Total Minutes</span></div>
          </div>
        </div>
      )}

      {/* Log Form */}
      <div className="workout-form-card">
        <h2>Add New Workout</h2>
        <form onSubmit={handleSubmit} className="workout-form">
          <div className="form-row">
            <div className="form-group">
              <label>Workout Type</label>
              <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} required>
                {WORKOUT_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Duration (minutes)</label>
              <input type="number" value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                required placeholder="30" min="1" max="600" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Calories Burned</label>
              <input type="number" value={formData.calories}
                onChange={(e) => setFormData({ ...formData, calories: e.target.value })}
                required placeholder="300" min="1" />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required max={new Date().toISOString().split('T')[0]} />
            </div>
          </div>
          <button type="submit" className="submit-btn" disabled={submitting}>
            {submitting ? '⏳ Logging...' : '✅ Log Workout'}
          </button>
        </form>
      </div>

      {/* History Table */}
      <div className="workouts-section">
        <h2>Workout History</h2>
        {loading ? (
          <div className="loading-screen"><div className="loading-spinner"></div></div>
        ) : workouts.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🏃‍♂️</span>
            <p>No workouts logged yet. Start tracking your exercises! 💪</p>
          </div>
        ) : (
          <div className="workout-table-container">
            <table className="workout-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Workout</th>
                  <th>Duration</th>
                  <th>Calories</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {workouts.map((w) => (
                  <tr key={w.id}>
                    <td>{new Date(w.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td>
                      <span className="workout-type-cell">
                        {WORKOUT_ICONS[w.type] || '🏃'} {w.type}
                      </span>
                    </td>
                    <td>{w.duration} min</td>
                    <td>{w.calories} kcal</td>
                    <td>
                      <button className="delete-btn-small" onClick={() => handleDelete(w.id)}>Delete</button>
                    </td>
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
