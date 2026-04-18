import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthCard({ onClose }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [signupData, setSignupData] = useState({
    name: '', age: '', gender: 'Male', height: '', weight: '',
    email: '', password: '', fitnessGoal: 'Maintain Fitness'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(loginData.email, loginData.password);
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(signupData.email, signupData.password, signupData);
    } catch (err) {
      setError(err.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const flip = () => { setIsFlipped(!isFlipped); setError(''); };

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className={`auth-card-container ${isFlipped ? 'flipped' : ''}`} onClick={(e) => e.stopPropagation()}>

        {/* ── LOGIN SIDE (Front) ── */}
        <div className="auth-card auth-card-front">
          <button className="close-btn" onClick={onClose}>×</button>
          <div className="auth-header">
            <span className="auth-logo">🏃‍♂️</span>
            <h2>Welcome Back</h2>
            <p>Sign in to continue your journey</p>
          </div>
          <form onSubmit={handleLoginSubmit}>
            {error && <div className="error-message">⚠️ {error}</div>}
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={loginData.email}
                onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                required
                placeholder="your@email.com"
                autoComplete="email"
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                required
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? <span className="btn-loading">Logging in...</span> : 'Login'}
            </button>
          </form>
          <p className="switch-text">
            New here? <span onClick={flip} className="link">Create an account</span>
          </p>
        </div>

        {/* ── SIGNUP SIDE (Back) ── */}
        <div className="auth-card auth-card-back">
          <button className="close-btn" onClick={onClose}>×</button>
          <div className="auth-header">
            <span className="auth-logo">✨</span>
            <h2>Create Account</h2>
            <p>Start your fitness journey today</p>
          </div>
          <form onSubmit={handleSignupSubmit}>
            {error && <div className="error-message">⚠️ {error}</div>}
            <div className="form-row">
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" value={signupData.name}
                  onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
                  required placeholder="John Doe" />
              </div>
              <div className="form-group">
                <label>Age</label>
                <input type="number" value={signupData.age}
                  onChange={(e) => setSignupData({ ...signupData, age: e.target.value })}
                  required placeholder="25" min="10" max="100" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Gender</label>
                <select value={signupData.gender}
                  onChange={(e) => setSignupData({ ...signupData, gender: e.target.value })}>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Height (cm)</label>
                <input type="number" value={signupData.height}
                  onChange={(e) => setSignupData({ ...signupData, height: e.target.value })}
                  required placeholder="175" min="100" max="250" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Weight (kg)</label>
                <input type="number" value={signupData.weight}
                  onChange={(e) => setSignupData({ ...signupData, weight: e.target.value })}
                  required placeholder="70" min="30" max="300" />
              </div>
              <div className="form-group">
                <label>Fitness Goal</label>
                <select value={signupData.fitnessGoal}
                  onChange={(e) => setSignupData({ ...signupData, fitnessGoal: e.target.value })}>
                  <option>Weight Loss</option>
                  <option>Muscle Gain</option>
                  <option>Maintain Fitness</option>
                  <option>Endurance</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={signupData.email}
                onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                required placeholder="your@email.com" />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" value={signupData.password}
                onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                required placeholder="••••••••" minLength="6" />
            </div>
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
          <p className="switch-text">
            Already have an account? <span onClick={flip} className="link">Login here</span>
          </p>
        </div>
      </div>
    </div>
  );
}
