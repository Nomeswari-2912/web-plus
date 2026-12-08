import React, { useState, useEffect } from 'react';
import { Shield, Heart, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';
import './SurvivalScore.css';

function SurvivalScore({ sessionId }) {
  const [survivalData, setSurvivalData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionId) {
      loadSurvivalScore();
    }
  }, [sessionId]);

  const loadSurvivalScore = async () => {
    try {
      const response = await fetch(`/api/predictions/survival-score/${sessionId}`);
      const data = await response.json();

      if (data.success) {
        setSurvivalData(data);
      }

      setLoading(false);
    } catch (error) {
      console.error('Failed to load survival score:', error);
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 40) return 'fair';
    if (score >= 20) return 'poor';
    return 'critical';
  };

  const getScoreIcon = (score) => {
    if (score >= 60) return <CheckCircle size={32} className="score-icon success" />;
    if (score >= 40) return <AlertTriangle size={32} className="score-icon warning" />;
    return <Heart size={32} className="score-icon danger" />;
  };

  if (loading) {
    return (
      <div className="survival-loading">
        <div className="spinner"></div>
        <p>Calculating survival score...</p>
      </div>
    );
  }

  if (!survivalData) {
    return (
      <div className="survival-empty">
        <p>Collect more measurements to calculate survival score.</p>
      </div>
    );
  }

  const scoreColor = getScoreColor(survivalData.survivalScore);

  return (
    <div className="premium-survival animate-fadeIn">
      <div className="survival-header">
        <Shield className="header-icon" />
        <h2 className="survival-title">Network Survival Score</h2>
      </div>

      <div className="score-display card">
        <div className="score-circle">
          {getScoreIcon(survivalData.survivalScore)}
          <div className="score-value">{survivalData.survivalScore}</div>
          <div className="score-label">out of 100</div>
        </div>
        <div className="score-status">
          <span className={`status-badge ${scoreColor}`}>
            {scoreColor.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="score-breakdown card">
        <h3 className="card-title">Score Breakdown</h3>
        <div className="breakdown-grid grid grid-2">
          <div className="breakdown-item">
            <TrendingUp className="breakdown-icon" />
            <div className="breakdown-content">
              <span className="breakdown-label">Download Speed</span>
              <div className="breakdown-bar">
                <div className="bar-fill" style={{ width: '75%' }}></div>
              </div>
            </div>
          </div>
          <div className="breakdown-item">
            <AlertTriangle className="breakdown-icon" />
            <div className="breakdown-content">
              <span className="breakdown-label">Latency</span>
              <div className="breakdown-bar">
                <div className="bar-fill" style={{ width: '65%' }}></div>
              </div>
            </div>
          </div>
          <div className="breakdown-item">
            <Shield className="breakdown-icon" />
            <div className="breakdown-content">
              <span className="breakdown-label">Packet Loss</span>
              <div className="breakdown-bar">
                <div className="bar-fill" style={{ width: '85%' }}></div>
              </div>
            </div>
          </div>
          <div className="breakdown-item">
            <Heart className="breakdown-icon" />
            <div className="breakdown-content">
              <span className="breakdown-label">Prediction Risk</span>
              <div className="breakdown-bar">
                <div className="bar-fill" style={{ width: `${100 - (survivalData.survivalScore * 0.15)}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {survivalData.recommendations && (
        <div className="recommendations card">
          <h3 className="card-title">Recommendations</h3>
          <div className="recommendations-list">
            {survivalData.recommendations.map((rec, index) => (
              <div key={index} className="recommendation-item">
                <CheckCircle className="rec-icon" />
                <span className="rec-text">{rec}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="survival-info card">
        <h3 className="card-title">About Survival Score</h3>
        <p className="info-text">
          The Network Survival Score indicates how well your application can maintain
          functionality under current network conditions. It considers download speed,
          latency, packet loss, and predicted degradation risk. Higher scores mean
          better resilience.
        </p>
      </div>
    </div>
  );
}

export default SurvivalScore;
