import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import './Navbar.css';

function Navbar() {
  const { logout } = useAuth();
  const socketCtx = useSocket();
  const isConnected = socketCtx?.isConnected;
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/dashboard" className="navbar-brand">
          <span className="navbar-logo" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </span>
          <span className="navbar-brand-text">KGHeart</span>
        </Link>

        <nav className="navbar-nav" aria-label="Main navigation">
          <NavLink
            to="/dashboard"
            className={({ isActive }) => `navbar-link ${isActive ? 'is-active' : ''}`}
          >
            Home
          </NavLink>
          <NavLink
            to="/directory"
            className={({ isActive }) => `navbar-link ${isActive ? 'is-active' : ''}`}
          >
            Directory
          </NavLink>
          <NavLink
            to="/chat"
            className={({ isActive }) => `navbar-link ${isActive ? 'is-active' : ''}`}
          >
            Messages
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) => `navbar-link ${isActive ? 'is-active' : ''}`}
          >
            My Profile
          </NavLink>
        </nav>

        <div className="navbar-actions">
          <span
            className={`connection-badge ${isConnected ? 'is-online' : 'is-offline'}`}
            title={isConnected ? 'Real-time chat connected' : 'Real-time chat offline'}
          >
            <span className="connection-dot" />
            <span className="connection-label">{isConnected ? 'Live' : 'Offline'}</span>
          </span>
          <button type="button" onClick={handleLogout} className="btn btn-secondary btn-sm">
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;

