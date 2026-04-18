import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const USER_LINKS = [
  { path: '/dashboard',    label: '📊 Dashboard' },
  { path: '/workouts',     label: '🏋️ Workouts' },
  { path: '/plans',        label: '📋 Plans' },
  { path: '/nutrition',    label: '🍎 Nutrition' },
  { path: '/sleep',        label: '😴 Sleep' },
  { path: '/water',        label: '💧 Water' },
  { path: '/measurements', label: '📏 Measurements' },
  { path: '/profile',      label: '👤 Profile' },
];

const ADMIN_LINKS = [
  { path: '/admin/dashboard', label: '⚙️ Admin Panel' },
  { path: '/profile',         label: '👤 Profile' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = user?.role === 'ADMIN';
  const links = isAdmin ? ADMIN_LINKS : USER_LINKS;

  const handleLogout = () => { logout(); navigate('/'); };
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <span className="logo">🏃‍♂️ FitTrack {isAdmin && <span className="admin-nav-badge">ADMIN</span>}</span>
        </div>
        <button className={`hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          <span></span><span></span><span></span>
        </button>
        <div className={`navbar-menu ${menuOpen ? 'active' : ''}`}>
          {links.map(({ path, label }) => (
            <Link key={path} to={path}
              className={`nav-link ${isActive(path) ? 'active' : ''} ${path.startsWith('/admin') ? 'nav-link--admin' : ''}`}
              onClick={() => setMenuOpen(false)}>
              {label}
            </Link>
          ))}
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </nav>
  );
}