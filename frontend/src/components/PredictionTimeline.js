import React from 'react';
import { Clock, TrendingUp, TrendingDown, Minus } from 'lucide-react';

function PredictionTimeline({ predictions }) {
  if (!predictions || !predictions.predictions) {
    return (
      <div className="prediction-empty">
        <p>No predictions available yet. Collect more network measurements.</p>
      </div>
    );
  }

  const getPredictionIcon = (prediction) => {
    if (prediction === 'stable' || prediction === 'slightly_degraded') {
      return <TrendingUp size={20} className="prediction-icon success" />;
    } else if (prediction === 'unstable') {
      return <Minus size={20} className="prediction-icon warning" />;
    } else {
      return <TrendingDown size={20} className="prediction-icon danger" />;
    }
  };

  const getPredictionColor = (prediction) => {
    const colors = {
      stable: 'success',
      slightly_degraded: 'success',
      unstable: 'warning',
      degraded: 'danger',
      poor: 'danger'
    };
    return colors[prediction] || 'info';
  };

  return (
    <div className="prediction-timeline">
      <div className="timeline-container">
        {predictions.predictions.map((pred, index) => (
          <div key={index} className="timeline-item">
            <div className="timeline-marker">
              <Clock size={16} className="marker-icon" />
              <span className="timeline-time">{pred.horizon}s</span>
            </div>
            <div className="timeline-content">
              <div className="timeline-header">
                <div className="timeline-prediction">
                  {getPredictionIcon(pred.prediction)}
                  <span className={`prediction-label ${getPredictionColor(pred.prediction)}`}>
                    {pred.prediction.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <div className="timeline-confidence">
                  <span className="confidence-value">{pred.confidence}%</span>
                  <span className="confidence-label">confidence</span>
                </div>
              </div>
              {pred.reasons && pred.reasons.length > 0 && (
                <div className="timeline-reasons">
                  {pred.reasons.slice(0, 2).map((reason, i) => (
                    <span key={i} className="reason-tag">
                      {reason}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="prediction-summary">
        <div className="summary-item">
          <span className="summary-label">Current Condition:</span>
          <span className={`summary-value ${getPredictionColor(predictions.currentCondition)}`}>
            {predictions.currentCondition.toUpperCase()}
          </span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Overall Risk:</span>
          <span className="summary-value">
            {Math.round(predictions.overallRisk * 100)}%
          </span>
        </div>
      </div>
    </div>
  );
}

export default PredictionTimeline;
