import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
    { path: '/exercises', label: 'Exercises', icon: '🧘' },
    { path: '/mood-tracker', label: 'Mood Tracker', icon: '❤️' },
    { path: '/community', label: 'Community', icon: '👥' },
    { path: '/reminders', label: 'Reminders', icon: '📅' },
    { path: '/settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <div className="sidebar">
      <ul className="sidebar-nav">
        {navItems.map((item) => (
          <li key={item.path} className="sidebar-nav-item">
            <Link
              to={item.path}
              className={`sidebar-nav-link ${location.pathname === item.path ? 'active' : ''}`}
              aria-label={item.label}
            >
              <span className="sidebar-nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          </li>
        ))}
        <li className="sidebar-nav-item mt-4">
          <button
            onClick={handleLogout}
            className="sidebar-nav-link text-danger w-100 text-start border-0 bg-transparent"
            aria-label="Logout"
            style={{ textDecoration: 'none' }}
          >
            <span className="sidebar-nav-icon">🚪</span>
            Logout
          </button>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;

