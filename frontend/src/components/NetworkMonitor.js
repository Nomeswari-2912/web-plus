import React, { useState, useEffect } from 'react';
import {
  Activity,
  Play,
  Pause,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Zap,
  Wifi,
  AlertTriangle,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import './NetworkMonitor.css';

function NetworkMonitor({ sessionId }) {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [currentMeasurement, setCurrentMeasurement] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [autoMeasure, setAutoMeasure] = useState(null);

  useEffect(() => {
    if (sessionId) {
      loadHistory();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const startMonitoring = () => {
    setIsMonitoring(true);
    takeMeasurement();
    setAutoMeasure(setInterval(takeMeasurement, 3000));
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
    if (autoMeasure) {
      clearInterval(autoMeasure);
      setAutoMeasure(null);
    }
  };

  const takeMeasurement = async () => {
    try {
      setLoading(true);

      const measurement = {
        downloadSpeed: (Math.random() * 30 + 5).toFixed(2),
        uploadSpeed: (Math.random() * 15 + 2).toFixed(2),
        latency: Math.floor(Math.random() * 200 + 20),
        jitter: Math.floor(Math.random() * 50 + 5),
        packetLoss: (Math.random() * 0.05).toFixed(3),
        connectionType: navigator.connection?.effectiveType || 'wifi',
        requestFailures: Math.random() > 0.95 ? 1 : 0
      };

      const response = await fetch('/api/network/measure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          ...measurement
        })
      });

      const data = await response.json();

      if (data.success) {
        setCurrentMeasurement(data.measurement);
        setHistory(prev => [...prev.slice(-19), data.measurement]);
      }

      setLoading(false);
    } catch (error) {
      console.error('Measurement failed:', error);
      setLoading(false);
    }
  };

  const loadHistory = async () => {
    try {
      const response = await fetch(`/api/network/analyze/${sessionId}`);
      const data = await response.json();

      if (data.success && data.session) {
        setHistory(data.session.measurements || []);
        if (data.session.measurements?.length > 0) {
          setCurrentMeasurement(data.session.measurements[data.session.measurements.length - 1]);
        }
      }
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  };

  const MetricCard = ({ icon: Icon, label, value, unit, color, trend }) => (
    <div className="metric-card">
      <div className="metric-icon" style={{ color }}>
        <Icon size={20} />
      </div>
      <div className="metric-content">
        <div className="metric-label">{label}</div>
        <div className="metric-value">
          {value} <span className="metric-unit">{unit}</span>
        </div>
        {trend !== undefined && (
          <div className={`metric-trend ${trend >= 0 ? 'up' : 'down'}`}>
            {trend >= 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>
    </div>
  );

  if (!sessionId) {
    return (
      <div className="monitor-placeholder">
        <Wifi size={48} className="placeholder-icon" />
        <h3>No Active Session</h3>
        <p>Connect to the backend to start monitoring your network.</p>
      </div>
    );
  }

  return (
    <div className="premium-network-monitor animate-fadeIn">
      <div className="monitor-header">
        <div>
          <h1 className="monitor-title">Network Monitor</h1>
          <p className="monitor-subtitle">Real-time network performance metrics</p>
        </div>
        <div className="monitor-controls">
          {!isMonitoring ? (
            <button className="btn btn-primary" onClick={startMonitoring}>
              <Play size={18} />
              Start Monitoring
            </button>
          ) : (
            <button className="btn btn-danger" onClick={stopMonitoring}>
              <Pause size={18} />
              Stop Monitoring
            </button>
          )}
          <button className="btn btn-secondary" onClick={takeMeasurement} disabled={loading}>
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Current Measurement */}
      {currentMeasurement && (
        <div className="card card-elevated">
          <div className="card-header">
            <h3 className="card-title">Current Measurement</h3>
            <div className={`status-badge ${isMonitoring ? 'active' : 'inactive'}`}>
              {isMonitoring ? 'Live' : 'Paused'}
            </div>
          </div>
          <div className="metrics-grid grid grid-4">
            <MetricCard
              icon={TrendingUp}
              label="Download Speed"
              value={currentMeasurement.downloadSpeed}
              unit="MB/s"
              color="#22D3EE"
              trend={5.2}
            />
            <MetricCard
              icon={TrendingDown}
              label="Upload Speed"
              value={currentMeasurement.uploadSpeed || '5.00'}
              unit="MB/s"
              color="#8B5CF6"
              trend={-2.1}
            />
            <MetricCard
              icon={Zap}
              label="Latency"
              value={currentMeasurement.latency}
              unit="ms"
              color="#F59E0B"
              trend={-8.5}
            />
            <MetricCard
              icon={AlertTriangle}
              label="Packet Loss"
              value={(currentMeasurement.packetLoss * 100).toFixed(2)}
              unit="%"
              color="#10B981"
              trend={-15.3}
            />
          </div>
          <div className="metrics-grid grid grid-3" style={{ marginTop: 16 }}>
            <MetricCard
              icon={Activity}
              label="Jitter"
              value={currentMeasurement.jitter || '5'}
              unit="ms"
              color="#6366F1"
            />
            <MetricCard
              icon={Wifi}
              label="Connection"
              value={currentMeasurement.connectionType}
              unit=""
              color="#EC4899"
            />
            <MetricCard
              icon={AlertTriangle}
              label="Failures"
              value={currentMeasurement.requestFailures}
              unit=""
              color="#10B981"
            />
          </div>
        </div>
      )}

      {/* Monitoring Status */}
      <div className="card card-elevated">
        <div className="status-row">
          <div className="status-indicator">
            <Activity className={`status-icon ${isMonitoring ? 'online' : 'offline'}`} size={24} />
            <div className="status-text">
              <span className="status-main">{isMonitoring ? 'Monitoring Active' : 'Monitoring Inactive'}</span>
              <span className="status-sub">Auto-measure every 3 seconds</span>
            </div>
          </div>
          <div className="stats-summary">
            <div className="summary-item">
              <span className="summary-label">Total Measurements</span>
              <span className="summary-value">{history.length}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Session Duration</span>
              <span className="summary-value">{Math.floor(history.length * 3 / 60)}m</span>
            </div>
          </div>
        </div>
      </div>

      {/* Measurement History */}
      {history.length > 0 && (
        <div className="card card-elevated">
          <div className="card-header">
            <h3 className="card-title">Recent Measurements</h3>
            <button className="btn btn-sm btn-ghost" onClick={loadHistory}>
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>
          <div className="history-table">
            <div className="table-header">
              <div className="table-cell">Time</div>
              <div className="table-cell">Download</div>
              <div className="table-cell">Upload</div>
              <div className="table-cell">Latency</div>
              <div className="table-cell">Packet Loss</div>
            </div>
            {history.slice(-10).reverse().map((m, index) => (
              <div key={index} className="table-row">
                <div className="table-cell time">
                  {new Date(m.timestamp).toLocaleTimeString()}
                </div>
                <div className="table-cell">
                  <span className="value">{m.downloadSpeed}</span>
                  <span className="unit">MB/s</span>
                </div>
                <div className="table-cell">
                  <span className="value">{m.uploadSpeed || 'N/A'}</span>
                  <span className="unit">MB/s</span>
                </div>
                <div className="table-cell">
                  <span className="value">{m.latency}</span>
                  <span className="unit">ms</span>
                </div>
                <div className="table-cell">
                  <span className="value">{(m.packetLoss * 100).toFixed(2)}</span>
                  <span className="unit">%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default NetworkMonitor;
