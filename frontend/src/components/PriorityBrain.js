import React, { useState, useEffect } from 'react';
import { Cpu, Layers, ArrowUp, ArrowDown, Clock, Zap } from 'lucide-react';
import './PriorityBrain.css';

function PriorityBrain({ sessionId }) {
  const [priorityData, setPriorityData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionId) {
      loadPriorityBrain();
    }
  }, [sessionId]);

  const loadPriorityBrain = async () => {
    try {
      const response = await fetch(`/api/predictions/priority-brain/${sessionId}`);
      const data = await response.json();

      if (data.success) {
        setPriorityData(data.priorityBrain);
      }

      setLoading(false);
    } catch (error) {
      console.error('Failed to load priority brain:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="priority-loading">
        <div className="spinner"></div>
        <p>Loading smart priority brain...</p>
      </div>
    );
  }

  if (!priorityData) {
    return (
      <div className="priority-empty">
        <p>Collect more measurements to activate priority brain.</p>
      </div>
    );
  }

  return (
    <div className="premium-priority-brain animate-fadeIn">
      <div className="brain-header">
        <Cpu className="header-icon animate-pulse" />
        <h2 className="brain-title">Smart Priority Brain</h2>
      </div>

      <div className="current-state card">
        <h3 className="card-title">Current Network State</h3>
        <div className="state-display">
          <span className={`state-badge ${priorityData.currentCondition}`}>
            {priorityData.currentCondition.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="priority-action card">
        <h3 className="card-title">Priority Action</h3>
        <div className="action-details">
          <div className="detail-row">
            <span className="detail-label">Priority Level</span>
            <span className={`detail-value ${priorityData.priorityAction.priority}`}>
              {priorityData.priorityAction.priority.toUpperCase()}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Quality Setting</span>
            <span className="detail-value">{priorityData.priorityAction.quality.toUpperCase()}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Compression</span>
            <span className="detail-value">
              {priorityData.priorityAction.compression ? 'Enabled' : 'Disabled'}
            </span>
          </div>
          {priorityData.priorityAction.offlineMode && (
            <div className="detail-row">
              <span className="detail-label">Offline Mode</span>
              <span className="detail-value warning">Active</span>
            </div>
          )}
        </div>
      </div>

      <div className="queue-status card">
        <h3 className="card-title">Sync Queue Status</h3>
        <div className="queue-display">
          <Clock className="queue-icon" />
          <div className="queue-info">
            <span className="queue-label">Pending Operations</span>
            <span className="queue-value">{priorityData.queuedOperations}</span>
          </div>
        </div>
      </div>

      {priorityData.recommendations && priorityData.recommendations.length > 0 && (
        <div className="recommendations card">
          <h3 className="card-title">Smart Recommendations</h3>
          <div className="recommendations-list">
            {priorityData.recommendations.map((rec, index) => (
              <div key={index} className="recommendation-item">
                <div className="rec-priority">
                  <span className="priority-num">{rec.priority}</span>
                </div>
                <div className="rec-content">
                  <span className="rec-action">{rec.action}</span>
                  <span className="rec-reason">{rec.reason}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {priorityData.resourcePrioritization && (
        <div className="resource-prioritization card">
          <h3 className="card-title">Resource Prioritization</h3>
          <div className="priority-sections">
            <div className="priority-section">
              <div className="section-header">
                <ArrowUp className="section-icon success" />
                <span className="section-title">Load Now</span>
              </div>
              <div className="section-list">
                {priorityData.resourcePrioritization.loadNow?.map((res, i) => (
                  <span key={i} className="resource-tag now">{res}</span>
                ))}
              </div>
            </div>

            <div className="priority-section">
              <div className="section-header">
                <Clock className="section-icon warning" />
                <span className="section-title">Load Later</span>
              </div>
              <div className="section-list">
                {priorityData.resourcePrioritization.loadLater?.map((res, i) => (
                  <span key={i} className="resource-tag later">{res}</span>
                ))}
              </div>
            </div>

            {priorityData.resourcePrioritization.skip && priorityData.resourcePrioritization.skip.length > 0 && (
              <div className="priority-section">
                <div className="section-header">
                  <ArrowDown className="section-icon danger" />
                  <span className="section-title">Skip</span>
                </div>
                <div className="section-list">
                  {priorityData.resourcePrioritization.skip.map((res, i) => (
                    <span key={i} className="resource-tag skip">{res}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="brain-info card">
        <h3 className="card-title">About Priority Brain</h3>
        <p className="info-text">
          The Smart Priority Brain intelligently manages resource loading based on
          current network conditions and predictions. It prioritizes critical resources,
          delays non-essential operations, and ensures optimal user experience.
        </p>
      </div>
    </div>
  );
}

export default PriorityBrain;
