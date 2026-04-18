import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GuideCharacter from '../components/GuideCharacter';
import { nutritionAPI } from '../services/api';

const GOALS = ['Weight Loss', 'Muscle Gain', 'Maintain Fitness', 'Endurance'];
const GOAL_ICONS = { 'Weight Loss': '🏃', 'Muscle Gain': '💪', 'Maintain Fitness': '⚖️', 'Endurance': '🚴' };
const MEAL_ICONS = { breakfast: '🌅', lunch: '☀️', dinner: '🌙' };
const MEAL_LABELS = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner' };

export default function Nutrition() {
  const { user } = useAuth();
  const [selectedGoal, setSelectedGoal] = useState(user.fitnessGoal || 'Maintain Fitness');
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadPlan = async (goal) => {
    setLoading(true);
    try {
      const res = await nutritionAPI.getNutritionPlan(goal);
      setPlan(res.plan);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadPlan(selectedGoal); }, [selectedGoal]);

  const totalCalories = plan
    ? Object.values(plan).reduce((sum, meal) => sum + (meal.calories || 0), 0)
    : 0;

  return (
    <div className="page-container">
      <GuideCharacter />

      <div className="page-header">
        <h1>Nutrition Plans 🍎</h1>
        <p>Personalized meal recommendations for your fitness goals</p>
      </div>

      {/* Goal Selector */}
      <div className="goal-selector">
        <h3>Select Your Goal:</h3>
        <div className="goal-buttons">
          {GOALS.map(goal => (
            <button
              key={goal}
              className={`goal-btn ${selectedGoal === goal ? 'active' : ''}`}
              onClick={() => setSelectedGoal(goal)}
            >
              {GOAL_ICONS[goal]} {goal}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading-screen"><div className="loading-spinner"></div></div>
      ) : (
        <div className="nutrition-plan">
          <div className="plan-header">
            <h2>Your {selectedGoal} Meal Plan</h2>
            {totalCalories > 0 && (
              <div className="total-cal-badge">
                🔥 {totalCalories} total calories/day
              </div>
            )}
          </div>

          <div className="meal-cards">
            {plan && ['breakfast', 'lunch', 'dinner'].map(mealType => {
              const meal = plan[mealType];
              if (!meal) return null;
              return (
                <div key={mealType} className="meal-card">
                  <div className="meal-icon-wrap">
                    <span className="meal-icon">{MEAL_ICONS[mealType]}</span>
                    <h3>{MEAL_LABELS[mealType]}</h3>
                  </div>
                  <h4 className="meal-name">{meal.meal}</h4>
                  <div className="meal-details">
                    {[
                      { label: 'Calories', value: meal.calories, unit: 'kcal' },
                      { label: 'Protein', value: meal.protein, unit: '' },
                      { label: 'Carbs', value: meal.carbs, unit: '' },
                      { label: 'Fats', value: meal.fats, unit: '' }
                    ].map(({ label, value, unit }) => (
                      <div key={label} className="macro">
                        <span className="macro-label">{label}</span>
                        <span className="macro-value">{value}{unit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="nutrition-tips">
            <h3>💡 Nutrition Tips for {selectedGoal}</h3>
            <ul>
              <li>Stay hydrated — drink at least 8 glasses of water daily 💧</li>
              <li>Eat balanced meals with protein, complex carbs, and healthy fats</li>
              <li>Avoid ultra-processed foods and added sugars</li>
              <li>Plan your meals ahead to stay consistent with your goals</li>
              {selectedGoal === 'Muscle Gain' && <li>Eat within 30 minutes post-workout to maximize muscle recovery 🏋️</li>}
              {selectedGoal === 'Weight Loss' && <li>Create a moderate calorie deficit — not too extreme! 🎯</li>}
              {selectedGoal === 'Endurance' && <li>Prioritize complex carbs for sustained energy during long sessions 🚴</li>}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
