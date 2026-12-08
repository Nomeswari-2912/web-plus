import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { AlertCircle, RefreshCw, WifiOff, X, Plus, CheckCircle2, XCircle } from 'lucide-react';
import Dashboard from './components/Dashboard';
import NetworkMonitor from './components/NetworkMonitor';
import PredictionsPanel from './components/PredictionsPanel';
import ProactiveActions from './components/ProactiveActions';
import NetworkSimulator from './components/NetworkSimulator';
import PerformanceAnalytics from './components/PerformanceAnalytics';
import NetworkDNA from './components/NetworkDNA';
import DigitalTwin from './components/DigitalTwin';
import SurvivalScore from './components/SurvivalScore';
import PriorityBrain from './components/PriorityBrain';
import RecoveryIntelligence from './components/RecoveryIntelligence';
import { SettingsPanel, HelpPanel } from './components/SystemPanels';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import './index.css';
import './styles/ProactiveActionsDesign.css';

function App() {
  const [sessionId, setSessionId] = useState(null);
  const [userId, setUserId] = useState(null);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [, setIsOnline] = useState(navigator.onLine);
  const [loading, setLoading] = useState(true);
  const [sessionData, setSessionData] = useState(null);
  const [connectionError, setConnectionError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [globalSearch, setGlobalSearch] = useState('');
  const [showAddMonitor, setShowAddMonitor] = useState(false);
  const [monitorForm, setMonitorForm] = useState({ name: '', type: 'session', interval: '30' });
  const [monitorSaving, setMonitorSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    initializeSession();

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initializeSession = async () => {
    try {
      const newUserId = localStorage.getItem('webpulse_userId') || `user_${uuidv4()}`;
      localStorage.setItem('webpulse_userId', newUserId);
      setUserId(newUserId);

      const response = await fetch('/api/sessions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: newUserId,
          userAgent: navigator.userAgent
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setSessionId(data.session.sessionId);
      setSessionData(data.session);
      setConnectionError(false);
      setLoading(false);
    } catch (error) {
      console.error('Failed to initialize session:', error);
      setConnectionError(true);
      setLoading(false);

      // Auto-retry up to 3 times
      if (retryCount < 3) {
        setTimeout(() => {
          setRetryCount(prev => prev + 1);
          initializeSession();
        }, 2000 * (retryCount + 1));
      }
    }
  };

  const handleRetry = () => {
    setRetryCount(0);
    setLoading(true);
    setConnectionError(false);
    initializeSession();
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <Dashboard sessionId={sessionId} sessionData={sessionData} globalSearch={globalSearch} onNavigate={setActiveSection} />;
      case 'monitor':
        return <NetworkMonitor sessionId={sessionId} />;
      case 'predictions':
        return <PredictionsPanel sessionId={sessionId} />;
      case 'actions':
        return <ProactiveActions sessionId={sessionId} />;
      case 'simulator':
        return <NetworkSimulator sessionId={sessionId} />;
      case 'analytics':
        return <PerformanceAnalytics sessionId={sessionId} />;
      case 'dna':
        return <NetworkDNA sessionId={sessionId} />;
      case 'digital-twin':
        return <DigitalTwin sessionId={sessionId} />;
      case 'survival':
        return <SurvivalScore sessionId={sessionId} />;
      case 'priority':
        return <PriorityBrain sessionId={sessionId} />;
      case 'recovery':
        return <RecoveryIntelligence sessionId={sessionId} />;
      case 'settings':
        return <SettingsPanel />;
      case 'help':
        return <HelpPanel />;
      default:
        return <Dashboard sessionId={sessionId} sessionData={sessionData} />;
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p className="loading-text">Initializing WebPulse Network Intelligence...</p>
      </div>
    );
  }

  if (connectionError && !sessionId) {
    return (
      <div className="connection-error">
        <AlertCircle className="error-icon" />
        <h3>Unable to Connect to Backend</h3>
        <p>
          The WebPulse backend server is not responding. Please ensure the backend is running on port 5000.
          You can still use the Network Simulator to explore the application features.
        </p>
        <div className="flex gap-md justify-center">
          <button className="btn btn-primary" onClick={handleRetry}>
            <RefreshCw size={16} />
            Retry Connection
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => setActiveSection('simulator')}
          >
            <WifiOff size={16} />
            Use Simulator Mode
          </button>
        </div>
      </div>
    );
  }

  const showToast = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3200);
  };

  const handleAddMonitor = async (e) => {
    e.preventDefault();
    if (!monitorForm.name.trim()) return;
    setMonitorSaving(true);
    try {
      // Register the monitor as a tracked session via the existing API
      const response = await fetch('/api/sessions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userId || `user_${uuidv4()}`,
          userAgent: navigator.userAgent,
          monitorName: monitorForm.name,
          monitorType: monitorForm.type,
          interval: parseInt(monitorForm.interval) || 30
        })
      });
      if (!response.ok) throw new Error('Failed to create monitor');
      setShowAddMonitor(false);
      setMonitorForm({ name: '', type: 'session', interval: '30' });
      showToast(`Monitor "${monitorForm.name}" added successfully`);
      setActiveSection('monitor');
    } catch (err) {
      showToast('Failed to add monitor — backend unavailable', true);
    } finally {
      setMonitorSaving(false);
    }
  };

  const handleProfileAction = (action) => {
    if (action === 'signout') {
      localStorage.removeItem('webpulse_userId');
      window.location.reload();
    } else if (action === 'profile') {
      showToast('Profile settings — managed by your organization');
    } else {
      showToast(`${action} — coming soon`);
    }
  };

  return (
    <div className="app">
      <Sidebar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
      />
      <div className="app-content">
        <Header
          activeSection={activeSection}
          onSearch={setGlobalSearch}
          onAddMonitor={() => setShowAddMonitor(true)}
          onNotifications={() => {}}
          onProfile={handleProfileAction}
          onNavigate={setActiveSection}
        />
        <main className="main-content">
          {renderSection()}
        </main>
      </div>

      {/* Add Monitor Modal */}
      {showAddMonitor && (
        <div className="wp-modal-overlay" onClick={() => !monitorSaving && setShowAddMonitor(false)}>
          <div className="wp-modal" onClick={e => e.stopPropagation()}>
            <div className="wp-modal-header">
              <h3 className="wp-modal-title">
                <Plus size={18} style={{ display: 'inline', marginRight: 8, verticalAlign: '-3px' }} />
                Add Monitor
              </h3>
              <button className="wp-modal-close" onClick={() => setShowAddMonitor(false)} disabled={monitorSaving}>
                <X size={17} />
              </button>
            </div>
            <form onSubmit={handleAddMonitor}>
              <div className="wp-modal-body">
                <div className="wp-field">
                  <label>Monitor Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Office Wi-Fi, Mobile 5G..."
                    value={monitorForm.name}
                    onChange={e => setMonitorForm(f => ({ ...f, name: e.target.value }))}
                    autoFocus
                    required
                  />
                </div>
                <div className="wp-field">
                  <label>Monitor Type</label>
                  <select
                    value={monitorForm.type}
                    onChange={e => setMonitorForm(f => ({ ...f, type: e.target.value }))}
                  >
                    <option value="session">Network Session</option>
                    <option value="device">Device</option>
                    <option value="endpoint">API Endpoint</option>
                  </select>
                </div>
                <div className="wp-field">
                  <label>Sample Interval (seconds)</label>
                  <select
                    value={monitorForm.interval}
                    onChange={e => setMonitorForm(f => ({ ...f, interval: e.target.value }))}
                  >
                    <option value="10">10s</option>
                    <option value="30">30s</option>
                    <option value="60">1 min</option>
                    <option value="300">5 min</option>
                  </select>
                </div>
              </div>
              <div className="wp-modal-footer">
                <button type="button" className="wp-btn wp-btn-secondary" onClick={() => setShowAddMonitor(false)} disabled={monitorSaving}>
                  Cancel
                </button>
                <button type="submit" className="wp-btn wp-btn-primary" disabled={monitorSaving}>
                  {monitorSaving ? 'Adding...' : 'Add Monitor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`wp-toast ${toast.isError ? 'error' : ''}`}>
          {toast.isError ? <XCircle size={17} color="var(--red, #F87171)" /> : <CheckCircle2 size={17} color="var(--green, #4ADE80)" />}
          {toast.msg}
        </div>
      )}
    </div>
  );
}

export default App;
