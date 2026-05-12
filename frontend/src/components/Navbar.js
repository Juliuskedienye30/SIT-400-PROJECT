import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
//import './Navbar.css';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  const getDashboardLink = () => {
    if (!user) return '/dashboard';
    if (user.role === 'guide') return '/dashboard/guide';
    if (user.role === 'traveler') return '/dashboard/traveler';
    if (user.role === 'admin') return '/admin';
    return '/dashboard';
  };

  const getDashboardLabel = () => {
    if (!user) return 'Dashboard';
    if (user.role === 'guide') return 'My Tours';
    if (user.role === 'traveler') return 'My Trips';
    if (user.role === 'admin') return 'Admin Panel';
    return 'Dashboard';
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">✦</span>
          <span className="brand-text">Travel<em>Hub</em></span>
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/listings" className={`nav-link ${isActive('/listings') ? 'active' : ''}`}>
            Explore
          </Link>
          {isAuthenticated && (
            <Link to={getDashboardLink()} className={`nav-link ${isActive(getDashboardLink()) ? 'active' : ''}`}>
              {getDashboardLabel()}
            </Link>
          )}
        </div>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <div className="user-menu">
              <div className="user-avatar" title={user?.name}>
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div className="user-dropdown">
                <div className="user-info">
                  <strong>{user?.name}</strong>
                  <span className="user-role">{user?.role === 'guide' ? '🎯 Tour Guide' : user?.role === 'traveler' ? '🧳 Traveler' : '🛡️ Admin'}</span>
                </div>
                <hr />
                <Link to={getDashboardLink()}>Go to Dashboard</Link>
                {user?.role === 'guide' && user?.verification && !user?.is_verified && (
                  <Link to="/verify" style={{ color: '#ff6b6b' }}>⚠️ Complete Verification</Link>
                )}
                <button onClick={handleLogout} className="logout-btn">Sign Out</button>
              </div>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">Log in</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}
        </div>

        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          <span /><span /><span />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;