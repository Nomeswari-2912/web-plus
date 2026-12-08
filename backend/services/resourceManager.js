class ResourceManager {
  constructor() {
    this.resourceCache = new Map();
    this.priorityQueue = [];
    this.offlineQueue = [];
  }

  /**
   * Determine if resources should be preloaded based on network prediction
   */
  shouldPreload(prediction) {
    if (!prediction || !prediction.predictions) return false;

    // Preload if degradation predicted within 30 seconds
    const hasRisk = prediction.predictions.some(p =>
      p.prediction !== 'stable' && p.confidence > 50
    );

    return hasRisk;
  }

  /**
   * Get priority action based on network condition
   */
  getPriorityAction(networkCondition, prediction) {
    const actions = {
      excellent: { priority: 'normal', quality: 'high', compression: false },
      good: { priority: 'normal', quality: 'high', compression: false },
      fair: { priority: 'medium', quality: 'medium', compression: true },
      poor: { priority: 'high', quality: 'low', compression: true },
      unstable: { priority: 'high', quality: 'low', compression: true },
      degraded: { priority: 'critical', quality: 'low', compression: true },
      unknown: { priority: 'normal', quality: 'medium', compression: false }
    };

    const baseAction = actions[networkCondition] || actions.unknown;

    // Adjust based on prediction
    if (prediction && prediction.overallRisk > 0.6) {
      return {
        ...baseAction,
        priority: 'critical',
        quality: 'low',
        compression: true,
        offlineMode: true
      };
    }

    return baseAction;
  }

  /**
   * Generate proactive actions based on prediction
   */
  generateProactiveActions(prediction, currentNetworkState) {
    const actions = [];

    if (!prediction) return actions;

    const { overallRisk, predictions } = prediction;

    // High risk actions
    if (overallRisk > 0.6) {
      actions.push({
        type: 'preload',
        description: 'Preload critical resources',
        priority: 'high',
        resources: ['essential-css', 'core-js', 'key-components']
      });

      actions.push({
        type: 'cache',
        description: 'Cache all application data',
        priority: 'high',
        resources: ['api-data', 'user-preferences', 'static-assets']
      });

      actions.push({
        type: 'compress',
        description: 'Enable payload compression',
        priority: 'high',
        compressionLevel: 'maximum'
      });

      actions.push({
        type: 'quality_adjust',
        description: 'Reduce media quality',
        priority: 'medium',
        targetQuality: 'low'
      });

      actions.push({
        type: 'offline_mode',
        description: 'Activate offline-first mode',
        priority: 'critical'
      });
    }

    // Medium risk actions
    if (overallRisk > 0.3 && overallRisk <= 0.6) {
      actions.push({
        type: 'preload',
        description: 'Preload essential resources',
        priority: 'medium',
        resources: ['core-js', 'key-components']
      });

      actions.push({
        type: 'cache',
        description: 'Cache important data',
        priority: 'medium',
        resources: ['api-data', 'user-preferences']
      });

      actions.push({
        type: 'compress',
        description: 'Enable compression',
        priority: 'medium',
        compressionLevel: 'standard'
      });
    }

    // Low risk - maintenance actions
    if (overallRisk <= 0.3) {
      actions.push({
        type: 'maintain',
        description: 'Continue normal operations',
        priority: 'low'
      });
    }

    // Prediction-specific actions
    predictions.forEach(pred => {
      if (pred.prediction === 'degraded' && pred.confidence > 60) {
        actions.push({
          type: 'delay_non_critical',
          description: `Delay non-critical API calls (${pred_horizon}s)`,
          priority: 'medium',
          delay: pred.horizon * 1000
        });
      }
    });

    return actions;
  }

  /**
   * Calculate network survival score
   */
  calculateSurvivalScore(measurements, predictions) {
    if (!measurements || measurements.length === 0) return 50;

    const latest = measurements[measurements.length - 1];
    let score = 100;

    // Deduct for poor download speed
    if (latest.downloadSpeed < 1) score -= 40;
    else if (latest.downloadSpeed < 5) score -= 20;
    else if (latest.downloadSpeed < 10) score -= 10;

    // Deduct for high latency
    if (latest.latency > 500) score -= 30;
    else if (latest.latency > 200) score -= 15;
    else if (latest.latency > 100) score -= 5;

    // Deduct for packet loss
    if (latest.packetLoss > 0.1) score -= 20;
    else if (latest.packetLoss > 0.05) score -= 10;

    // Deduct for prediction risk
    if (predictions && predictions.overallRisk > 0.7) score -= 15;
    else if (predictions.overallRisk > 0.4) score -= 8;

    return Math.max(score, 0);
  }

  /**
   * Generate network DNA
   */
  generateNetworkDNA(measurements) {
    if (!measurements || measurements.length === 0) {
      return {
        signature: 'unknown',
        characteristics: [],
        pattern: 'insufficient_data'
      };
    }

    const speeds = measurements.map(m => m.downloadSpeed || 0);
    const latencies = measurements.map(m => m.latency || 0);
    const connectionTypes = measurements.map(m => m.connectionType || 'unknown');

    const avgSpeed = speeds.reduce((a, b) => a + b, 0) / speeds.length;
    const avgLatency = latencies.reduce((a, b) => a + b, 0) / latencies.length;
    const mostCommonConnection = this.getMostCommon(connectionTypes);

    const characteristics = [];

    if (avgSpeed > 20) characteristics.push('high_bandwidth');
    else if (avgSpeed > 5) characteristics.push('medium_bandwidth');
    else characteristics.push('low_bandwidth');

    if (avgLatency < 50) characteristics.push('low_latency');
    else if (avgLatency < 150) characteristics.push('medium_latency');
    else characteristics.push('high_latency');

    if (mostCommonConnection !== 'unknown') {
      characteristics.push(mostCommonConnection);
    }

    const volatility = this.calculateVolatility(speeds);
    if (volatility < 5) characteristics.push('stable');
    else if (volatility < 15) characteristics.push('moderately_stable');
    else characteristics.push('volatile');

    const signature = characteristics.join('_');

    return {
      signature,
      characteristics,
      pattern: this.detectPattern(measurements),
      metrics: {
        avgSpeed,
        avgLatency,
        volatility,
        mostCommonConnection
      }
    };
  }

  /**
   * Create network digital twin
   */
  createDigitalTwin(measurements) {
    if (!measurements || measurements.length === 0) {
      return {
        model: 'basic',
        accuracy: 0,
        parameters: {}
      };
    }

    const dna = this.generateNetworkDNA(measurements);
    const twin = {
      model: 'adaptive',
      accuracy: Math.min(measurements.length * 5, 95),
      dna: dna.signature,
      parameters: {
        baselineSpeed: dna.metrics.avgSpeed,
        baselineLatency: dna.metrics.avgLatency,
        volatilityIndex: dna.metrics.volatility,
        behaviorPattern: dna.pattern
      },
      simulationRules: this.generateSimulationRules(dna)
    };

    return twin;
  }

  /**
   * Generate simulation rules based on network DNA
   */
  generateSimulationRules(dna) {
    const rules = [];

    if (dna.characteristics.includes('volatile')) {
      rules.push({
        condition: 'high_variance',
        action: 'increase_monitoring_frequency',
        interval: 2000
      });
    }

    if (dna.characteristics.includes('low_bandwidth')) {
      rules.push({
        condition: 'speed_threshold',
        threshold: 2,
        action: 'enable_aggressive_compression'
      });
    }

    if (dna.characteristics.includes('high_latency')) {
      rules.push({
        condition: 'latency_threshold',
        threshold: 200,
        action: 'prefetch_critical_resources'
      });
    }

    return rules;
  }

  /**
   * Calculate volatility
   */
  calculateVolatility(values) {
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / values.length;
    return Math.sqrt(variance);
  }

  /**
   * Get most common value in array
   */
  getMostCommon(arr) {
    const counts = {};
    arr.forEach(val => {
      counts[val] = (counts[val] || 0) + 1;
    });
    return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
  }

  /**
   * Detect pattern in measurements
   */
  detectPattern(measurements) {
    if (measurements.length < 5) return 'insufficient_data';

    const speeds = measurements.map(m => m.downloadSpeed || 0);
    const trend = this.calculateTrend(speeds);

    if (Math.abs(trend) < 0.1) return 'stable';
    if (trend > 0.5) return 'improving';
    if (trend < -0.5) return 'degrading';
    if (this.calculateVolatility(speeds) > 10) return 'fluctuating';

    return 'normal';
  }

  /**
   * Calculate trend
   */
  calculateTrend(values) {
    const n = values.length;
    if (n < 2) return 0;

    const x = Array.from({ length: n }, (_, i) => i);
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * values[i], 0);
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);

    return (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  }
}

module.exports = new ResourceManager();
