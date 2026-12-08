import React, { useState, useEffect } from 'react';
import { Dna, Fingerprint, Activity, TrendingUp, Wifi } from 'lucide-react';
import './NetworkDNA.css';

function NetworkDNA({ sessionId }) {
  const [networkDNA, setNetworkDNA] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionId) {
      loadNetworkDNA();
    }
  }, [sessionId]);

  const loadNetworkDNA = async () => {
    try {
      const response = await fetch(`/api/network/dna/${sessionId}`);
      const data = await response.json();

      if (data.success) {
        setNetworkDNA(data.networkDNA);
      }

      setLoading(false);
    } catch (error) {
      console.error('Failed to load network DNA:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="network-dna-loading">
        <div className="spinner"></div>
        <p>Analyzing network DNA...</p>
      </div>
    );
  }

  if (!networkDNA) {
    return (
      <div className="network-dna-empty">
        <p>Collect more measurements to generate network DNA.</p>
      </div>
    );
  }

  return (
    <div className="premium-network-dna animate-fadeIn">
      <div className="dna-header">
        <Dna className="header-icon animate-rotate" />
        <h2 className="dna-title">Personal Network DNA</h2>
      </div>

      <div className="dna-signature card">
        <div className="signature-display">
          <Fingerprint className="fingerprint-icon" />
          <div className="signature-text">
            <span className="signature-label">Network Signature</span>
            <span className="signature-value">{networkDNA.signature}</span>
          </div>
        </div>
      </div>

      <div className="dna-characteristics card">
        <h3 className="card-title">Network Characteristics</h3>
        <div className="characteristics-list">
          {networkDNA.characteristics.map((char, index) => (
            <div key={index} className="characteristic-item">
              <Activity className="char-icon" />
              <span className="char-text">{char.replace(/_/g, ' ').toUpperCase()}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="dna-pattern card">
        <h3 className="card-title">Behavior Pattern</h3>
        <div className="pattern-display">
          <TrendingUp className="pattern-icon" />
          <span className="pattern-value">{networkDNA.pattern.replace(/_/g, ' ').toUpperCase()}</span>
        </div>
      </div>

      {networkDNA.metrics && (
        <div className="dna-metrics card">
          <h3 className="card-title">Network Metrics</h3>
          <div className="metrics-grid grid grid-2">
            <div className="metric-item">
              <span className="metric-label">Average Speed</span>
              <span className="metric-value">
                {networkDNA.metrics.avgSpeed?.toFixed(2) || 0} MB/s
              </span>
            </div>
            <div className="metric-item">
              <span className="metric-label">Average Latency</span>
              <span className="metric-value">
                {networkDNA.metrics.avgLatency?.toFixed(0) || 0} ms
              </span>
            </div>
            <div className="metric-item">
              <span className="metric-label">Volatility Index</span>
              <span className="metric-value">
                {networkDNA.metrics.volatility?.toFixed(2) || 0}
              </span>
            </div>
            <div className="metric-item">
              <span className="metric-label">Connection Type</span>
              <span className="metric-value">
                {networkDNA.metrics.mostCommonConnection || 'Unknown'}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="dna-info card">
        <h3 className="card-title">About Network DNA</h3>
        <p className="info-text">
          Your Network DNA is a unique fingerprint of your network behavior based on
          historical measurements. It helps WebPulse understand your typical network
          patterns and provide personalized predictions and recommendations.
        </p>
      </div>
    </div>
  );
}

export default NetworkDNA;
