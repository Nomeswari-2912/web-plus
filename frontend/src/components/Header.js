import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, User, Plus, X, UserCircle, Settings, LogOut, ExternalLink } from 'lucide-react';
import './Header.css';

function Header({ activeSection, onSearch, onAddMonitor, onNotifications, onProfile, onNavigate }) {
  const [searchQuery, setSearchQuery] = useState('');

  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Network degradation detected', time: '2 min ago', read: false },
    { id: 2, title: 'New session started', time: '5 min ago', read: false },
    { id: 3, title: 'System update available', time: '1 hour ago', read: true }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfileMenu(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleProfileSelect = (action) => {
    setShowProfileMenu(false);
    onProfile?.(action);
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
    onSearch?.(e.target.value);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onSearch?.(searchQuery);
  };

  const handleNotificationClick = () => {
    setShowNotifications(!showNotifications);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="exact-header">
      {/* Left: Page Title */}
      <div className="header-left">
        <h1 className="page-title">
          {activeSection === 'dashboard' ? 'Dashboard' : 
           activeSection === 'monitor' ? 'Network Monitor' :
           activeSection === 'predictions' ? 'AI Predictions' :
           activeSection === 'actions' ? 'Proactive Actions' :
           activeSection === 'simulator' ? 'Network Simulator' :
           activeSection === 'analytics' ? 'Performance Analytics' :
           activeSection === 'dna' ? 'Network DNA' :
           activeSection === 'digital-twin' ? 'Digital Twin' :
           activeSection === 'survival' ? 'Survival Score' :
           activeSection === 'priority' ? 'Priority Brain' :
           activeSection === 'recovery' ? 'Recovery Intelligence' :
           activeSection === 'settings' ? 'Settings' :
           activeSection === 'help' ? 'Help & Support' :
           'Dashboard'}
        </h1>
      </div>

      {/* Right: Actions */}
      <div className="header-right">
        {/* Search */}
        <form className="search-container" onSubmit={handleSearchSubmit}>
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search sessions, devices..."
            value={searchQuery}
            onChange={handleSearch}
            className="search-input"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setSearchQuery('')}
            >
              <X size={14} />
            </button>
          )}
        </form>

        {/* Add Monitor Button */}
        <button className="add-monitor-btn" onClick={onAddMonitor}>
          <Plus size={16} />
          <span>Add Monitor</span>
        </button>

        {/* Notifications */}
        <div className="notification-container" ref={notifRef}>
          <button
            className="notification-btn wp-icon-btn"
            onClick={handleNotificationClick}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="notification-badge">{unreadCount}</span>
            )}
          </button>

          {showNotifications && (
            <div className="notifications-dropdown">
              <div className="notifications-header">
                <h3>Notifications</h3>
                <button
                  className="mark-all-read"
                  onClick={handleMarkAllRead}
                >
                  Mark all as read
                </button>
              </div>
              <div className="notifications-list">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`notification-item ${notification.read ? 'read' : 'unread'}`}
                  >
                    <div className="notification-content">
                      <p className="notification-title">{notification.title}</p>
                      <span className="notification-time">{notification.time}</span>
                    </div>
                    {!notification.read && <div className="unread-dot"></div>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="profile-container" ref={profileRef} style={{ position: 'relative' }}>
          <button
            className="profile-btn"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
          >
            <div className="avatar">
              <User size={18} />
            </div>
            <div className="profile-info">
              <span className="profile-name">Admin User</span>
              <span className="profile-role">Network Admin</span>
            </div>
          </button>

          {showProfileMenu && (
            <div className="wp-dropdown">
              <button className="wp-dropdown-item" onClick={() => handleProfileSelect('profile')}>
                <UserCircle size={16} /> My Profile
              </button>
              <button className="wp-dropdown-item" onClick={() => handleProfileSelect('settings')}>
                <Settings size={16} /> Settings
              </button>
              <button className="wp-dropdown-item" onClick={() => handleProfileSelect('docs')}>
                <ExternalLink size={16} /> Documentation
              </button>
              <div style={{ height: 1, background: 'var(--border, #292936)', margin: '5px 4px' }} />
              <button className="wp-dropdown-item danger" onClick={() => handleProfileSelect('signout')}>
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
