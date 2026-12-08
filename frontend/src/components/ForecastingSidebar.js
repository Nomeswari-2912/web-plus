import React from 'react';
import {
  Activity,
  Brain,
  TrendingUp,
  Play,
  Settings,
  Zap,
  Eye
} from 'lucide-react';
import './ForecastingSidebar.css';

function ForecastingSidebar({ activeSection, setActiveSection }) {
  const menuItems = [
    { id: 'monitor', label: 'Network Monitor', icon: Activity },
    { id: 'predictions', label: 'AI Predictions', icon: Brain },
    { id: 'forecast', label: 'Performance Forecasts', icon: TrendingUp },
    { id: 'simulator', label: 'Network Simulator', icon: Play },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <aside className="forecasting-sidebar">
      <div className="sidebar-header">
        <div className="logo-container">
          <div className="logo-icon">
            <Eye size={18} />
          </div>
          <div className="logo-text">
            <h1>WebPulse</h1>
            <p>Predictive Intelligence</p>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          
          return (
            <button
              key={item.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setActiveSection(item.id)}
            >
              <Icon size={18} className="nav-icon" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export default ForecastingSidebar;
