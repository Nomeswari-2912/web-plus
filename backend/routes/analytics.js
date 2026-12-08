const express = require('express');
const router = express.Router();
const Analytics = require('../models/Analytics');

/**
 * POST /api/analytics/record
 * Record an analytics event
 */
router.post('/record', async (req, res) => {
  try {
    const { sessionId, eventType, data } = req.body;

    if (!sessionId || !eventType) {
      return res.status(400).json({ error: 'sessionId and eventType are required' });
    }

    const record = await Analytics.record(sessionId, eventType, data || {});

    res.json({
      success: true,
      record,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error recording analytics:', error);
    res.status(500).json({ error: 'Failed to record analytics', message: error.message });
  }
});

/**
 * GET /api/analytics/session/:sessionId
 * Get all analytics for a session
 */
router.get('/session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { limit } = req.query;

    const records = await Analytics.getBySession(sessionId, parseInt(limit) || 100);

    res.json({
      success: true,
      sessionId,
      records,
      count: records.length,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error getting session analytics:', error);
    res.status(500).json({ error: 'Failed to get session analytics', message: error.message });
  }
});

/**
 * GET /api/analytics/session/:sessionId/type/:eventType
 * Get analytics by event type for a session
 */
router.get('/session/:sessionId/type/:eventType', async (req, res) => {
  try {
    const { sessionId, eventType } = req.params;
    const { limit } = req.query;

    const records = await Analytics.getByType(sessionId, eventType, parseInt(limit) || 50);

    res.json({
      success: true,
      sessionId,
      eventType,
      records,
      count: records.length,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error getting analytics by type:', error);
    res.status(500).json({ error: 'Failed to get analytics by type', message: error.message });
  }
});

/**
 * GET /api/analytics/stats/:sessionId
 * Get aggregated statistics for a session
 */
router.get('/stats/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const stats = await Analytics.getAggregatedStats(sessionId);

    res.json({
      success: true,
      sessionId,
      stats,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error getting analytics stats:', error);
    res.status(500).json({ error: 'Failed to get analytics stats', message: error.message });
  }
});

/**
 * GET /api/analytics/performance/:sessionId
 * Get performance report
 */
router.get('/performance/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const stats = await Analytics.getAggregatedStats(sessionId);
    const records = await Analytics.getBySession(sessionId, 200);

    // Calculate before/after adaptation metrics
    const beforeAdaptation = records.filter(r => r.beforeAdaptation);
    const afterAdaptation = records.filter(r => r.afterAdaptation);

    const beforeAvgResponseTime = beforeAdaptation.length > 0
      ? beforeAdaptation.reduce((sum, r) => sum + (r.responseTime || 0), 0) / beforeAdaptation.length
      : 0;

    const afterAvgResponseTime = afterAdaptation.length > 0
      ? afterAdaptation.reduce((sum, r) => sum + (r.responseTime || 0), 0) / afterAdaptation.length
      : 0;

    const improvement = beforeAvgResponseTime > 0
      ? ((beforeAvgResponseTime - afterAvgResponseTime) / beforeAvgResponseTime) * 100
      : 0;

    const cacheHitRatio = stats.cacheHits + stats.cacheMisses > 0
      ? (stats.cacheHits / (stats.cacheHits + stats.cacheMisses)) * 100
      : 0;

    const performanceReport = {
      overall: {
        totalRecords: stats.totalRecords,
        averageResponseTime: stats.averageResponseTime,
        totalDataTransferred: stats.totalDataTransferred
      },
      adaptation: {
        beforeAvgResponseTime,
        afterAvgResponseTime,
        improvement: Math.max(improvement, 0),
        improvementPercentage: Math.round(Math.max(improvement, 0))
      },
      caching: {
        cacheHits: stats.cacheHits,
        cacheMisses: stats.cacheMisses,
        cacheHitRatio: Math.round(cacheHitRatio),
        cacheEfficiency: cacheHitRatio > 70 ? 'high' : cacheHitRatio > 40 ? 'medium' : 'low'
      },
      offline: {
        offlineOperations: stats.offlineOperations,
        syncOperations: stats.syncOperations,
        offlineSuccessRate: stats.offlineOperations > 0
          ? Math.round((stats.syncOperations / stats.offlineOperations) * 100)
          : 0
      },
      estimates: {
        timeSaved: Math.round(stats.cacheHits * 0.5), // Estimated seconds saved
        bandwidthSaved: Math.round(stats.totalDataTransferred * (cacheHitRatio / 100) * 0.3) // Estimated bytes saved
      }
    };

    res.json({
      success: true,
      sessionId,
      performanceReport,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error getting performance report:', error);
    res.status(500).json({ error: 'Failed to get performance report', message: error.message });
  }
});

module.exports = router;
