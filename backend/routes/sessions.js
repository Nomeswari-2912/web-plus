const express = require('express');
const router = express.Router();
const NetworkSession = require('../models/NetworkSession');
const { v4: uuidv4 } = require('uuid');

/**
 * POST /api/sessions/create
 * Create a new network session
 */
router.post('/create', async (req, res) => {
  try {
    const { userId, userAgent, initialData } = req.body;

    const sessionId = uuidv4();
    const sessionData = {
      userId: userId || `user_${sessionId}`,
      userAgent,
      initialNetworkData: initialData,
      measurements: [],
      syncQueue: [],
      offlineCache: {}
    };

    const session = await NetworkSession.create(sessionData.userId, sessionData);

    res.json({
      success: true,
      session: {
        sessionId: session.sessionId,
        userId: session.userId,
        createdAt: session.createdAt
      },
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error creating session:', error);
    res.status(500).json({ error: 'Failed to create session', message: error.message });
  }
});

/**
 * GET /api/sessions/:sessionId
 * Get session by ID
 */
router.get('/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await NetworkSession.getById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json({
      success: true,
      session: {
        sessionId: session.sessionId,
        userId: session.userId,
        createdAt: session.createdAt,
        lastUpdated: session.lastUpdated,
        isActive: session.isActive,
        measurementCount: session.measurements?.length || 0
      },
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error getting session:', error);
    res.status(500).json({ error: 'Failed to get session', message: error.message });
  }
});

/**
 * GET /api/sessions/user/:userId
 * Get all sessions for a user
 */
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const sessions = await NetworkSession.getByUserId(userId);

    res.json({
      success: true,
      userId,
      sessions: sessions.map(s => ({
        sessionId: s.sessionId,
        createdAt: s.createdAt,
        lastUpdated: s.lastUpdated,
        measurementCount: s.measurements?.length || 0
      })),
      count: sessions.length,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error getting user sessions:', error);
    res.status(500).json({ error: 'Failed to get user sessions', message: error.message });
  }
});

/**
 * PUT /api/sessions/:sessionId/sync-queue
 * Add operation to sync queue
 */
router.put('/:sessionId/sync-queue', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { operation } = req.body;

    const session = await NetworkSession.getById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const syncQueue = session.syncQueue || [];
    syncQueue.push({
      ...operation,
      queuedAt: Date.now()
    });

    const updatedSession = await NetworkSession.update(sessionId, {
      syncQueue
    });

    res.json({
      success: true,
      queueLength: syncQueue.length,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error adding to sync queue:', error);
    res.status(500).json({ error: 'Failed to add to sync queue', message: error.message });
  }
});

/**
 * POST /api/sessions/:sessionId/sync
 * Process sync queue
 */
router.post('/:sessionId/sync', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await NetworkSession.getById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const syncQueue = session.syncQueue || [];
    const processedItems = [];

    // Process queue items (simulate sync)
    for (const item of syncQueue) {
      processedItems.push({
        ...item,
        syncedAt: Date.now(),
        status: 'synced'
      });
    }

    // Clear queue
    const updatedSession = await NetworkSession.update(sessionId, {
      syncQueue: [],
      lastSynced: Date.now()
    });

    res.json({
      success: true,
      processedCount: processedItems.length,
      processedItems,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error syncing session:', error);
    res.status(500).json({ error: 'Failed to sync session', message: error.message });
  }
});

/**
 * PUT /api/sessions/:sessionId/offline-cache
 * Update offline cache
 */
router.put('/:sessionId/offline-cache', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { cache } = req.body;

    const session = await NetworkSession.getById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const offlineCache = {
      ...session.offlineCache,
      ...cache,
      lastUpdated: Date.now()
    };

    const updatedSession = await NetworkSession.update(sessionId, {
      offlineCache
    });

    res.json({
      success: true,
      cacheSize: Object.keys(offlineCache).length,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error updating offline cache:', error);
    res.status(500).json({ error: 'Failed to update offline cache', message: error.message });
  }
});

/**
 * DELETE /api/sessions/:sessionId
 * Delete a session
 */
router.delete('/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    await NetworkSession.delete(sessionId);

    res.json({
      success: true,
      message: 'Session deleted',
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error deleting session:', error);
    res.status(500).json({ error: 'Failed to delete session', message: error.message });
  }
});

module.exports = router;
