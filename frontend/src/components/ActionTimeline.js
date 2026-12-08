import React, { useState, useEffect } from 'react';
import { Zap, Download, Database, Minimize, MonitorPlay, WifiOff } from 'lucide-react';

function ActionTimeline({ sessionId }) {
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionId) {
      loadActions();
    }
  }, [sessionId]);

  const loadActions = async () => {
    try {
      const response = await fetch(`/api/network/analyze/${sessionId}`);
      const data = await response.json();

      if (data.success) {
        // Generate proactive actions based on predictions
        const proactiveActions = generateActions(data.predictions);
        setActions(proactiveActions);
      }

      setLoading(false);
    } catch (error) {
      console.error('Failed to load actions:', error);
      setLoading(false);
    }
  };

  const generateActions = (predictions) => {
    if (!predictions) return [];

    const risk = predictions.overallRisk || 0;
    const actionList = [];

    if (risk > 0.6) {
      actionList.push({
        type: 'preload',
        icon: Download,
        title: 'Preload Critical Resources',
        description: 'Preloading essential CSS, JS, and components',
        priority: 'high',
        status: 'executing'
      });
      actionList.push({
        type: 'cache',
        icon: Database,
        title: 'Cache Application Data',
        description: 'Caching API data and user preferences',
        priority: 'high',
        status: 'pending'
      });
      actionList.push({
        type: 'compress',
        icon: Minimize,
        title: 'Enable Compression',
        description: 'Enabling maximum payload compression',
        priority: 'high',
        status: 'pending'
      });
      actionList.push({
        type: 'offline',
        icon: WifiOff,
        title: 'Activate Offline Mode',
        description: 'Switching to offline-first execution',
        priority: 'critical',
        status: 'pending'
      });
    } else if (risk > 0.3) {
      actionList.push({
        type: 'preload',
        icon: Download,
        title: 'Preload Essential Resources',
        description: 'Preloading core JS and key components',
        priority: 'medium',
        status: 'executing'
      });
      actionList.push({
        type: 'cache',
        icon: Database,
        title: 'Cache Important Data',
        description: 'Caching API data and preferences',
        priority: 'medium',
        status: 'pending'
      });
    } else {
      actionList.push({
        type: 'monitor',
        icon: MonitorPlay,
        title: 'Continue Monitoring',
        description: 'Network is stable, normal operations',
        priority: 'low',
        status: 'completed'
      });
    }

    return actionList;
  };

  const getActionIcon = (Icon) => {
    return <Icon size={20} />;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      critical: 'danger',
      high: 'danger',
      medium: 'warning',
      low: 'success'
    };
    return colors[priority] || 'info';
  };

  const getStatusBadge = (status) => {
    const badges = {
      executing: { class: 'badge-info', label: 'Executing' },
      pending: { class: 'badge-warning', label: 'Pending' },
      completed: { class: 'badge-success', label: 'Completed' }
    };
    const badge = badges[status] || badges.pending;
    return <span className={`badge ${badge.class}`}>{badge.label}</span>;
  };

  if (loading) {
    return (
      <div className="actions-loading">
        <div className="spinner"></div>
        <p>Loading proactive actions...</p>
      </div>
    );
  }

  if (actions.length === 0) {
    return (
      <div className="actions-empty">
        <p>No proactive actions needed. Network is stable.</p>
      </div>
    );
  }

  return (
    <div className="action-timeline">
      <div className="timeline-header">
        <Zap className="header-icon" />
        <h3 className="header-title">Proactive Resource Management</h3>
      </div>

      <div className="actions-list">
        {actions.map((action, index) => {
          const Icon = action.icon;
          return (
            <div key={index} className="action-item">
              <div className="action-icon-wrapper">
                {getActionIcon(Icon)}
              </div>
              <div className="action-content">
                <div className="action-header">
                  <h4 className="action-title">{action.title}</h4>
                  <div className="action-meta">
                    <span className={`badge ${getPriorityColor(action.priority)}`}>
                      {action.priority.toUpperCase()}
                    </span>
                    {getStatusBadge(action.status)}
                  </div>
                </div>
                <p className="action-description">{action.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ActionTimeline;
