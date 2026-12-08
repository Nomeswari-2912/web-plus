class PredictiveEngine {
  constructor() {
    this.measurementWindow = 20; // Number of measurements to analyze
    this.predictionHorizons = [5, 15, 30]; // Seconds ahead
  }

  /**
   * Analyze network measurements and predict degradation
   */
  async predict(measurements) {
    if (!measurements || measurements.length < 5) {
      return this.getDefaultPrediction();
    }

    const recentMeasurements = measurements.slice(-this.measurementWindow);
    const trends = this.analyzeTrends(recentMeasurements);
    const volatility = this.calculateVolatility(recentMeasurements);
    const degradationRisk = this.calculateDegradationRisk(trends, volatility);

    const predictions = this.predictionHorizons.map(horizon => ({
      horizon,
      prediction: this.predictAtHorizon(degradationRisk, trends, horizon),
      confidence: this.calculateConfidence(recentMeasurements.length, volatility),
      reasons: this.generateReasons(trends, volatility, degradationRisk)
    }));

    return {
      currentCondition: this.getCurrentCondition(recentMeasurements),
      predictions,
      overallRisk: degradationRisk,
      trends,
      volatility,
      timestamp: Date.now()
    };
  }

  /**
   * Analyze trends in network metrics
   */
  analyzeTrends(measurements) {
    const downloadSpeeds = measurements.map(m => m.downloadSpeed || 0);
    const latencies = measurements.map(m => m.latency || 0);
    const packetLoss = measurements.map(m => m.packetLoss || 0);

    return {
      downloadSpeed: {
        current: downloadSpeeds[downloadSpeeds.length - 1],
        average: this.average(downloadSpeeds),
        trend: this.calculateTrend(downloadSpeeds),
        direction: downloadSpeeds[downloadSpeeds.length - 1] < this.average(downloadSpeeds) ? 'decreasing' : 'increasing'
      },
      latency: {
        current: latencies[latencies.length - 1],
        average: this.average(latencies),
        trend: this.calculateTrend(latencies),
        direction: latencies[latencies.length - 1] > this.average(latencies) ? 'increasing' : 'decreasing'
      },
      packetLoss: {
        current: packetLoss[packetLoss.length - 1],
        average: this.average(packetLoss),
        trend: this.calculateTrend(packetLoss),
        direction: packetLoss[packetLoss.length - 1] > this.average(packetLoss) ? 'increasing' : 'decreasing'
      }
    };
  }

  /**
   * Calculate volatility in measurements
   */
  calculateVolatility(measurements) {
    const downloadSpeeds = measurements.map(m => m.downloadSpeed || 0);
    const latencies = measurements.map(m => m.latency || 0);

    return {
      downloadSpeed: this.standardDeviation(downloadSpeeds),
      latency: this.standardDeviation(latencies),
      overall: (this.standardDeviation(downloadSpeeds) + this.standardDeviation(latencies)) / 2
    };
  }

  /**
   * Calculate overall degradation risk (0-1)
   */
  calculateDegradationRisk(trends, volatility) {
    let risk = 0;

    // Download speed decreasing increases risk
    if (trends.downloadSpeed.direction === 'decreasing') {
      risk += 0.3 * Math.abs(trends.downloadSpeed.trend);
    }

    // Latency increasing increases risk
    if (trends.latency.direction === 'increasing') {
      risk += 0.3 * Math.abs(trends.latency.trend);
    }

    // Packet loss increasing increases risk
    if (trends.packetLoss.direction === 'increasing') {
      risk += 0.2 * Math.abs(trends.packetLoss.trend);
    }

    // High volatility increases risk
    risk += 0.2 * (volatility.overall / 100);

    return Math.min(risk, 1);
  }

  /**
   * Predict network condition at specific horizon
   */
  predictAtHorizon(risk, trends, horizon) {
    const riskMultiplier = 1 + (horizon / 30) * 0.5;
    const adjustedRisk = risk * riskMultiplier;

    if (adjustedRisk > 0.7) {
      return 'degraded';
    } else if (adjustedRisk > 0.4) {
      return 'unstable';
    } else if (adjustedRisk > 0.2) {
      return 'slightly_degraded';
    }
    return 'stable';
  }

  /**
   * Calculate prediction confidence
   */
  calculateConfidence(measurementCount, volatility) {
    const dataFactor = Math.min(measurementCount / this.measurementWindow, 1);
    const volatilityFactor = Math.max(1 - (volatility.overall / 100), 0.3);
    return Math.round(dataFactor * volatilityFactor * 100);
  }

  /**
   * Generate reasons for prediction
   */
  generateReasons(trends, volatility, risk) {
    const reasons = [];

    if (trends.downloadSpeed.direction === 'decreasing') {
      reasons.push(`Download speed trending down (${trends.downloadSpeed.trend.toFixed(2)} MB/s per measurement)`);
    }

    if (trends.latency.direction === 'increasing') {
      reasons.push(`Latency trending up (${trends.latency.trend.toFixed(2)} ms per measurement)`);
    }

    if (trends.packetLoss.direction === 'increasing') {
      reasons.push(`Packet loss increasing (${(trends.packetLoss.trend * 100).toFixed(2)}% per measurement)`);
    }

    if (volatility.overall > 30) {
      reasons.push(`High network volatility detected (${volatility.overall.toFixed(2)})`);
    }

    if (risk > 0.6) {
      reasons.push('High probability of network degradation');
    }

    return reasons.length > 0 ? reasons : ['Network metrics within normal range'];
  }

  /**
   * Get current network condition
   */
  getCurrentCondition(measurements) {
    const latest = measurements[measurements.length - 1];
    const downloadSpeed = latest.downloadSpeed || 0;
    const latency = latest.latency || 0;
    const packetLoss = latest.packetLoss || 0;

    if (downloadSpeed < 1 || latency > 500 || packetLoss > 0.1) {
      return 'poor';
    } else if (downloadSpeed < 5 || latency > 200 || packetLoss > 0.05) {
      return 'fair';
    } else if (downloadSpeed < 10 || latency > 100) {
      return 'good';
    }
    return 'excellent';
  }

  /**
   * Calculate linear trend
   */
  calculateTrend(values) {
    const n = values.length;
    if (n < 2) return 0;

    const x = Array.from({ length: n }, (_, i) => i);
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * values[i], 0);
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    return slope;
  }

  /**
   * Calculate average
   */
  average(values) {
    return values.reduce((a, b) => a + b, 0) / values.length;
  }

  /**
   * Calculate standard deviation
   */
  standardDeviation(values) {
    const avg = this.average(values);
    const squareDiffs = values.map(value => Math.pow(value - avg, 2));
    const avgSquareDiff = this.average(squareDiffs);
    return Math.sqrt(avgSquareDiff);
  }

  /**
   * Get default prediction when insufficient data
   */
  getDefaultPrediction() {
    return {
      currentCondition: 'unknown',
      predictions: this.predictionHorizons.map(horizon => ({
        horizon,
        prediction: 'stable',
        confidence: 30,
        reasons: ['Insufficient data for accurate prediction']
      })),
      overallRisk: 0.1,
      trends: null,
      volatility: null,
      timestamp: Date.now()
    };
  }
}

module.exports = new PredictiveEngine();
