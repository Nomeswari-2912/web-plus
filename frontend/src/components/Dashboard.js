import React, { useState, useEffect } from 'react';
import {
  Activity,
  Download,
  Signal,
  Brain,
  MoreVertical,
  Search,
  TrendingUp,
  TrendingDown,
  Shield
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import './Dashboard.css';

function Dashboard({ sessionId, sessionData, globalSearch, onNavigate }) {
  const [loading, setLoading] = useState(true);
  const [openCardMenu, setOpenCardMenu] = useState(null);
  const [openRowMenu, setOpenRowMenu] = useState(null);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [healthFilter, setHealthFilter] = useState('All');
  const [predictionFilter, setPredictionFilter] = useState('All');
  const [showInsightsModal, setShowInsightsModal] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [configInterval, setConfigInterval] = useState('30');
  const [detailSession, setDetailSession] = useState(null);
  const [toast, setToast] = useState(null);
  const [metrics, setMetrics] = useState({
    latency: 42,
    downloadSpeed: 18.6,
    packetLoss: 0.8,
    predictionAccuracy: 92,
    healthScore: 92
  });
  const [healthData, setHealthData] = useState([
    { name: 'Excellent', value: 70, color: '#4ADE80' },
    { name: 'Moderate', value: 20, color: '#FACC15' },
    { name: 'Critical', value: 10, color: '#F87171' }
  ]);
  const [performanceData, setPerformanceData] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [timeFilter, setTimeFilter] = useState('1H');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (sessionId) {
      loadDashboardData();
    } else {
      // Use sample data for demo
      setSampleData();
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  // Sync global header search into the table search
  useEffect(() => {
    if (globalSearch !== undefined) setSearchQuery(globalSearch);
  }, [globalSearch]);

  const showToast = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3200);
  };

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = () => { setOpenCardMenu(null); setOpenRowMenu(null); setShowFilterMenu(false); };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/network/analyze/${sessionId}`);
      const data = await response.json();

      if (data.success) {
        updateMetricsFromData(data);
        setSessions(generateSampleSessions());
      } else {
        setSampleData();
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      setSampleData();
    } finally {
      setLoading(false);
    }
  };

  const setSampleData = () => {
    setMetrics({
      latency: 42,
      downloadSpeed: 18.6,
      packetLoss: 0.8,
      predictionAccuracy: 92,
      healthScore: 92
    });
    setHealthData([
      { name: 'Excellent', value: 70, color: '#4ADE80' },
      { name: 'Moderate', value: 20, color: '#FACC15' },
      { name: 'Critical', value: 10, color: '#F87171' }
    ]);
    setPerformanceData(generatePerformanceData());
    setSessions(generateSampleSessions());
  };

  const updateMetricsFromData = (data) => {
    const measurements = data.session?.measurements || [];
    if (measurements.length > 0) {
      const avgLatency = measurements.reduce((sum, m) => sum + m.latency, 0) / measurements.length;
      const avgSpeed = measurements.reduce((sum, m) => sum + m.downloadSpeed, 0) / measurements.length;
      const avgPacketLoss = measurements.reduce((sum, m) => sum + m.packetLoss, 0) / measurements.length;

      setMetrics({
        latency: Math.round(avgLatency),
        downloadSpeed: avgSpeed.toFixed(1),
        packetLoss: (avgPacketLoss * 100).toFixed(1),
        predictionAccuracy: data.predictions?.accuracy || 92,
        healthScore: data.survivalScore || 92
      });
    }
  };

  const generatePerformanceData = () => {
    const data = [];
    const now = new Date();
    for (let i = 23; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 60 * 60 * 1000);
      data.push({
        time: time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        latency: 30 + Math.random() * 30,
        downloadSpeed: 15 + Math.random() * 10,
        quality: 80 + Math.random() * 20
      });
    }
    return data;
  };

  const generateSampleSessions = () => [
    {
      id: 'WP-1024',
      health: 'Excellent',
      connection: 'Wi-Fi',
      downloadSpeed: '45 Mbps',
      latency: '24 ms',
      packetLoss: '0.2%',
      prediction: 'Stable'
    },
    {
      id: 'WP-1025',
      health: 'Moderate',
      connection: '4G Mobile',
      downloadSpeed: '8 Mbps',
      latency: '110 ms',
      packetLoss: '2.5%',
      prediction: 'Degradation Risk'
    },
    {
      id: 'WP-1026',
      health: 'Good',
      connection: '5G Mobile',
      downloadSpeed: '28 Mbps',
      latency: '48 ms',
      packetLoss: '0.6%',
      prediction: 'Stable'
    },
    {
      id: 'WP-1027',
      health: 'Critical',
      connection: 'Weak Wi-Fi',
      downloadSpeed: '1.2 Mbps',
      latency: '320 ms',
      packetLoss: '8%',
      prediction: 'Critical Risk'
    }
  ];

  const MetricCard = ({ icon: Icon, title, value, unit, change, changeType, subtitle, color }) => {
    const menuOpen = openCardMenu === title;
    const exportMetricCSV = () => {
      const header = ['Metric', 'Value', 'Unit', 'Change', 'Subtitle'];
      const line = [title, value, unit, change, subtitle].join(',');
      const blob = new Blob([[header.join(','), line].join('\n')], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title.toLowerCase().replace(/\s+/g, '-')}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`${title} exported`);
    };

    return (
      <div className="metric-card" onClick={() => setOpenCardMenu(null)}>
        <div className="metric-header">
          <div className="metric-icon" style={{ color }}>
            <Icon size={20} />
          </div>
          <div style={{ position: 'relative' }}>
            <button
              className="metric-menu"
              onClick={(e) => {
                e.stopPropagation();
                setOpenCardMenu(menuOpen ? null : title);
              }}
            >
              <MoreVertical size={16} />
            </button>
            {menuOpen && (
              <div className="wp-dropdown" onClick={e => e.stopPropagation()}>
                <button className="wp-dropdown-item" onClick={() => { setOpenCardMenu(null); showToast(`${title}: ${value} ${unit} — details panel coming from live session data`); }}>
                  View Details
                </button>
                <button className="wp-dropdown-item" onClick={() => { setOpenCardMenu(null); exportMetricCSV(); }}>
                  Export CSV
                </button>
                <button className="wp-dropdown-item" onClick={() => { setOpenCardMenu(null); onNavigate?.('analytics'); }}>
                  Open in Analytics
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="metric-content">
          <h3 className="metric-title">{title}</h3>
          <div className="metric-value">
            {value} <span className="metric-unit">{unit}</span>
          </div>
          <div className={`metric-change ${changeType}`}>
            {changeType === 'positive' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            <span>{change}</span>
          </div>
          <p className="metric-subtitle">{subtitle}</p>
        </div>
      </div>
    );
  };

  const HealthChart = () => {
    return (
      <div className="health-chart-container">
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={healthData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
              startAngle={90}
              endAngle={-270}
            >
              {healthData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [`${value}%`, name]}
              contentStyle={{
                backgroundColor: '#20202B',
                border: '1px solid #292936',
                borderRadius: '8px',
                color: '#F8FAFC'
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="health-center">
          <div className="health-score">{metrics.healthScore}</div>
          <div className="health-label">Network Health</div>
        </div>
        <div className="health-legend">
          {healthData.map((item, index) => (
            <div key={index} className="legend-item">
              <div className="legend-color" style={{ backgroundColor: item.color }}></div>
              <span className="legend-label">{item.name}</span>
              <span className="legend-value">{item.value}%</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const PerformanceChart = () => (
    <div className="performance-chart-container">
      <div className="chart-header">
        <h3>Network Performance Trends</h3>
        <div className="time-filters">
          {['1H', '24H', '7D'].map((filter) => (
            <button
              key={filter}
              className={`time-filter ${timeFilter === filter ? 'active' : ''}`}
              onClick={() => setTimeFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={performanceData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#292936" />
          <XAxis
            dataKey="time"
            stroke="#9CA3AF"
            fontSize={12}
            tick={{ fill: '#9CA3AF' }}
          />
          <YAxis
            stroke="#9CA3AF"
            fontSize={12}
            tick={{ fill: '#9CA3AF' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#20202B',
              border: '1px solid #292936',
              borderRadius: '8px',
              color: '#F8FAFC'
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="latency"
            stroke="#8B5CF6"
            strokeWidth={2}
            dot={false}
            name="Latency (ms)"
          />
          <Line
            type="monotone"
            dataKey="downloadSpeed"
            stroke="#22D3EE"
            strokeWidth={2}
            dot={false}
            name="Download (Mbps)"
          />
          <Line
            type="monotone"
            dataKey="quality"
            stroke="#4ADE80"
            strokeWidth={2}
            dot={false}
            name="Quality (%)"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );

  const NetworkTable = () => {
    const filteredSessions = sessions.filter(session => {
      const q = searchQuery.toLowerCase();
      const matchSearch = !q ||
        session.id.toLowerCase().includes(q) ||
        session.connection.toLowerCase().includes(q);
      const matchHealth = healthFilter === 'All' || session.health === healthFilter;
      const matchPred = predictionFilter === 'All' || session.prediction === predictionFilter;
      return matchSearch && matchHealth && matchPred;
    });

    const copySessionId = (id) => {
      navigator.clipboard?.writeText(id).catch(() => {});
      showToast(`Session ${id} copied to clipboard`);
    };

    const removeSession = (id) => {
      setSessions(prev => prev.filter(s => s.id !== id));
      showToast(`Session ${id} removed`);
    };

    const getHealthColor = (health) => {
      switch (health) {
        case 'Excellent': return '#4ADE80';
        case 'Good': return '#22D3EE';
        case 'Moderate': return '#FACC15';
        case 'Critical': return '#F87171';
        default: return '#9CA3AF';
      }
    };

    const getPredictionColor = (prediction) => {
      if (prediction === 'Stable') return '#4ADE80';
      if (prediction === 'Degradation Risk') return '#FACC15';
      if (prediction === 'Critical Risk') return '#F87171';
      return '#9CA3AF';
    };

    return (
      <div className="network-table-container">
        <div className="table-header">
          <h3>Network Intelligence Monitor</h3>
          <div className="table-actions">
            <div className="table-search">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                placeholder="Search by session/device..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="table-search-input"
              />
            </div>
            <div style={{ position: 'relative' }}>
              <button
                className="table-filter-btn"
                onClick={(e) => { e.stopPropagation(); setShowFilterMenu(!showFilterMenu); }}
              >
                <Signal size={16} />
                <span>Filter</span>
              </button>
              {showFilterMenu && (
                <div className="wp-dropdown" style={{ minWidth: 210 }} onClick={e => e.stopPropagation()}>
                  <div style={{ padding: '8px 12px 4px', fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Health</div>
                  {['All', 'Excellent', 'Good', 'Moderate', 'Critical'].map(h => (
                    <button key={h} className="wp-dropdown-item" onClick={() => { setHealthFilter(h); setShowFilterMenu(false); }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: getHealthColor(h === 'All' ? 'Good' : h), display: 'inline-block' }} />
                      {h}
                    </button>
                  ))}
                  <div style={{ height: 1, background: 'var(--border)', margin: '5px 4px' }} />
                  <div style={{ padding: '8px 12px 4px', fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>Prediction</div>
                  {['All', 'Stable', 'Degradation Risk', 'Critical Risk'].map(p => (
                    <button key={p} className="wp-dropdown-item" onClick={() => { setPredictionFilter(p); setShowFilterMenu(false); }}>
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="table-wrapper">
          <table className="network-table">
            <thead>
              <tr>
                <th><input type="checkbox" className="table-checkbox" /></th>
                <th>Network Health</th>
                <th>Session ID</th>
                <th>Connection Type</th>
                <th>Download Speed</th>
                <th>Latency</th>
                <th>Packet Loss</th>
                <th>Prediction</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSessions.map((session, index) => (
                <tr key={index} className="table-row">
                  <td><input type="checkbox" className="table-checkbox" /></td>
                  <td>
                    <div className="health-indicator">
                      <div
                        className="health-dot"
                        style={{ backgroundColor: getHealthColor(session.health) }}
                      ></div>
                      <span className="health-text">{session.health}</span>
                    </div>
                  </td>
                  <td className="session-id">{session.id}</td>
                  <td>{session.connection}</td>
                  <td>{session.downloadSpeed}</td>
                  <td>{session.latency}</td>
                  <td>{session.packetLoss}</td>
                  <td>
                    <span
                      className="prediction-badge"
                      style={{
                        backgroundColor: `${getPredictionColor(session.prediction)}20`,
                        color: getPredictionColor(session.prediction),
                        border: `1px solid ${getPredictionColor(session.prediction)}`
                      }}
                    >
                      {session.prediction}
                    </span>
                  </td>
                  <td>
                    <div style={{ position: 'relative' }}>
                      <button
                        className="table-action-btn"
                        onClick={(e) => { e.stopPropagation(); setOpenRowMenu(openRowMenu === session.id ? null : session.id); }}
                      >
                        <MoreVertical size={16} />
                      </button>
                      {openRowMenu === session.id && (
                        <div className="wp-dropdown" onClick={e => e.stopPropagation()}>
                          <button className="wp-dropdown-item" onClick={() => { setOpenRowMenu(null); setDetailSession(session); }}>
                            View Details
                          </button>
                          <button className="wp-dropdown-item" onClick={() => { setOpenRowMenu(null); copySessionId(session.id); }}>
                            Copy Session ID
                          </button>
                          <button className="wp-dropdown-item" onClick={() => { setOpenRowMenu(null); onNavigate?.('monitor'); }}>
                            Open in Monitor
                          </button>
                          <button className="wp-dropdown-item danger" onClick={() => { setOpenRowMenu(null); removeSession(session.id); }}>
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const IntelligenceBanner = () => (
    <div className="intelligence-banner">
      <div className="banner-content">
        <div className="banner-icon">
          <Shield size={32} />
        </div>
        <div className="banner-text">
          <h3>WebPulse Intelligence Engine</h3>
          <p>Predictive Network Optimization</p>
        </div>
      </div>
      <div className="banner-actions">
        <div className="monitoring-badge">
          <div className="monitoring-dot"></div>
          <span>Monitoring Active</span>
        </div>
        <button className="banner-btn primary" onClick={() => setShowInsightsModal(true)}>
          View Insights
        </button>
        <button className="banner-btn secondary" onClick={() => setShowConfigModal(true)}>
          Configure
        </button>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="exact-dashboard">
      {/* Metric Cards */}
      <div className="metrics-grid">
        <MetricCard
          icon={Activity}
          title="Network Latency"
          value={metrics.latency}
          unit="ms"
          change="-12.5%"
          changeType="positive"
          subtitle="Compared to previous session"
          color="#8B5CF6"
        />
        <MetricCard
          icon={Download}
          title="Download Speed"
          value={metrics.downloadSpeed}
          unit="Mbps"
          change="+8.6%"
          changeType="positive"
          subtitle="Current download performance"
          color="#22D3EE"
        />
        <MetricCard
          icon={Signal}
          title="Packet Loss"
          value={metrics.packetLoss}
          unit="%"
          change="-2.3%"
          changeType="positive"
          subtitle="Recent network measurement"
          color="#4ADE80"
        />
        <MetricCard
          icon={Brain}
          title="Prediction Accuracy"
          value={metrics.predictionAccuracy}
          unit="%"
          change="+4.5%"
          changeType="positive"
          subtitle="Based on validated predictions"
          color="#FACC15"
        />
      </div>

      {/* Middle Section */}
      <div className="middle-section">
        <div className="health-card">
          <h3 className="card-title">Network Health Overview</h3>
          <HealthChart />
        </div>
        <div className="performance-card">
          <PerformanceChart />
        </div>
      </div>

      {/* Network Table */}
      <NetworkTable />

      {/* Intelligence Banner */}
      <IntelligenceBanner />

      {/* Session Detail Modal */}
      {detailSession && (
        <div className="wp-modal-overlay" onClick={() => setDetailSession(null)}>
          <div className="wp-modal" onClick={e => e.stopPropagation()}>
            <div className="wp-modal-header">
              <h3 className="wp-modal-title">Session {detailSession.id}</h3>
              <button className="wp-modal-close" onClick={() => setDetailSession(null)}>
                ×
              </button>
            </div>
            <div className="wp-modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, fontSize: 13 }}>
                {[
                  ['Network Health', detailSession.health],
                  ['Connection Type', detailSession.connection],
                  ['Download Speed', detailSession.downloadSpeed],
                  ['Latency', detailSession.latency],
                  ['Packet Loss', detailSession.packetLoss],
                  ['AI Prediction', detailSession.prediction]
                ].map(([k, v]) => (
                  <div key={k} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 9, padding: '11px 14px' }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: 4 }}>{k}</div>
                    <div style={{ fontWeight: 700 }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="wp-modal-footer">
              <button className="wp-btn wp-btn-secondary wp-btn-sm" onClick={() => { navigator.clipboard?.writeText(detailSession.id); showToast('Session ID copied'); }}>
                Copy ID
              </button>
              <button className="wp-btn wp-btn-primary wp-btn-sm" onClick={() => { setDetailSession(null); onNavigate?.('monitor'); }}>
                Open in Monitor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Insights Modal */}
      {showInsightsModal && (
        <div className="wp-modal-overlay" onClick={() => setShowInsightsModal(false)}>
          <div className="wp-modal" onClick={e => e.stopPropagation()}>
            <div className="wp-modal-header">
              <h3 className="wp-modal-title">WebPulse Intelligence Insights</h3>
              <button className="wp-modal-close" onClick={() => setShowInsightsModal(false)}>×</button>
            </div>
            <div className="wp-modal-body">
              {[
                { title: 'Network Health', text: `Current health score is ${metrics.healthScore}/100 — ${metrics.healthScore >= 90 ? 'excellent' : metrics.healthScore >= 70 ? 'moderate' : 'needs attention'}.`, icon: '●' },
                { title: 'Latency Trend', text: `Average latency is ${metrics.latency}ms, ${metrics.latency < 50 ? 'within optimal range' : 'above optimal threshold'}. Proactive compression is recommended for latency-sensitive sessions.`, icon: '●' },
                { title: 'Prediction Engine', text: `Prediction accuracy at ${metrics.predictionAccuracy}% based on validated forecasts. The engine is ${metrics.predictionAccuracy >= 90 ? 'performing excellently' : 'still calibrating'}.`, icon: '●' },
                { title: 'Bandwidth', text: `Download speed ${metrics.downloadSpeed} Mbps ${parseFloat(metrics.downloadSpeed) >= 20 ? 'supports' : 'may limit'} high-quality media and large transfers.`, icon: '●' }
              ].map((ins, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: i < 3 ? '1px solid var(--border)' : 'none' }}>
                  <span style={{ color: 'var(--cyan)', fontSize: 18, lineHeight: 1 }}>{ins.icon}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 3 }}>{ins.title}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{ins.text}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="wp-modal-footer">
              <button className="wp-btn wp-btn-primary wp-btn-sm" onClick={() => { setShowInsightsModal(false); onNavigate?.('analytics'); }}>
                View Full Analytics
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Configure Modal */}
      {showConfigModal && (
        <div className="wp-modal-overlay" onClick={() => setShowConfigModal(false)}>
          <div className="wp-modal" onClick={e => e.stopPropagation()}>
            <div className="wp-modal-header">
              <h3 className="wp-modal-title">Intelligence Engine Configuration</h3>
              <button className="wp-modal-close" onClick={() => setShowConfigModal(false)}>×</button>
            </div>
            <div className="wp-modal-body">
              <div className="wp-field">
                <label>Monitoring Interval</label>
                <select value={configInterval} onChange={e => setConfigInterval(e.target.value)}>
                  <option value="10">10 seconds</option>
                  <option value="30">30 seconds</option>
                  <option value="60">1 minute</option>
                  <option value="300">5 minutes</option>
                </select>
              </div>
              <div className="wp-field">
                <label>Prediction Horizon</label>
                <select defaultValue="30">
                  <option value="15">15 seconds</option>
                  <option value="30">30 seconds</option>
                  <option value="60">1 minute</option>
                  <option value="300">5 minutes</option>
                </select>
              </div>
              <div className="wp-field">
                <label>Alert Sensitivity</label>
                <select defaultValue="medium">
                  <option value="low">Low — critical events only</option>
                  <option value="medium">Medium — degradation + critical</option>
                  <option value="high">High — all anomalies</option>
                </select>
              </div>
            </div>
            <div className="wp-modal-footer">
              <button className="wp-btn wp-btn-secondary wp-btn-sm" onClick={() => setShowConfigModal(false)}>Cancel</button>
              <button
                className="wp-btn wp-btn-primary wp-btn-sm"
                onClick={() => { setShowConfigModal(false); showToast(`Configuration saved — monitoring every ${configInterval}s`); }}
              >
                Save Configuration
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`wp-toast ${toast.isError ? 'error' : ''}`}>
          {toast.isError ? '⚠ ' : '✓ '}{toast.msg}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
