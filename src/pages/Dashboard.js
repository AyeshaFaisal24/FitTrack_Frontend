import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import SummaryCard from '../components/SummaryCard';
import GuideCharacter from '../components/GuideCharacter';
import { userAPI, activityAPI } from '../services/api';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, actRes] = await Promise.all([
          userAPI.getUserStats(user.id),
          activityAPI.getRecentActivity()
        ]);
        setStats(statsRes.stats);
        setActivities(actRes.activities);
      } catch (err) {
        console.error('Dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user.id]);

  // Build weekly calories chart data (fill missing days with 0)
  const buildWeeklyData = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    // const today = new Date();
    const dayMap = {};
    (stats?.weeklyCalories || []).forEach(row => {
      dayMap[row.day?.slice(0, 3)] = parseInt(row.calories);
    });
    const maxCal = Math.max(...Object.values(dayMap), 1);
    return days.map(d => ({ day: d, calories: dayMap[d] || 0, pct: Math.round(((dayMap[d] || 0) / maxCal) * 90) }));
  };

  // Weight chart
  const buildWeightData = () => {
    const history = stats?.weightHistory || [];
    if (history.length < 2) return null;
    const max = Math.max(...history.map(h => h.weight));
    const min = Math.min(...history.map(h => h.weight));
    const range = max - min || 1;
    return history.slice(-6).map((h, i) => ({
      ...h,
      pct: 85 - Math.round(((h.weight - min) / range) * 70)
    }));
  };

  const activityIcons = { workout: '🏃‍♂️', weight: '⚖️', nutrition: '🍎', profile: '👤' };

  if (loading) return (
    <div className="loading-screen">
      <div className="loading-spinner"></div>
      <p>Loading your dashboard...</p>
    </div>
  );

  const weeklyData = buildWeeklyData();
  const weightData = buildWeightData();

  return (
    <div className="page-container">
      <GuideCharacter />

      <div className="page-header">
        <h1>Welcome back, {user.name}! 👋</h1>
        <p>Here's your fitness overview for today</p>
      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        <SummaryCard title="Current Weight" value={stats?.currentWeight} unit="kg" icon="⚖️" />
        <SummaryCard title="BMI" value={stats?.bmi} unit="" icon="📊" />
        <SummaryCard title="Total Workouts" value={stats?.totalWorkouts} unit="" icon="💪" />
        <SummaryCard title="Calories Burned" value={stats?.caloriesBurned?.toLocaleString()} unit="kcal" icon="🔥" />
      </div>

      {/* Charts */}
      <div className="dashboard-content">
        <div className="dashboard-section">
          <h2>📈 Progress Charts</h2>
          <div className="charts-grid">

            {/* Weight Progress Chart */}
            <div className="chart-card">
              <h3>Weight Progress</h3>
              {weightData ? (
                <div className="chart-area weight-chart">
                  <svg viewBox="0 0 300 120" className="line-svg">
                    <defs>
                      <linearGradient id="wGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#5a8a6a" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#5a8a6a" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <polyline
                      points={weightData.map((d, i) => `${(i / (weightData.length - 1)) * 280 + 10},${d.pct}`).join(' ')}
                      fill="none" stroke="#5a8a6a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                    />
                    {weightData.map((d, i) => (
                      <circle key={i} cx={(i / (weightData.length - 1)) * 280 + 10} cy={d.pct} r="4" fill="#5a8a6a" />
                    ))}
                  </svg>
                  <p className="chart-label">Last {weightData.length} records</p>
                </div>
              ) : (
                <div className="chart-empty">
                  <span>📊</span>
                  <p>Log more weight updates to see your progress chart</p>
                </div>
              )}
            </div>

            {/* Weekly Calories Bar Chart */}
            <div className="chart-card">
              <h3>Weekly Calories</h3>
              <div className="chart-bars">
                {weeklyData.map(({ day, calories, pct }) => (
                  <div key={day} className="bar-column">
                    <span className="bar-value">{calories > 0 ? calories : ''}</span>
                    <div className="bar-wrapper">
                      <div className="bar" style={{ height: `${Math.max(pct, 4)}%` }}></div>
                    </div>
                    <span className="bar-label">{day}</span>
                  </div>
                ))}
              </div>
              <p className="chart-label">Calories burned this week</p>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="dashboard-section">
          <h2>⚡ Recent Activity</h2>
          <div className="activity-list">
            {activities.length === 0 ? (
              <div className="empty-state">
                <p>No recent activity. Start logging workouts to see your history! 🏋️</p>
              </div>
            ) : (
              activities.map((activity) => (
                <div key={activity.id} className="activity-item">
                  <div className="activity-icon-wrap">
                    {activityIcons[activity.type] || '📝'}
                  </div>
                  <div className="activity-details">
                    <p className="activity-description">{activity.description}</p>
                    <p className="activity-date">{new Date(activity.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
