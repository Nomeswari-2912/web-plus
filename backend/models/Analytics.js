const { dynamodb, TABLES } = require('../config/database');

class Analytics {
  static async record(sessionId, eventType, data) {
    const record = {
      sessionId,
      timestamp: Date.now(),
      eventType,
      ...data
    };

    const params = {
      TableName: TABLES.ANALYTICS,
      Item: record
    };

    await dynamodb.put(params).promise();
    return record;
  }

  static async getBySession(sessionId, limit = 100) {
    const params = {
      TableName: TABLES.ANALYTICS,
      KeyConditionExpression: 'sessionId = :sessionId',
      ExpressionAttributeValues: {
        ':sessionId': sessionId
      },
      ScanIndexForward: false,
      Limit: limit
    };

    const result = await dynamodb.query(params).promise();
    return result.Items;
  }

  static async getByType(sessionId, eventType, limit = 50) {
    const params = {
      TableName: TABLES.ANALYTICS,
      KeyConditionExpression: 'sessionId = :sessionId',
      FilterExpression: 'eventType = :eventType',
      ExpressionAttributeValues: {
        ':sessionId': sessionId,
        ':eventType': eventType
      },
      ScanIndexForward: false,
      Limit: limit
    };

    const result = await dynamodb.query(params).promise();
    return result.Items;
  }

  static async getAggregatedStats(sessionId) {
    const records = await this.getBySession(sessionId, 1000);

    const stats = {
      totalRecords: records.length,
      eventsByType: {},
      averageResponseTime: 0,
      totalDataTransferred: 0,
      cacheHits: 0,
      cacheMisses: 0,
      offlineOperations: 0,
      syncOperations: 0
    };

    let totalResponseTime = 0;
    let responseTimeCount = 0;

    records.forEach(record => {
      // Count by event type
      stats.eventsByType[record.eventType] = (stats.eventsByType[record.eventType] || 0) + 1;

      // Response time
      if (record.responseTime) {
        totalResponseTime += record.responseTime;
        responseTimeCount++;
      }

      // Data transferred
      if (record.dataTransferred) {
        stats.totalDataTransferred += record.dataTransferred;
      }

      // Cache stats
      if (record.cacheHit !== undefined) {
        if (record.cacheHit) stats.cacheHits++;
        else stats.cacheMisses++;
      }

      // Offline operations
      if (record.offlineMode) {
        stats.offlineOperations++;
      }

      // Sync operations
      if (record.synced) {
        stats.syncOperations++;
      }
    });

    if (responseTimeCount > 0) {
      stats.averageResponseTime = totalResponseTime / responseTimeCount;
    }

    return stats;
  }

  static async deleteOldRecords(beforeTimestamp) {
    const params = {
      TableName: TABLES.ANALYTICS,
      FilterExpression: 'timestamp < :beforeTimestamp',
      ExpressionAttributeValues: {
        ':beforeTimestamp': beforeTimestamp
      }
    };

    const result = await dynamodb.scan(params).promise();

    for (const item of result.Items) {
      await dynamodb.delete({
        TableName: TABLES.ANALYTICS,
        Key: {
          sessionId: item.sessionId,
          timestamp: item.timestamp
        }
      }).promise();
    }

    return result.Items.length;
  }
}

module.exports = Analytics;
