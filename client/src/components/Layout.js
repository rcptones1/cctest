import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <div className="layout">
      <nav className="sidebar">
        <div className="sidebar-header">
          <h2>RE Marketing</h2>
        </div>

        <ul className="sidebar-menu">
          <li className={isActive('/') && location.pathname === '/' ? 'active' : ''}>
            <Link to="/">Dashboard</Link>
          </li>
          <li className={isActive('/contacts') ? 'active' : ''}>
            <Link to="/contacts">Contacts</Link>
          </li>
          <li className={isActive('/templates') ? 'active' : ''}>
            <Link to="/templates">Email Templates</Link>
          </li>
          <li className={isActive('/campaigns') ? 'active' : ''}>
            <Link to="/campaigns">Campaigns</Link>
          </li>
          <li className={isActive('/reports') ? 'active' : ''}>
            <Link to="/reports">Reports</Link>
          </li>
        </ul>

        <div className="sidebar-footer">
          <div className="user-info">
            <strong>{user?.firstName} {user?.lastName}</strong>
            <span>{user?.email}</span>
          </div>
          <button onClick={logout} className="btn btn-secondary">
            Logout
          </button>
        </div>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
