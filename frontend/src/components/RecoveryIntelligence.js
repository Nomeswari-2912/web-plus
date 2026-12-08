import React, { useState, useEffect } from 'react';
import { RefreshCw, CheckCircle, Clock, AlertCircle, TrendingUp } from 'lucide-react';
import './RecoveryIntelligence.css';

function RecoveryIntelligence({ sessionId }) {
  const [recoveryData, setRecoveryData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionId) {
      loadRecoveryIntelligence();
    }
  }, [sessionId]);

  const loadRecoveryIntelligence = async () => {
    try {
      const response = await fetch(`/api/predictions/recovery-intelligence/${sessionId}`);
      const data = await response.json();

      if (data.success) {
        setRecoveryData(data.recoveryIntelligence);
      }

      setLoading(false);
    } catch (error) {
      console.error('Failed to load recovery intelligence:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="recovery-loading">
        <div className="spinner"></div>
        <p>Analyzing recovery patterns...</p>
      </div>
    );
  }

  if (!recoveryData) {
    return (
      <div className="recovery-empty">
        <p>Collect more measurements to analyze recovery intelligence.</p>
      </div>
    );
  }

  return (
    <div className="premium-recovery animate-fadeIn">
      <div className="recovery-header">
        <RefreshCw className="header-icon animate-rotate" />
        <h2 className="recovery-title">Recovery Intelligence</h2>
      </div>

      <div className="recovery-status card">
        <h3 className="card-title">Recovery Status</h3>
        <div className="status-display">
          {recoveryData.isRecovering ? (
            <>
              <TrendingUp className="status-icon success" />
              <span className="status-text success">Network Recovering</span>
            </>
          ) : (
            <>
              <AlertCircle className="status-icon warning" />
              <span className="status-text warning">Not Recovering</span>
            </>
          )}
        </div>
      </div>

      <div className="sync-queue card">
        <h3 className="card-title">Sync Queue</h3>
        <div className="queue-info">
          <Clock className="queue-icon" />
          <div className="queue-details">
            <span className="queue-label">Pending Operations</span>
            <span className="queue-value">{recoveryData.syncQueueSize}</span>
          </div>
        </div>
        {recoveryData.estimatedSyncTime > 0 && (
          <div className="sync-estimate">
            <span className="estimate-label">Estimated Sync Time:</span>
            <span className="estimate-value">{recoveryData.estimatedSyncTime}s</span>
          </div>
        )}
      </div>

      <div className="recovery-strategy card">
        <h3 className="card-title">Recovery Strategy</h3>
        <div className="strategy-display">
          <span className={`strategy-badge ${recoveryData.recoveryStrategy}`}>
            {recoveryData.recoveryStrategy.replace(/_/g, ' ').toUpperCase()}
          </span>
        </div>
      </div>

      {recoveryData.steps && recoveryData.steps.length > 0 && (
        <div className="recovery-steps card">
          <h3 className="card-title">Recovery Steps</h3>
          <div className="steps-list">
            {recoveryData.steps.map((step, index) => (
              <div key={index} className="step-item">
                <div className="step-number">{step.step}</div>
                <div className="step-content">
                  <span className="step-action">{step.action}</span>
                  <span className={`step-status ${step.status}`}>
                    {step.status.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="recovery-info card">
        <h3 className="card-title">About Recovery Intelligence</h3>
        <p className="info-text">
          Recovery Intelligence analyzes network patterns to determine the best strategy
          for synchronizing pending operations when connectivity returns. It considers
          queue size, network stability, and estimated sync time to optimize recovery.
        </p>
      </div>
    </div>
  );
}

export default RecoveryIntelligence;
