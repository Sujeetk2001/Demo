import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/api';
import {
  MdDashboard, MdAssignment, MdViewKanban, MdCalendarMonth,
  MdPeople, MdGroup, MdBarChart, MdNotifications, MdSettings,
  MdSecurity, MdHistory, MdSearch, MdMenuOpen, MdMenu,
  MdLogout, MdPerson, MdClose, MdTask
} from 'react-icons/md';

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [theme, setTheme] = useState(user?.theme || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const { data } = await API.get('/notifications?isRead=false&limit=1');
        setUnreadCount(data.unreadCount || 0);
      } catch {}
    };
    fetchUnread();

    const handler = () => fetchUnread();
    window.addEventListener('new_notification', handler);
    return () => window.removeEventListener('new_notification', handler);
  }, []);

  const handleLogout = async () => { await logout(); navigate('/login'); };

  const navItems = [
    { icon: <MdDashboard />, label: 'Dashboard', to: '/dashboard', roles: ['user', 'admin', 'superadmin'] },
    { icon: <MdAssignment />, label: 'My Tasks', to: '/tasks', roles: ['user', 'admin', 'superadmin'] },
    { icon: <MdViewKanban />, label: 'Kanban Board', to: '/tasks/kanban', roles: ['user', 'admin', 'superadmin'] },
    { icon: <MdCalendarMonth />, label: 'Calendar', to: '/tasks/calendar', roles: ['user', 'admin', 'superadmin'] },
    { icon: <MdGroup />, label: 'Teams', to: '/teams', roles: ['user', 'admin', 'superadmin'] },
    { icon: <MdNotifications />, label: 'Notifications', to: '/notifications', roles: ['user', 'admin', 'superadmin'], badge: unreadCount },
    { divider: true, label: 'Administration', roles: ['admin', 'superadmin'] },
    { icon: <MdPeople />, label: 'Users', to: '/users', roles: ['admin', 'superadmin'] },
    { icon: <MdBarChart />, label: 'Reports', to: '/reports', roles: ['admin', 'superadmin'] },
    { divider: true, label: 'Super Admin', roles: ['superadmin'] },
    { icon: <MdHistory />, label: 'Audit Logs', to: '/audit-logs', roles: ['superadmin'] },
    { icon: <MdSecurity />, label: 'System Settings', to: '/system-settings', roles: ['superadmin'] },
  ];

  const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div className="layout">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon"><MdTask /></div>
          <span className="brand-name">TaskFlow</span>
          <button className="nav-item" style={{ marginLeft: 'auto', padding: '6px', display: 'none' }} onClick={() => setSidebarOpen(false)}>
            <MdClose />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item, idx) => {
            if (!item.roles.includes(user?.role)) return null;
            if (item.divider) return (
              <div key={idx} className="nav-section">
                <div className="nav-section-label">{item.label}</div>
              </div>
            );
            return (
              <NavLink
                key={idx}
                to={item.to}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
                {item.badge > 0 && <span className="nav-badge">{item.badge > 99 ? '99+' : item.badge}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user" onClick={() => navigate('/settings/profile')}>
            {user?.avatar
              ? <img src={`http://localhost:5000${user.avatar}`} alt={user.name} className="avatar" />
              : <div className="avatar" style={{ background: '#4f46e5' }}>{getInitials(user?.name)}</div>
            }
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content">
        <header className="topbar">
          <button className="topbar-btn" onClick={() => setSidebarOpen(true)} style={{ display: 'none' }}>
            <MdMenu />
          </button>

          <div className="topbar-search">
            <MdSearch className="search-icon" />
            <input placeholder="Search tasks, users..." />
          </div>

          <div className="topbar-actions">
            <button className="topbar-btn" onClick={() => { const t = theme === 'light' ? 'dark' : 'light'; setTheme(t); }}>
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <button className="topbar-btn" onClick={() => navigate('/notifications')}>
              <MdNotifications />
              {unreadCount > 0 && <span className="badge" />}
            </button>
            {user?.avatar
              ? <img src={`http://localhost:5000${user.avatar}`} alt={user.name} className="topbar-avatar" onClick={() => navigate('/settings/profile')} />
              : <div className="avatar" style={{ background: '#4f46e5', cursor: 'pointer' }} onClick={() => navigate('/settings/profile')}>{getInitials(user?.name)}</div>
            }
            <button className="btn btn-ghost btn-sm" onClick={handleLogout} title="Logout">
              <MdLogout />
            </button>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
