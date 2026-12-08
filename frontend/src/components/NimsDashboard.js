import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Network,
  Server,
  Wifi,
  AlertTriangle,
  Search,
  FileText,
  Bot,
  Cpu,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  Plus,
  CheckCircle,
  XCircle,
  AlertCircle,
  Bell,
  Zap,
  TrendingUp,
  Monitor
} from 'lucide-react';
import './NimsDashboard.css';

function NimsDashboard() {
  const [currentTime, setCurrentTime] = useState('');
  const [activeMenu, setActiveMenu] = useState('NOC Overview');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { hour12: true }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const menuItems = [
    { name: 'NOC Overview', icon: LayoutDashboard },
    { name: 'Topology', icon: Network },
    { name: 'Server Fleet', icon: Server },
    { name: 'Network Fleet', icon: Wifi },
    { name: 'Alerts', icon: AlertTriangle },
    { name: 'Log Search', icon: Search },
    { name: 'Incidents', icon: FileText },
    { name: 'AI Assistant', icon: Bot },
    { name: 'Capacity', icon: Cpu },
    { name: 'Reports', icon: BarChart3 },
    { name: 'Settings', icon: Settings }
  ];

  const devices = [
    { name: 'access-sw-01', ip: '192.168.1.1', type: 'Switch', cpu: 45, memory: 30 },
    { name: 'app-srv-01', ip: '192.168.1.2', type: 'Server', cpu: 67, memory: 55 },
    { name: 'app-srv-03', ip: '192.168.1.3', type: 'Server', cpu: 72, memory: 60 },
    { name: 'db-srv-01', ip: '192.168.1.4', type: 'Database', cpu: 85, memory: 78 },
    { name: 'access-sw-02', ip: '192.168.1.5', type: 'Switch', cpu: 38, memory: 25 },
    { name: 'app-srv-02', ip: '192.168.1.6', type: 'Server', cpu: 55, memory: 48 },
    { name: 'backup-01', ip: '192.168.1.7', type: 'Backup', cpu: 22, memory: 15 },
    { name: 'db-srv-02', ip: '192.168.1.8', type: 'Database', cpu: 78, memory: 70 }
  ];

  const CircularProgress = ({ value, color, size = 80 }) => {
    const radius = size / 2 - 8;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / 100) * circumference;

    return (
      <div className="circular-progress" style={{ width: size, height: size }}>
        <svg width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#1a2332"
            strokeWidth="8"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
          />
        </svg>
        <div className="progress-value" style={{ color }}>
          {value.toFixed(1)}%
        </div>
      </div>
    );
  };

  return (
    <div className="nims-dashboard">
      {/* Sidebar */}
      <aside className="nims-sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <div className="logo-icon">
              <Network size={24} />
            </div>
            <span className="logo-text">NEXVANTA NIMS</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-item ${activeMenu === item.name ? 'active' : ''}`}
                onClick={() => setActiveMenu(item.name)}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="system-status">
            <div className="status-dot online"></div>
            <span>SYSTEM OPTIMAL</span>
          </div>
          <div className="sidebar-actions">
            <button className="sidebar-action">
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
            <button className="sidebar-action">
              <ChevronLeft size={16} />
              <span>Collapse</span>
            </button>
          </div>
          <div className="version-info">NIMS NOC v2.0.0</div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="nims-main">
        {/* Header */}
        <header className="nims-header">
          <div className="header-left">
            <h1 className="header-title">OPERATIONAL INTELLIGENCE ENGINE</h1>
            <h2 className="header-subtitle">NOC OVERVIEW</h2>
          </div>
          <div className="header-right">
            <div className="telemetry">
              <div className="telemetry-dot animate-pulse"></div>
              <span>LIVE TELEMETRY {currentTime}</span>
            </div>
            <button className="btn-add-device">
              <Plus size={16} />
              ADD DEVICE
            </button>
          </div>
        </header>

        {/* Summary Cards */}
        <div className="summary-cards">
          <div className="summary-card devices-up">
            <div className="card-icon green">
              <CheckCircle size={24} />
            </div>
            <div className="card-content">
              <div className="card-label">DEVICES UP</div>
              <div className="card-value">30/30</div>
            </div>
          </div>

          <div className="summary-card devices-down">
            <div className="card-icon red">
              <XCircle size={24} />
            </div>
            <div className="card-content">
              <div className="card-label">DEVICES DOWN</div>
              <div className="card-value">0/30</div>
            </div>
          </div>

          <div className="summary-card degraded">
            <div className="card-icon yellow">
              <AlertCircle size={24} />
            </div>
            <div className="card-content">
              <div className="card-label">DEGRADED</div>
              <div className="card-value">0/30</div>
            </div>
          </div>

          <div className="summary-card alerts">
            <div className="card-icon yellow">
              <Bell size={24} />
            </div>
            <div className="card-content">
              <div className="card-label">ACTIVE ALERTS</div>
              <div className="card-value">4</div>
            </div>
          </div>

          <div className="summary-card critical">
            <div className="card-icon red">
              <Zap size={24} />
            </div>
            <div className="card-content">
              <div className="card-label">CRITICAL ALERTS</div>
              <div className="card-value">2</div>
            </div>
          </div>

          <div className="summary-card incidents">
            <div className="card-icon blue">
              <TrendingUp size={24} />
            </div>
            <div className="card-content">
              <div className="card-label">OPEN INCIDENTS</div>
              <div className="card-value">3</div>
            </div>
          </div>
        </div>

        {/* Health Metrics & Forecast */}
        <div className="metrics-section">
          <div className="health-metrics">
            <h3 className="section-title">HEALTH METRICS</h3>
            <div className="metrics-grid">
              <div className="metric-item">
                <CircularProgress value={100} color="#10b981" />
                <span className="metric-label">Network Health</span>
              </div>
              <div className="metric-item">
                <CircularProgress value={66} color="#ef4444" />
                <span className="metric-label">CPU Utilization</span>
              </div>
              <div className="metric-item">
                <CircularProgress value={55} color="#ef4444" />
                <span className="metric-label">Memory Usage</span>
              </div>
              <div className="metric-item">
                <CircularProgress value={21} color="#ef4444" />
                <span className="metric-label">Disk Health</span>
              </div>
            </div>
          </div>

          <div className="system-forecast">
            <h3 className="section-title">SYSTEM FORECAST</h3>
            <div className="forecast-content">
              <p className="forecast-text">
                Infrastructure reliability is <span className="highlight-red">21.0% AT RISK</span>.{' '}
                <span className="highlight-yellow">4 alerts</span> and <span className="highlight-blue">3 incidents</span> are rising.
              </p>
              <div className="forecast-stats">
                <div className="forecast-stat">
                  <span className="stat-label">DEVICES</span>
                  <span className="stat-value">30</span>
                </div>
              </div>
              <button className="btn-view-predictions">
                VIEW AI PREDICTIONS
              </button>
            </div>
          </div>
        </div>

        {/* Inventory & Topo Map */}
        <div className="bottom-section">
          <div className="infrastructure-inventory">
            <div className="inventory-header">
              <h3 className="section-title">INFRASTRUCTURE INVENTORY</h3>
              <span className="device-count">30 NODES REGISTERED</span>
              <button className="btn-add-node">
                <Plus size={14} />
                ADD NODE
              </button>
            </div>
            <div className="device-list">
              {devices.map((device, index) => (
                <div key={index} className="device-item">
                  <div className="device-icon">
                    <Monitor size={16} />
                  </div>
                  <div className="device-info">
                    <div className="device-name">{device.name}</div>
                    <div className="device-ip">{device.ip}</div>
                  </div>
                  <div className="device-type">{device.type}</div>
                  <div className="device-metrics">
                    <div className="metric-bar">
                      <div className="metric-label">CPU</div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${device.cpu}%`, backgroundColor: device.cpu > 70 ? '#ef4444' : '#10b981' }}></div>
                      </div>
                    </div>
                    <div className="metric-bar">
                      <div className="metric-label">MEM</div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${device.memory}%`, backgroundColor: device.memory > 70 ? '#ef4444' : '#10b981' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="infrastructure-topo">
            <div className="topo-header">
              <h3 className="section-title">INFRASTRUCTURE TOPO-MAP</h3>
              <button className="btn-live-mapping">LIVE MAPPING</button>
            </div>
            <div className="topo-map">
              <svg viewBox="0 0 600 300" className="topo-svg">
                {/* Connection lines */}
                <line x1="100" y1="150" x2="200" y2="100" stroke="#3b82f6" strokeWidth="2" />
                <line x1="100" y1="150" x2="200" y2="200" stroke="#3b82f6" strokeWidth="2" />
                <line x1="200" y1="100" x2="300" y2="100" stroke="#3b82f6" strokeWidth="2" />
                <line x1="200" y1="200" x2="300" y2="200" stroke="#3b82f6" strokeWidth="2" />
                <line x1="300" y1="100" x2="400" y2="150" stroke="#3b82f6" strokeWidth="2" />
                <line x1="300" y1="200" x2="400" y2="150" stroke="#3b82f6" strokeWidth="2" />
                <line x1="400" y1="150" x2="500" y2="100" stroke="#ef4444" strokeWidth="2" />
                <line x1="400" y1="150" x2="500" y2="200" stroke="#3b82f6" strokeWidth="2" />

                {/* Nodes */}
                <circle cx="100" cy="150" r="20" fill="#1a2332" stroke="#10b981" strokeWidth="3" />
                <circle cx="200" cy="100" r="15" fill="#1a2332" stroke="#3b82f6" strokeWidth="2" />
                <circle cx="200" cy="200" r="15" fill="#1a2332" stroke="#3b82f6" strokeWidth="2" />
                <circle cx="300" cy="100" r="15" fill="#1a2332" stroke="#3b82f6" strokeWidth="2" />
                <circle cx="300" cy="200" r="15" fill="#1a2332" stroke="#f59e0b" strokeWidth="2" />
                <circle cx="400" cy="150" r="18" fill="#1a2332" stroke="#3b82f6" strokeWidth="2" />
                <circle cx="500" cy="100" r="15" fill="#1a2332" stroke="#ef4444" strokeWidth="3" />
                <circle cx="500" cy="200" r="15" fill="#1a2332" stroke="#10b981" strokeWidth="2" />
              </svg>
            </div>
            <div className="topo-legend">
              <div className="legend-item">
                <div className="legend-dot blue"></div>
                <span>Switch / Analyzer</span>
              </div>
              <div className="legend-item">
                <div className="legend-dot cyan"></div>
                <span>ACCESS POINT</span>
              </div>
              <div className="legend-item">
                <div className="legend-dot green"></div>
                <span>Active</span>
              </div>
              <div className="legend-item">
                <div className="legend-dot yellow"></div>
                <span>Normal</span>
              </div>
              <div className="legend-item">
                <div className="legend-dot red"></div>
                <span>High Utilization</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default NimsDashboard;
