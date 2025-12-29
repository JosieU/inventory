import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import StartOfDay from './StartOfDay';
import EndOfDay from './EndOfDay';
import Reports from './Reports';
import AdminSettings from './AdminSettings';

function Dashboard({ user, onLogout }) {
  const location = useLocation();

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-content">
          <div className="navbar-brand">Gucunga Ibicuruzwa</div>
          <div className="navbar-links">
            <Link to="/dashboard" className={location.pathname === '/dashboard' ? 'active' : ''}>
              Itangiriro ry'umunsi
            </Link>
            <Link to="/end-of-day" className={location.pathname === '/end-of-day' ? 'active' : ''}>
              Iherezo ry'umunsi
            </Link>
            <Link to="/reports" className={location.pathname === '/reports' ? 'active' : ''}>
              Raporo
            </Link>
            <Link to="/admin" className={location.pathname === '/admin' ? 'active' : ''}>
              Umuyobozi
            </Link>
            <button onClick={onLogout} className="btn btn-secondary" style={{ padding: '8px 16px' }}>
              Sohoka
            </button>
          </div>
        </div>
      </nav>

      <div className="container">
        <Routes>
          <Route path="/dashboard" element={<StartOfDay />} />
          <Route path="/end-of-day" element={<EndOfDay />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/admin" element={<AdminSettings currentUser={user} />} />
          <Route path="/" element={<StartOfDay />} />
        </Routes>
      </div>
    </div>
  );
}

export default Dashboard;

