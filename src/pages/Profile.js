import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import GuideCharacter from '../components/GuideCharacter';
import { userAPI } from '../services/api';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: user.name, age: user.age, gender: user.gender,
    height: user.height, weight: user.weight, fitnessGoal: user.fitnessGoal
  });

  const getBMICategory = (bmi) => {
    if (!bmi) return { label: 'Unknown', color: '#888' };
    if (bmi < 18.5) return { label: 'Underweight', color: '#3b82f6' };
    if (bmi < 25)   return { label: 'Normal Weight', color: '#22c55e' };
    if (bmi < 30)   return { label: 'Overweight', color: '#f59e0b' };
    return { label: 'Obese', color: '#ef4444' };
  };

  const bmiInfo = getBMICategory(user.bmi);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await userAPI.updateProfile(user.id, formData);
      updateUser(res.user);
      setEditing(false);
    } catch (err) {
      alert(err.message || 'Failed to update profile');
    } finally { setSaving(false); }
  };

  const handleCancel = () => {
    setFormData({ name: user.name, age: user.age, gender: user.gender, height: user.height, weight: user.weight, fitnessGoal: user.fitnessGoal });
    setEditing(false);
  };

  const infoItems = [
    { label: 'Age', value: `${user.age} years`, icon: '🎂' },
    { label: 'Gender', value: user.gender, icon: '👤' },
    { label: 'Height', value: `${user.height} cm`, icon: '📏' },
    { label: 'Weight', value: `${user.weight} kg`, icon: '⚖️' },
    { label: 'BMI', value: user.bmi, icon: '📊' },
    { label: 'Fitness Goal', value: user.fitnessGoal, icon: '🎯' },
  ];

  return (
    <div className="page-container">
      <GuideCharacter />
      <div className="page-header">
        <h1>My Profile</h1>
        <p>Manage your personal information and fitness settings</p>
      </div>

      {/* Top row — avatar + info side by side */}
      <div className="profile-top-row">

        {/* Left: Avatar Card */}
        <div className="profile-avatar-card">
          <div className="avatar-circle">
            {user.gender === 'Male' ? '👨' : user.gender === 'Female' ? '👩' : '🧑'}
          </div>
          <h2 className="profile-name">{user.name}</h2>
          <p className="profile-email">{user.email}</p>
          <div className="bmi-pill" style={{ background: bmiInfo.color + '1a', borderColor: bmiInfo.color + '55', color: bmiInfo.color }}>
            BMI {user.bmi} · {bmiInfo.label}
          </div>
          {!editing && (
            <button className="edit-profile-btn" onClick={() => setEditing(true)}>
              ✏️ Edit Profile
            </button>
          )}
        </div>

        {/* Right: Info / Edit Form */}
        <div className="profile-info-card">
          {!editing ? (
            <>
              <p className="profile-card-label">Personal Details</p>
              <div className="profile-info-grid">
                {infoItems.map(({ label, value, icon }) => (
                  <div key={label} className="profile-info-item">
                    <span className="profile-info-icon">{icon}</span>
                    <div>
                      <span className="info-label">{label}</span>
                      <span className="info-value">{value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <p className="profile-card-label">Edit Profile</p>
              <form onSubmit={handleSubmit} className="profile-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input type="text" value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Age</label>
                    <input type="number" value={formData.age} min="10" max="100"
                      onChange={e => setFormData({ ...formData, age: e.target.value })} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Gender</label>
                    <select value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value })}>
                      <option>Male</option><option>Female</option><option>Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Height (cm)</label>
                    <input type="number" value={formData.height} min="100"
                      onChange={e => setFormData({ ...formData, height: e.target.value })} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Weight (kg)</label>
                    <input type="number" value={formData.weight} min="30"
                      onChange={e => setFormData({ ...formData, weight: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Fitness Goal</label>
                    <select value={formData.fitnessGoal} onChange={e => setFormData({ ...formData, fitnessGoal: e.target.value })}>
                      <option>Weight Loss</option>
                      <option>Muscle Gain</option>
                      <option>Maintain Fitness</option>
                      <option>Endurance</option>
                    </select>
                  </div>
                </div>
                <div className="form-actions">
                  <button type="submit" className="submit-btn" disabled={saving}>
                    {saving ? '⏳ Saving...' : '✅ Update Profile'}
                  </button>
                  <button type="button" className="cancel-btn" onClick={handleCancel}>Cancel</button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Bottom row — stats full width */}
      <div className="profile-stats-card">
        <p className="profile-card-label">🏆 Your Journey</p>
        <div className="journey-stats-grid">
          <div className="journey-stat">
            <span className="journey-stat-icon">🏋️</span>
            <span className="journey-stat-value">{user.totalWorkouts ?? 0}</span>
            <span className="journey-stat-label">Total Workouts</span>
          </div>
          <div className="journey-stat">
            <span className="journey-stat-icon">🔥</span>
            <span className="journey-stat-value">{(user.caloriesBurned ?? 0).toLocaleString()}</span>
            <span className="journey-stat-label">Calories Burned</span>
          </div>
          <div className="journey-stat">
            <span className="journey-stat-icon">🎯</span>
            <span className="journey-stat-value">{user.fitnessGoal ?? '—'}</span>
            <span className="journey-stat-label">Current Goal</span>
          </div>
          <div className="journey-stat">
            <span className="journey-stat-icon">📅</span>
            <span className="journey-stat-value">
              {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Today'}
            </span>
            <span className="journey-stat-label">Member Since</span>
          </div>
        </div>
      </div>

    </div>
  );
}