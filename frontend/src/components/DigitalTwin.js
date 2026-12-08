import React, { useState, useEffect } from 'react';
import { Copy, Cpu, Settings, Zap, Shield } from 'lucide-react';
import './DigitalTwin.css';

function DigitalTwin({ sessionId }) {
  const [digitalTwin, setDigitalTwin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionId) {
      loadDigitalTwin();
    }
  }, [sessionId]);

  const loadDigitalTwin = async () => {
    try {
      const response = await fetch(`/api/network/digital-twin/${sessionId}`);
      const data = await response.json();

      if (data.success) {
        setDigitalTwin(data.digitalTwin);
      }

      setLoading(false);
    } catch (error) {
      console.error('Failed to load digital twin:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="digital-twin-loading">
        <div className="spinner"></div>
        <p>Creating digital twin...</p>
      </div>
    );
  }

  if (!digitalTwin) {
    return (
      <div className="digital-twin-empty">
        <p>Collect more measurements to create your network digital twin.</p>
      </div>
    );
  }

  return (
    <div className="premium-digital-twin animate-fadeIn">
      <div className="twin-header">
        <Copy className="header-icon" />
        <h2 className="twin-title">Network Digital Twin</h2>
      </div>

      <div className="twin-model card">
        <div className="model-info">
          <Cpu className="model-icon" />
          <div className="model-details">
            <span className="model-label">Model Type</span>
            <span className="model-value">{digitalTwin.model}</span>
          </div>
        </div>
        <div className="model-accuracy">
          <span className="accuracy-label">Accuracy</span>
          <div className="accuracy-bar">
            <div
              className="accuracy-fill"
              style={{ width: `${digitalTwin.accuracy}%` }}
            ></div>
          </div>
          <span className="accuracy-value">{digitalTwin.accuracy}%</span>
        </div>
      </div>

      <div className="twin-dna card">
        <h3 className="card-title">Twin DNA Signature</h3>
        <div className="dna-display">
          <span className="dna-signature">{digitalTwin.dna}</span>
        </div>
      </div>

      {digitalTwin.parameters && (
        <div className="twin-parameters card">
          <h3 className="card-title">Twin Parameters</h3>
          <div className="parameters-grid grid grid-2">
            <div className="parameter-item">
              <span className="parameter-label">Baseline Speed</span>
              <span className="parameter-value">
                {digitalTwin.parameters.baselineSpeed?.toFixed(2) || 0} MB/s
              </span>
            </div>
            <div className="parameter-item">
              <span className="parameter-label">Baseline Latency</span>
              <span className="parameter-value">
                {digitalTwin.parameters.baselineLatency?.toFixed(0) || 0} ms
              </span>
            </div>
            <div className="parameter-item">
              <span className="parameter-label">Volatility Index</span>
              <span className="parameter-value">
                {digitalTwin.parameters.volatilityIndex?.toFixed(2) || 0}
              </span>
            </div>
            <div className="parameter-item">
              <span className="parameter-label">Behavior Pattern</span>
              <span className="parameter-value">
                {digitalTwin.parameters.behaviorPattern?.replace(/_/g, ' ') || 'Unknown'}
              </span>
            </div>
          </div>
        </div>
      )}

      {digitalTwin.simulationRules && digitalTwin.simulationRules.length > 0 && (
        <div className="twin-rules card">
          <h3 className="card-title">Simulation Rules</h3>
          <div className="rules-list">
            {digitalTwin.simulationRules.map((rule, index) => (
              <div key={index} className="rule-item">
                <div className="rule-header">
                  <Settings className="rule-icon" />
                  <span className="rule-condition">{rule.condition}</span>
                </div>
                <div className="rule-body">
                  <span className="rule-action">{rule.action}</span>
                  {rule.threshold && (
                    <span className="rule-threshold">
                      Threshold: {rule.threshold}
                    </span>
                  )}
                  {rule.interval && (
                    <span className="rule-interval">
                      Interval: {rule.interval}ms
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="twin-info card">
        <h3 className="card-title">About Digital Twin</h3>
        <p className="info-text">
          Your Network Digital Twin is a virtual representation of your network behavior.
          It uses historical data to simulate and predict how your network will respond
          to different conditions, enabling proactive optimization.
        </p>
      </div>
    </div>
  );
}

export default DigitalTwin;
