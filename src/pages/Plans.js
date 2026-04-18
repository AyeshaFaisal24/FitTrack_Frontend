import React, { useState, useEffect } from 'react';
import GuideCharacter from '../components/GuideCharacter';
import { plansAPI } from '../services/api';

const DIFFICULTY_COLORS = { Beginner: '#22c55e', Intermediate: '#f59e0b', Advanced: '#ef4444' };
const GOAL_ICONS = { 'Weight Loss': '🏃', 'Muscle Gain': '💪', 'Maintain Fitness': '⚖️', 'Endurance': '🚴' };
const DAY_NAMES = { 1: 'Day 1', 2: 'Day 2', 3: 'Day 3', 4: 'Day 4', 5: 'Day 5', 6: 'Day 6', 7: 'Day 7' };

export default function Plans() {
  const [plans, setPlans] = useState([]);
  const [activePlan, setActivePlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(null);
  const [expandedPlan, setExpandedPlan] = useState(null);
  const [filterGoal, setFilterGoal] = useState('All');

  const load = async () => {
    try {
      const [plansRes, activeRes] = await Promise.all([
        plansAPI.getAll(),
        plansAPI.getActive()
      ]);
      setPlans(plansRes.plans);
      setActivePlan(activeRes.plan);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleEnroll = async (planId, planName) => {
    if (!window.confirm(`Start the "${planName}" plan? This will replace your current active plan.`)) return;
    setEnrolling(planId);
    try {
      await plansAPI.enroll(planId);
      await load();
    } catch (err) { alert(err.message || 'Failed to enroll'); }
    finally { setEnrolling(null); }
  };

  const goals = ['All', 'Weight Loss', 'Muscle Gain', 'Maintain Fitness', 'Endurance'];
  const filtered = filterGoal === 'All' ? plans : plans.filter(p => p.goal === filterGoal);

  if (loading) return <div className="loading-screen"><div className="loading-spinner"></div></div>;

  return (
    <div className="page-container">
      <GuideCharacter />
      <div className="page-header">
        <h1>Workout Plans 🏋️</h1>
        <p>Choose a structured training program tailored to your goals</p>
      </div>

      {/* Active Plan Banner */}
      {activePlan && (
        <div className="active-plan-banner">
          <div className="active-plan-info">
            <span className="active-badge">▶ ACTIVE PLAN</span>
            <h3>{activePlan.name}</h3>
            <p>{GOAL_ICONS[activePlan.goal]} {activePlan.goal} • {activePlan.difficulty} • Week {activePlan.current_week} of {activePlan.duration_weeks}</p>
          </div>
          <div className="active-plan-progress">
            <div className="plan-progress-bar">
              <div className="plan-progress-fill"
                style={{ width: `${Math.round((activePlan.current_week / activePlan.duration_weeks) * 100)}%` }}>
              </div>
            </div>
            <span>{Math.round((activePlan.current_week / activePlan.duration_weeks) * 100)}% complete</span>
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="goal-selector">
        <h3>Filter by Goal:</h3>
        <div className="goal-buttons">
          {goals.map(g => (
            <button key={g} className={`goal-btn ${filterGoal === g ? 'active' : ''}`}
              onClick={() => setFilterGoal(g)}>
              {g !== 'All' ? GOAL_ICONS[g] : '🔍'} {g}
            </button>
          ))}
        </div>
      </div>

      {/* Plans Grid */}
      <div className="plans-grid">
        {filtered.map(plan => (
          <div key={plan.id} className={`plan-card ${plan.is_enrolled ? 'plan-active' : ''}`}>
            <div className="plan-card-header">
              <div className="plan-title-row">
                <h3>{plan.name}</h3>
                {plan.is_enrolled && <span className="enrolled-badge">✅ Active</span>}
              </div>
              <div className="plan-meta">
                <span className="difficulty-badge" style={{ background: DIFFICULTY_COLORS[plan.difficulty] + '22', color: DIFFICULTY_COLORS[plan.difficulty], border: `1px solid ${DIFFICULTY_COLORS[plan.difficulty]}` }}>
                  {plan.difficulty}
                </span>
                <span className="plan-goal-tag">{GOAL_ICONS[plan.goal]} {plan.goal}</span>
              </div>
            </div>

            <p className="plan-description">{plan.description}</p>

            <div className="plan-stats-row">
              <div className="plan-stat"><span>📅</span><span>{plan.duration_weeks} weeks</span></div>
              <div className="plan-stat"><span>🏋️</span><span>{plan.days_per_week}x/week</span></div>
              <div className="plan-stat"><span>📝</span><span>{Object.values(plan.exercisesByDay).flat().length} exercises</span></div>
            </div>

            {/* Exercises Accordion */}
            <button className="view-exercises-btn"
              onClick={() => setExpandedPlan(expandedPlan === plan.id ? null : plan.id)}>
              {expandedPlan === plan.id ? '▲ Hide Exercises' : '▼ View Exercises'}
            </button>

            {expandedPlan === plan.id && (
              <div className="exercises-list">
                {Object.entries(plan.exercisesByDay).map(([day, exercises]) => (
                  <div key={day} className="day-exercises">
                    <h4 className="day-label">📅 {DAY_NAMES[day]}</h4>
                    {exercises.map(ex => (
                      <div key={ex.id} className="exercise-item">
                        <span className="ex-name">• {ex.exercise_name}</span>
                        <span className="ex-detail">
                          {ex.sets && ex.reps ? `${ex.sets} sets × ${ex.reps}` : ''}
                          {ex.duration_minutes ? `${ex.duration_minutes} min` : ''}
                          {ex.rest_seconds ? ` | Rest: ${ex.rest_seconds}s` : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}

            <button
              className={`submit-btn ${plan.is_enrolled ? 'enrolled-btn' : ''}`}
              style={{ marginTop: 16 }}
              onClick={() => !plan.is_enrolled && handleEnroll(plan.id, plan.name)}
              disabled={enrolling === plan.id || plan.is_enrolled}
            >
              {enrolling === plan.id ? '⏳ Starting...'
                : plan.is_enrolled ? '✅ Currently Active'
                : '🚀 Start This Plan'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
