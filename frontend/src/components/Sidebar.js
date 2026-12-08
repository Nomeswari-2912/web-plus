import React from 'react';
import {
  LayoutDashboard,
  Activity,
  Brain,
  Zap,
  Play,
  BarChart3,
  Dna,
  Copy,
  Shield,
  Cpu,
  RefreshCw,
  Settings,
  HelpCircle,
  Wifi,
  ChevronRight,
  Bell,
  User,
  Search,
  Plus
} from 'lucide-react';
import './Sidebar.css';

function Sidebar({ activeSection, setActiveSection }) {
  const [collapsed, setCollapsed] = React.useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'monitor', label: 'Network Monitor', icon: Activity },
    { id: 'predictions', label: 'AI Predictions', icon: Brain },
    { id: 'actions', label: 'Proactive Actions', icon: Zap },
    { id: 'simulator', label: 'Network Simulator', icon: Play },
    { id: 'analytics', label: 'Performance Analytics', icon: BarChart3 },
    { id: 'dna', label: 'Network DNA', icon: Dna },
    { id: 'digital-twin', label: 'Digital Twin', icon: Copy },
    { id: 'survival', label: 'Survival Score', icon: Shield },
    { id: 'priority', label: 'Priority Brain', icon: Cpu },
    { id: 'recovery', label: 'Recovery Intelligence', icon: RefreshCw }
  ];

  const bottomItems = [
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'help', label: 'Help & Support', icon: HelpCircle }
  ];

  return (
    <aside className={`exact-sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Activity size={24} />
        </div>
        {!collapsed && (
          <div className="logo-text">
            <h1>WebPulse</h1>
            <p>Predictive Network Intelligence</p>
          </div>
        )}
      </div>

      {/* Main Navigation */}
      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          
          return (
            <button
              key={item.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setActiveSection(item.id)}
              title={item.label}
            >
              <div className="nav-icon-wrapper">
                <Icon size={18} />
                {isActive && <div className="active-indicator"></div>}
              </div>
              {!collapsed && <span className="nav-label">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="sidebar-bottom">
        {/* Bottom Nav Items */}
        <nav className="sidebar-bottom-nav">
          {bottomItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            
            return (
              <button
                key={item.id}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setActiveSection(item.id)}
                title={item.label}
              >
                <div className="nav-icon-wrapper">
                  <Icon size={18} />
                  {isActive && <div className="active-indicator"></div>}
                </div>
                {!collapsed && <span className="nav-label">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Network Mode Card */}
        {!collapsed && (
          <div className="network-mode-card">
            <div className="mode-icon">
              <Wifi size={20} />
            </div>
            <div className="mode-info">
              <h3>Predictive Mode</h3>
              <p>Intelligent Monitoring</p>
            </div>
            <ChevronRight size={16} className="mode-arrow" />
          </div>
        )}
      </div>

      {/* Collapse Toggle */}
      <button className="collapse-toggle" onClick={() => setCollapsed(!collapsed)}>
        <ChevronRight size={16} className={collapsed ? '' : 'rotate-180'} />
      </button>
    </aside>
  );
}

export default Sidebar;
