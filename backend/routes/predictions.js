const express = require('express');
const router = express.Router();
const NetworkSession = require('../models/NetworkSession');
const predictiveEngine = require('../services/predictiveEngine');
const resourceManager = require('../services/resourceManager');

/**
 * GET /api/predictions/:sessionId
 * Get predictions for a session
 */
router.get('/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await NetworkSession.getById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const predictions = await predictiveEngine.predict(session.measurements);

    res.json({
      success: true,
      sessionId,
      predictions,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error getting predictions:', error);
    res.status(500).json({ error: 'Failed to get predictions', message: error.message });
  }
});

/**
 * POST /api/predictions/proactive-actions
 * Get proactive actions based on prediction
 */
router.post('/proactive-actions', async (req, res) => {
  try {
    const { sessionId, prediction } = req.body;

    let predictions = prediction;
    let currentCondition = 'unknown';

    if (sessionId) {
      const session = await NetworkSession.getById(sessionId);
      if (session) {
        predictions = await predictiveEngine.predict(session.measurements);
        currentCondition = predictions.currentCondition;
      }
    }

    const proactiveActions = resourceManager.generateProactiveActions(
      predictions,
      currentCondition
    );

    res.json({
      success: true,
      proactiveActions,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error getting proactive actions:', error);
    res.status(500).json({ error: 'Failed to get proactive actions', message: error.message });
  }
});

/**
 * GET /api/predictions/survival-score/:sessionId
 * Get network survival score
 */
router.get('/survival-score/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await NetworkSession.getById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const predictions = await predictiveEngine.predict(session.measurements);
    const survivalScore = resourceManager.calculateSurvivalScore(
      session.measurements,
      predictions
    );

    res.json({
      success: true,
      sessionId,
      survivalScore,
      recommendations: getSurvivalRecommendations(survivalScore),
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error getting survival score:', error);
    res.status(500).json({ error: 'Failed to get survival score', message: error.message });
  }
});

/**
 * GET /api/predictions/priority-brain/:sessionId
 * Get smart priority brain recommendations
 */
router.get('/priority-brain/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await NetworkSession.getById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const predictions = await predictiveEngine.predict(session.measurements);
    const priorityAction = resourceManager.getPriorityAction(
      predictions.currentCondition,
      predictions
    );

    const priorityBrain = {
      currentCondition: predictions.currentCondition,
      priorityAction,
      queuedOperations: session.syncQueue?.length || 0,
      recommendations: generatePriorityRecommendations(predictions, priorityAction),
      resourcePrioritization: getResourcePrioritization(predictions, priorityAction)
    };

    res.json({
      success: true,
      sessionId,
      priorityBrain,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error getting priority brain:', error);
    res.status(500).json({ error: 'Failed to get priority brain', message: error.message });
  }
});

/**
 * GET /api/predictions/recovery-intelligence/:sessionId
 * Get recovery intelligence recommendations
 */
router.get('/recovery-intelligence/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await NetworkSession.getById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const measurements = session.measurements || [];
    const syncQueue = session.syncQueue || [];

    // Analyze recovery patterns
    const recentMeasurements = measurements.slice(-10);
    const isRecovering = recentMeasurements.length >= 2 &&
      recentMeasurements[recentMeasurements.length - 1].downloadSpeed >
      recentMeasurements[0].downloadSpeed;

    const recoveryIntelligence = {
      isRecovering,
      syncQueueSize: syncQueue.length,
      estimatedSyncTime: calculateEstimatedSyncTime(syncQueue.length, recentMeasurements),
      recoveryStrategy: determineRecoveryStrategy(isRecovering, syncQueue.length),
      steps: generateRecoverySteps(isRecovering, syncQueue.length)
    };

    res.json({
      success: true,
      sessionId,
      recoveryIntelligence,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error getting recovery intelligence:', error);
    res.status(500).json({ error: 'Failed to get recovery intelligence', message: error.message });
  }
});

// Helper functions

function getSurvivalRecommendations(score) {
  if (score >= 80) {
    return ['Network is healthy', 'Continue normal operations', 'Monitor periodically'];
  } else if (score >= 60) {
    return ['Network is stable', 'Consider caching important resources', 'Monitor closely'];
  } else if (score >= 40) {
    return ['Network degrading', 'Enable proactive measures', 'Preload critical resources'];
  } else if (score >= 20) {
    return ['Network poor', 'Activate offline mode', 'Delay non-critical operations'];
  } else {
    return ['Network critical', 'Emergency offline mode', 'Stop all non-essential operations'];
  }
}

function generatePriorityRecommendations(predictions, priorityAction) {
  const recommendations = [];

  if (priorityAction.priority === 'critical') {
    recommendations.push({
      action: 'pause_non_essential',
      reason: 'Network condition critical',
      priority: 1
    });
    recommendations.push({
      action: 'sync_immediately',
      reason: 'Sync pending operations before connection loss',
      priority: 2
    });
  }

  if (priorityAction.compression) {
    recommendations.push({
      action: 'enable_compression',
      reason: 'Reduce bandwidth usage',
      priority: 3
    });
  }

  if (priorityAction.quality === 'low') {
    recommendations.push({
      action: 'reduce_media_quality',
      reason: 'Optimize for poor network',
      priority: 4
    });
  }

  return recommendations;
}

function getResourcePrioritization(predictions, priorityAction) {
  const prioritization = {
    critical: ['authentication', 'user-data', 'essential-apis'],
    high: ['core-ui', 'navigation', 'critical-features'],
    medium: ['analytics', 'recommendations', 'non-critical-apis'],
    low: ['background-sync', 'telemetry', 'optional-content']
  };

  if (priorityAction.priority === 'critical') {
    return {
      loadNow: prioritization.critical,
      loadLater: [...prioritization.high, ...prioritization.medium],
      skip: prioritization.low
    };
  } else if (priorityAction.priority === 'high') {
    return {
      loadNow: [...prioritization.critical, ...prioritization.high],
      loadLater: prioritization.medium,
      skip: prioritization.low
    };
  } else {
    return {
      loadNow: [...prioritization.critical, ...prioritization.high, ...prioritization.medium],
      loadLater: prioritization.low,
      skip: []
    };
  }
}

function calculateEstimatedSyncTime(queueSize, measurements) {
  if (queueSize === 0) return 0;

  const latestSpeed = measurements.length > 0
    ? measurements[measurements.length - 1].downloadSpeed || 1
    : 1;

  // Estimate: each operation takes ~2 seconds at 1 MB/s
  const timePerOperation = 2 / latestSpeed;
  return Math.round(queueSize * timePerOperation);
}

function determineRecoveryStrategy(isRecovering, queueSize) {
  if (isRecovering && queueSize > 0) {
    return 'immediate_sync';
  } else if (isRecovering && queueSize === 0) {
    return 'normal_operations';
  } else if (!isRecovering && queueSize > 10) {
    return 'batch_sync_when_stable';
  } else {
    return 'wait_for_stability';
  }
}

function generateRecoverySteps(isRecovering, queueSize) {
  const steps = [];

  if (isRecovering) {
    steps.push({
      step: 1,
      action: 'Validate connection stability',
      status: 'in_progress'
    });

    if (queueSize > 0) {
      steps.push({
        step: 2,
        action: `Sync ${queueSize} pending operations`,
        status: 'pending'
      });
    }

    steps.push({
      step: queueSize > 0 ? 3 : 2,
      action: 'Resume normal operations',
      status: 'pending'
    });
  } else {
    steps.push({
      step: 1,
      action: 'Monitor network for recovery signs',
      status: 'in_progress'
    });

    if (queueSize > 0) {
      steps.push({
        step: 2,
        action: 'Queue operations locally',
        status: 'pending'
      });
    }

    steps.push({
      step: 3,
      action: 'Maintain offline functionality',
      status: 'pending'
    });
  }

  return steps;
}

module.exports = router;
