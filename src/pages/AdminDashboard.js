import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  useEffect(() => { loadOverview(); }, []);
  useEffect(() => {
    if (tab === 'users') loadUsers();
    if (tab === 'workouts') loadWorkouts();
  }, [tab]);

  const loadOverview = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getDashboard();
      if (res.success) setStats(res.stats);
    } catch (e) { setMsg('Failed to load dashboard.'); }
    finally { setLoading(false); }
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getAllUsers();
      if (res.success) setUsers(res.users);
    } catch (e) { setMsg('Failed to load users.'); }
    finally { setLoading(false); }
  };

  const loadWorkouts = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getAllWorkouts();
      if (res.success) setWorkouts(res.workouts);
    } catch (e) { setMsg('Failed to load workouts.'); }
    finally { setLoading(false); }
  };

  const handleRoleChange = async (userId, newRole) => {
    if (!window.confirm(`Change this user's role to ${newRole}?`)) return;
    try {
      await adminAPI.updateUserRole(userId, newRole);
      setMsg(`Role updated to ${newRole}.`);
      loadUsers();
    } catch (e) { setMsg('Failed to update role.'); }
  };

  const handleDeleteUser = async (userId, name) => {
    if (!window.confirm(`Permanently delete user "${name}"? This cannot be undone.`)) return;
    try {
      await adminAPI.deleteUser(userId);
      setMsg(`User "${name}" deleted.`);
      loadUsers();
    } catch (e) { setMsg(e.message || 'Failed to delete user.'); }
  };

  const handleDeleteWorkout = async (workoutId) => {
    if (!window.confirm('Delete this workout record?')) return;
    try {
      await adminAPI.deleteWorkout(workoutId);
      setMsg('Workout deleted.');
      loadWorkouts();
    } catch (e) { setMsg('Failed to delete workout.'); }
  };

  const tabs = ['overview', 'users', 'workouts'];

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <h1>⚙️ Admin Dashboard</h1>
        <p>System management — logged in as <strong>{user?.name}</strong></p>
      </div>

      {msg && (
        <div className="admin-msg" onClick={() => setMsg('')}>
          {msg} <span style={{ marginLeft: 8, opacity: 0.6, fontSize: '0.8rem' }}>click to dismiss</span>
        </div>
      )}

      {/* Tab nav */}
      <div className="admin-tabs">
        {tabs.map(t => (
          <button key={t} className={`admin-tab ${tab === t ? 'admin-tab--active' : ''}`}
            onClick={() => setTab(t)}>
            {t === 'overview' ? '📊 Overview' : t === 'users' ? '👥 Users' : '💪 Workouts'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="empty-state"><span className="empty-icon">⏳</span><p>Loading...</p></div>
      ) : (
        <>
          {/* ── Overview tab ── */}
          {tab === 'overview' && stats && (
            <div className="admin-overview">
              <div className="summary-grid">
                <div className="summary-card">
                  <span className="card-icon">👥</span>
                  <div><div className="card-title">Total Users</div><div className="card-value">{stats.totalUsers}</div></div>
                </div>
                <div className="summary-card">
                  <span className="card-icon">💪</span>
                  <div><div className="card-title">Total Workouts</div><div className="card-value">{stats.totalWorkouts}</div></div>
                </div>
                <div className="summary-card">
                  <span className="card-icon">🏆</span>
                  <div><div className="card-title">Top Workout</div><div className="card-value" style={{fontSize:'1rem'}}>{stats.popularWorkouts[0]?.workout_type || '—'}</div></div>
                </div>
                <div className="summary-card">
                  <span className="card-icon">🆕</span>
                  <div><div className="card-title">Newest User</div><div className="card-value" style={{fontSize:'1rem'}}>{stats.recentUsers[0]?.name || '—'}</div></div>
                </div>
              </div>

              <div className="charts-grid" style={{ marginTop: 24 }}>
                {/* Popular workouts */}
                <div className="dashboard-section">
                  <h2>Most Popular Workouts</h2>
                  {stats.popularWorkouts.length === 0
                    ? <div className="empty-state"><span className="empty-icon">📊</span><p>No data yet.</p></div>
                    : stats.popularWorkouts.map((w, i) => (
                      <div key={i} className="activity-item" style={{ marginBottom: 8 }}>
                        <span className="activity-icon-wrap">🏅</span>
                        <div>
                          <div className="activity-description">{w.workout_type}</div>
                          <div className="activity-date">{w.count} sessions logged</div>
                        </div>
                      </div>
                    ))
                  }
                </div>

                {/* Recent signups */}
                <div className="dashboard-section">
                  <h2>Recent Signups</h2>
                  {stats.recentUsers.map((u, i) => (
                    <div key={i} className="activity-item" style={{ marginBottom: 8 }}>
                      <span className="activity-icon-wrap">{u.role_name === 'ADMIN' ? '🔑' : '👤'}</span>
                      <div>
                        <div className="activity-description">{u.name}</div>
                        <div className="activity-date">{u.email} · {u.role_name} · {new Date(u.created_at).toLocaleDateString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Users tab ── */}
          {tab === 'users' && (
            <div className="dashboard-section">
              <h2>All Users ({users.length})</h2>
              <div className="workout-table-container">
                <table className="workout-table">
                  <thead>
                    <tr>
                      <th>Name</th><th>Email</th><th>Role</th>
                      <th>Workouts</th><th>BMI</th><th>Joined</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id}>
                        <td>{u.name}</td>
                        <td style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>{u.email}</td>
                        <td>
                          <span className={`admin-role-badge ${u.role_name === 'ADMIN' ? 'admin-role-badge--admin' : ''}`}>
                            {u.role_name === 'ADMIN' ? '🔑 ADMIN' : '👤 USER'}
                          </span>
                        </td>
                        <td>{u.total_workouts || 0}</td>
                        <td>{u.bmi ? parseFloat(u.bmi).toFixed(1) : '—'}</td>
                        <td style={{ fontSize: '0.82rem' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {u.role_name === 'USER'
                              ? <button className="admin-action-btn admin-action-btn--promote"
                                  onClick={() => handleRoleChange(u.id, 'ADMIN')}>↑ Make Admin</button>
                              : <button className="admin-action-btn"
                                  onClick={() => handleRoleChange(u.id, 'USER')}>↓ Demote</button>
                            }
                            <button className="delete-btn-small"
                              onClick={() => handleDeleteUser(u.id, u.name)}>🗑 Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── Workouts tab ── */}
          {tab === 'workouts' && (
            <div className="dashboard-section">
              <h2>All Workout Records ({workouts.length})</h2>
              <div className="workout-table-container">
                <table className="workout-table">
                  <thead>
                    <tr>
                      <th>User</th><th>Type</th><th>Duration</th>
                      <th>Calories</th><th>Date</th><th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workouts.map(w => (
                      <tr key={w.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{w.user_name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{w.user_email}</div>
                        </td>
                        <td>{w.workout_type}</td>
                        <td>{w.duration_minutes} min</td>
                        <td>{w.calories_burned ? Math.round(w.calories_burned) : '—'}</td>
                        <td style={{ fontSize: '0.82rem' }}>{new Date(w.workout_date).toLocaleDateString()}</td>
                        <td>
                          <button className="delete-btn-small"
                            onClick={() => handleDeleteWorkout(w.id)}>🗑 Delete</button>
                        </td>
                      </tr>
                    ))}
                    {workouts.length === 0 && (
                      <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-light)' }}>No workouts found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
