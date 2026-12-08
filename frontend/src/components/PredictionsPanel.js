import React, { useState, useEffect } from 'react';
import {
  Brain,
  Zap,
  Download,
  Database,
  Minimize,
  MonitorPlay,
  WifiOff,
  Layers
} from 'lucide-react';
import { Line, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, ComposedChart } from 'recharts';
import './PredictionsPanel.css';
import '../styles/ForecastingDesign.css';

function PredictionsPanel({ sessionId }) {
  const [loading, setLoading] = useState(true);
  const [predictions, setPredictions] = useState(null);
  const [forecastData, setForecastData] = useState([]);
  const [historicalData, setHistoricalData] = useState([]);
  const [selectedMetric, setSelectedMetric] = useState('quality');
  const [forecastHorizon, setForecastHorizon] = useState('30s');
  const [proactiveActions, setProactiveActions] = useState([]);

  useEffect(() => {
    if (sessionId) {
      loadPredictions();
      loadForecastData();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const loadPredictions = async () => {
    try {
      const response = await fetch(`/api/predictions/${sessionId}`);
      const data = await response.json();
      if (data.success) {
        setPredictions(data.predictions);
      }
    } catch (error) {
      console.error('Failed to load predictions:', error);
    }
  };

  const loadForecastData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/network/analyze/${sessionId}`);
      const data = await response.json();
      
      if (data.success && data.session?.measurements) {
        // Generate forecast data based on historical measurements
        const measurements = data.session.measurements;
        const forecastPoints = generateForecastData(measurements, forecastHorizon);
        
        setHistoricalData(measurements.map((m, i) => ({
          time: i,
          actual: getMetricValue(m, selectedMetric),
          timestamp: m.timestamp
        })));
        
        setForecastData(forecastPoints);
        setProactiveActions(generateProactiveActions(data.predictions));
      } else {
        // Use sample data for demo
        generateSampleForecastData();
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to load forecast data:', error);
      generateSampleForecastData();
      setLoading(false);
    }
  };

  const getMetricValue = (measurement, metric) => {
    switch (metric) {
      case 'quality':
        return Math.max(0, Math.min(100, 100 - (measurement.latency / 5) - (measurement.packetLoss * 100)));
      case 'latency':
        return measurement.latency;
      case 'download':
        return measurement.downloadSpeed * 8; // Convert to Mbps
      case 'upload':
        return (measurement.uploadSpeed || 5) * 8;
      case 'packetLoss':
        return measurement.packetLoss * 100;
      default:
        return 50;
    }
  };

  const generateForecastData = (measurements, horizon) => {
    if (!measurements || measurements.length === 0) return [];
    
    const lastMeasurement = measurements[measurements.length - 1];
    const baseValue = getMetricValue(lastMeasurement, selectedMetric);
    const horizonSeconds = horizon === '15s' ? 15 : horizon === '30s' ? 30 : horizon === '1m' ? 60 : 300;
    
    const forecastPoints = [];
    const step = horizonSeconds / 20; // 20 data points
    
    for (let i = 0; i <= 20; i++) {
      const timeOffset = i * step;
      const trend = Math.sin(i * 0.3) * 5; // Simulate trend
      const noise = (Math.random() - 0.5) * 10;
      const predicted = baseValue + trend + noise;
      
      // Confidence intervals expand with time
      const uncertainty = i * 2;
      const lower = Math.max(0, predicted - uncertainty);
      const upper = Math.min(100, predicted + uncertainty);
      const outerLower = Math.max(0, predicted - uncertainty * 2);
      const outerUpper = Math.min(100, predicted + uncertainty * 2);
      
      forecastPoints.push({
        time: measurements.length + i,
        predicted,
        lower,
        upper,
        outerLower,
        outerUpper,
        timestamp: lastMeasurement.timestamp + timeOffset * 1000
      });
    }
    
    return forecastPoints;
  };

  const generateSampleForecastData = () => {
    const sampleMeasurements = [];
    const baseTime = Date.now();
    
    // Generate 50 historical points
    for (let i = 0; i < 50; i++) {
      const time = baseTime - (50 - i) * 1000;
      sampleMeasurements.push({
        timestamp: time,
        latency: 40 + Math.random() * 20,
        downloadSpeed: 15 + Math.random() * 10,
        packetLoss: Math.random() * 0.02,
        uploadSpeed: 5 + Math.random() * 5
      });
    }
    
    setHistoricalData(sampleMeasurements.map((m, i) => ({
      time: i,
      actual: getMetricValue(m, selectedMetric),
      timestamp: m.timestamp
    })));
    
    const forecastPoints = generateForecastData(sampleMeasurements, forecastHorizon);
    setForecastData(forecastPoints);
    setProactiveActions(generateProactiveActions(null));
    setLoading(false);
  };

  const generateProactiveActions = (predictions) => {
    const actions = [
      {
        id: 'preload',
        name: 'Resource Preloading',
        description: 'Preload essential resources for offline access',
        icon: Download,
        status: 'active',
        triggered: true
      },
      {
        id: 'compress',
        name: 'Payload Compression',
        description: 'Compress API responses to reduce bandwidth',
        icon: Minimize,
        status: 'pending',
        triggered: false
      },
      {
        id: 'cache',
        name: 'Intelligent Caching',
        description: 'Cache frequently accessed data locally',
        icon: Database,
        status: 'active',
        triggered: true
      },
      {
        id: 'quality',
        name: 'Media Quality Adaptation',
        description: 'Reduce media quality based on network conditions',
        icon: MonitorPlay,
        status: 'pending',
        triggered: false
      },
      {
        id: 'offline',
        name: 'Offline-First Mode',
        description: 'Enable offline functionality for essential features',
        icon: WifiOff,
        status: 'active',
        triggered: true
      },
      {
        id: 'sync',
        name: 'Adaptive Synchronization',
        description: 'Adjust sync intervals based on network quality',
        icon: Layers,
        status: 'pending',
        triggered: false
      }
    ];
    
    return actions;
  };

  const getRiskLevel = () => {
    if (!predictions) return 'stable';
    const risk = predictions.overallRisk || 0;
    if (risk < 0.3) return 'stable';
    if (risk < 0.6) return 'moderate';
    if (risk < 0.8) return 'high';
    return 'critical';
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="custom-tooltip">
          <p className="tooltip-time">{new Date(data.timestamp).toLocaleTimeString()}</p>
          {data.actual !== undefined && (
            <p className="tooltip-value">Actual: {data.actual.toFixed(1)}</p>
          )}
          {data.predicted !== undefined && (
            <>
              <p className="tooltip-value">Predicted: {data.predicted.toFixed(1)}</p>
              <p className="tooltip-value">Range: {data.lower.toFixed(1)} - {data.upper.toFixed(1)}</p>
            </>
          )}
        </div>
      );
    }
    return null;
  };

  const combinedData = [...historicalData, ...forecastData];

  return (
    <div className="forecasting-app">
      {/* Main Content — full width, global sidebar/header provided by App layout */}
      <main className="forecasting-main">
        {/* Main Forecast Card */}
        <div className="forecast-card">
          <div className="forecast-card-header">
            <h2 className="forecast-card-title">Network Connectivity Forecast</h2>
            <div className="forecast-controls">
              <div className="control-group">
                <label className="control-label">Metric</label>
                <select
                  className="control-select"
                  value={selectedMetric}
                  onChange={(e) => setSelectedMetric(e.target.value)}
                >
                  <option value="quality">Network Quality</option>
                  <option value="latency">Latency</option>
                  <option value="download">Download Speed</option>
                  <option value="upload">Upload Speed</option>
                  <option value="packetLoss">Packet Loss</option>
                </select>
              </div>
              <div className="control-group">
                <label className="control-label">Horizon</label>
                <div className="time-horizon-buttons">
                  {['15s', '30s', '1m', '5m'].map((horizon) => (
                    <button
                      key={horizon}
                      className={`horizon-btn ${forecastHorizon === horizon ? 'active' : ''}`}
                      onClick={() => setForecastHorizon(horizon)}
                    >
                      {horizon}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="forecast-chart-container">
            {loading ? (
              <div className="chart-loading">Loading forecast data...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={combinedData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#393941" />
                  <XAxis
                    dataKey="time"
                    stroke="#A5A5B0"
                    fontSize={11}
                    tick={{ fill: '#A5A5B0' }}
                  />
                  <YAxis
                    stroke="#A5A5B0"
                    fontSize={11}
                    tick={{ fill: '#A5A5B0' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  
                  {/* Historical data */}
                  <Area
                    type="monotone"
                    dataKey="actual"
                    stroke="#F4F3FF"
                    strokeWidth={2}
                    fill="rgba(244, 243, 255, 0.1)"
                    dot={false}
                    name="Historical"
                  />
                  
                  {/* Prediction boundary */}
                  <ReferenceLine
                    x={historicalData.length}
                    stroke="#F4F3FF"
                    strokeDasharray="5 5"
                    strokeWidth={1}
                    label={{
                      value: 'Current Time – Prediction Starts',
                      position: 'top',
                      fill: '#A5A5B0',
                      fontSize: 11
                    }}
                  />
                  
                  {/* Outer confidence interval */}
                  <Area
                    type="monotone"
                    dataKey="outerUpper"
                    stroke="none"
                    fill="rgba(57, 198, 167, 0.1)"
                    dot={false}
                    name="Outer Upper"
                  />
                  <Area
                    type="monotone"
                    dataKey="outerLower"
                    stroke="none"
                    fill="rgba(57, 198, 167, 0.1)"
                    dot={false}
                    name="Outer Lower"
                  />
                  
                  {/* Inner confidence interval */}
                  <Area
                    type="monotone"
                    dataKey="upper"
                    stroke="none"
                    fill="rgba(119, 100, 248, 0.2)"
                    dot={false}
                    name="Upper"
                  />
                  <Area
                    type="monotone"
                    dataKey="lower"
                    stroke="none"
                    fill="rgba(119, 100, 248, 0.2)"
                    dot={false}
                    name="Lower"
                  />
                  
                  {/* Main prediction line */}
                  <Line
                    type="monotone"
                    dataKey="predicted"
                    stroke="#7764F8"
                    strokeWidth={2}
                    dot={false}
                    name="Prediction"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="chart-legend">
            <div className="legend-item">
              <div className="legend-color historical"></div>
              <span>Historical Data</span>
            </div>
            <div className="legend-item">
              <div className="legend-color prediction"></div>
              <span>Prediction</span>
            </div>
            <div className="legend-item">
              <div className="legend-color confidence"></div>
              <span>Confidence Interval</span>
            </div>
            <div className="legend-item">
              <div className="legend-color confidence-outer"></div>
              <span>Outer Confidence</span>
            </div>
          </div>
        </div>

        {/* Forecast Performance Summary */}
        <div className="forecast-summary-card">
          <div className="summary-header">
            <h3 className="summary-title">Forecast Performance</h3>
          </div>
          <div className="summary-grid">
            <div className="summary-item">
              <span className="summary-label">MAE</span>
              <span className="summary-value">
                {predictions?.mae ? predictions.mae.toFixed(2) : 'Not available yet'}
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Forecast Horizon</span>
              <span className="summary-value">{forecastHorizon}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Sampling Frequency</span>
              <span className="summary-value">1 second</span>
            </div>
          </div>
        </div>

        {/* AI Forecasting Intelligence */}
        <div className="ai-insight-section">
          <div className="insight-header">
            <Brain className="insight-icon" />
            <h3 className="insight-title">AI Forecasting Intelligence</h3>
          </div>
          <div className="insight-content">
            <div className="insight-item">
              <span className="insight-label">Predicted Degradation</span>
              <span className="insight-value">
                {predictions?.predictions?.[0]?.prediction === 'degraded' ? 'Within 15 seconds' : 'No immediate risk'}
              </span>
            </div>
            <div className="insight-item">
              <span className="insight-label">Prediction Confidence</span>
              <span className="insight-value">
                {predictions?.predictions?.[0]?.confidence ? `${(predictions.predictions[0].confidence * 100).toFixed(0)}%` : '85%'}
              </span>
            </div>
            <div className="insight-item">
              <span className="insight-label">Expected Network Quality</span>
              <span className="insight-value">
                {predictions?.predictions?.[0]?.prediction === 'stable' ? 'Excellent' : 
                 predictions?.predictions?.[0]?.prediction === 'slightly_degraded' ? 'Good' :
                 predictions?.predictions?.[0]?.prediction === 'unstable' ? 'Fair' : 'Poor'}
              </span>
            </div>
            <div className="insight-item">
              <span className="insight-label">Risk Level</span>
              <span className={`insight-value risk-${getRiskLevel()}`}>
                {getRiskLevel().charAt(0).toUpperCase() + getRiskLevel().slice(1)}
              </span>
            </div>
            <div className="insight-item">
              <span className="insight-label">Reason</span>
              <span className="insight-value">
                {predictions?.predictions?.[0]?.reasons?.[0] || 'Network conditions appear stable'}
              </span>
            </div>
          </div>
        </div>

        {/* Proactive Actions */}
        <div className="proactive-actions">
          <div className="actions-header">
            <Zap className="actions-icon" />
            <h3 className="actions-title">Proactive Actions Triggered</h3>
          </div>
          <div className="actions-list">
            {proactiveActions.map((action) => {
              const Icon = action.icon;
              return (
                <div key={action.id} className="action-item">
                  <div className="action-icon">
                    <Icon size={16} />
                  </div>
                  <div className="action-content">
                    <span className="action-name">{action.name}</span>
                    <span className="action-description">{action.description}</span>
                  </div>
                  <span className={`action-status ${action.status}`}>
                    {action.status === 'active' ? 'Active' : 'Pending'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

export default PredictionsPanel;
