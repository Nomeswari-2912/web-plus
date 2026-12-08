const express = require('express');
const router = express.Router();
const NetworkSession = require('../models/NetworkSession');
const Analytics = require('../models/Analytics');
const predictiveEngine = require('../services/predictiveEngine');
const resourceManager = require('../services/resourceManager');

/**
 * POST /api/network/measure
 * Record a network measurement
 */
router.post('/measure', async (req, res) => {
  try {
    const { sessionId, downloadSpeed, latency, packetLoss, connectionType, requestFailures } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId is required' });
    }

    const measurement = {
      downloadSpeed: parseFloat(downloadSpeed) || 0,
      latency: parseFloat(latency) || 0,
      packetLoss: parseFloat(packetLoss) || 0,
      connectionType: connectionType || 'unknown',
      requestFailures: parseInt(requestFailures) || 0
    };

    // Add measurement to session
    const session = await NetworkSession.addMeasurement(sessionId, measurement);

    // Record analytics
    await Analytics.record(sessionId, 'network_measurement', {
      ...measurement,
      timestamp: Date.now()
    });

    // Get predictions
    const predictions = await predictiveEngine.predict(session.measurements);

    // Get proactive actions
    const proactiveActions = resourceManager.generateProactiveActions(
      predictions,
      predictions.currentCondition
    );

    // Get priority action
    const priorityAction = resourceManager.getPriorityAction(
      predictions.currentCondition,
      predictions
    );

    // Calculate survival score
    const survivalScore = resourceManager.calculateSurvivalScore(
      session.measurements,
      predictions
    );

    res.json({
      success: true,
      measurement,
      predictions,
      proactiveActions,
      priorityAction,
      survivalScore,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error recording measurement:', error);
    res.status(500).json({ error: 'Failed to record measurement', message: error.message });
  }
});

/**
 * GET /api/network/analyze/:sessionId
 * Analyze network session and get comprehensive report
 */
router.get('/analyze/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await NetworkSession.getById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Get predictions
    const predictions = await predictiveEngine.predict(session.measurements);

    // Generate network DNA
    const networkDNA = resourceManager.generateNetworkDNA(session.measurements);

    // Create digital twin
    const digitalTwin = resourceManager.createDigitalTwin(session.measurements);

    // Get analytics stats
    const analyticsStats = await Analytics.getAggregatedStats(sessionId);

    // Calculate survival score
    const survivalScore = resourceManager.calculateSurvivalScore(
      session.measurements,
      predictions
    );

    res.json({
      success: true,
      session: {
        sessionId: session.sessionId,
        userId: session.userId,
        createdAt: session.createdAt,
        measurementCount: session.measurements?.length || 0
      },
      predictions,
      networkDNA,
      digitalTwin,
      analyticsStats,
      survivalScore,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error analyzing session:', error);
    res.status(500).json({ error: 'Failed to analyze session', message: error.message });
  }
});

/**
 * POST /api/network/simulate
 * Simulate network conditions
 */
router.post('/simulate', async (req, res) => {
  try {
    const { scenario, sessionId } = req.body;

    const scenarios = {
      'stable-wifi': {
        downloadSpeed: 25 + Math.random() * 10,
        latency: 20 + Math.random() * 10,
        packetLoss: Math.random() * 0.01,
        connectionType: 'wifi',
        description: 'Stable Wi-Fi connection'
      },
      'unstable-mobile': {
        downloadSpeed: 3 + Math.random() * 5,
        latency: 100 + Math.random() * 150,
        packetLoss: 0.02 + Math.random() * 0.05,
        connectionType: 'mobile',
        description: 'Unstable mobile data'
      },
      'weak-connectivity': {
        downloadSpeed: 0.5 + Math.random() * 1.5,
        latency: 300 + Math.random() * 200,
        packetLoss: 0.1 + Math.random() * 0.1,
        connectionType: 'weak',
        description: 'Weak connectivity'
      }
    };

    const selectedScenario = scenarios[scenario];
    if (!selectedScenario) {
      return res.status(400).json({ error: 'Invalid scenario' });
    }

    const simulatedMeasurement = {
      ...selectedScenario,
      timestamp: Date.now()
    };

    let predictions = null;
    let proactiveActions = null;
    let survivalScore = null;

    if (sessionId) {
      // Add to session if sessionId provided
      await NetworkSession.addMeasurement(sessionId, simulatedMeasurement);
      const session = await NetworkSession.getById(sessionId);

      predictions = await predictiveEngine.predict(session.measurements);
      proactiveActions = resourceManager.generateProactiveActions(
        predictions,
        predictions.currentCondition
      );
      survivalScore = resourceManager.calculateSurvivalScore(
        session.measurements,
        predictions
      );
    }

    res.json({
      success: true,
      scenario,
      description: selectedScenario.description,
      measurement: simulatedMeasurement,
      predictions,
      proactiveActions,
      survivalScore,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error simulating network:', error);
    res.status(500).json({ error: 'Failed to simulate network', message: error.message });
  }
});

/**
 * GET /api/network/dna/:sessionId
 * Get network DNA for a session
 */
router.get('/dna/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await NetworkSession.getById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const networkDNA = resourceManager.generateNetworkDNA(session.measurements);

    res.json({
      success: true,
      sessionId,
      networkDNA,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error getting network DNA:', error);
    res.status(500).json({ error: 'Failed to get network DNA', message: error.message });
  }
});

/**
 * GET /api/network/digital-twin/:sessionId
 * Get digital twin for a session
 */
router.get('/digital-twin/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await NetworkSession.getById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const digitalTwin = resourceManager.createDigitalTwin(session.measurements);

    res.json({
      success: true,
      sessionId,
      digitalTwin,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error getting digital twin:', error);
    res.status(500).json({ error: 'Failed to get digital twin', message: error.message });
  }
});

module.exports = router;
