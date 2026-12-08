const { dynamodb, TABLES } = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class NetworkSession {
  static async create(userId, initialData = {}) {
    const sessionId = uuidv4();
    const session = {
      sessionId,
      userId: userId || `user_${sessionId}`,
      createdAt: Date.now(),
      lastUpdated: Date.now(),
      isActive: true,
      ...initialData
    };

    const params = {
      TableName: TABLES.NETWORK_SESSIONS,
      Item: session
    };

    await dynamodb.put(params);
    return session;
  }

  static async getById(sessionId) {
    const params = {
      TableName: TABLES.NETWORK_SESSIONS,
      Key: { sessionId }
    };

    const result = await dynamodb.get(params);
    return result.Item;
  }

  static async getByUserId(userId) {
    const params = {
      TableName: TABLES.NETWORK_SESSIONS,
      IndexName: 'UserIdIndex',
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId
      },
      ScanIndexForward: false,
      Limit: 10
    };

    const result = await dynamodb.query(params);
    return result.Items;
  }

  static async update(sessionId, updates) {
    const params = {
      TableName: TABLES.NETWORK_SESSIONS,
      Key: { sessionId },
      UpdateExpression: 'SET ' + Object.keys(updates).map(key => `${key} = :${key}`).join(', '),
      ExpressionAttributeValues: Object.keys(updates).reduce((acc, key) => {
        acc[`:${key}`] = updates[key];
        return acc;
      }, {}),
      ReturnValues: 'ALL_NEW'
    };

    const result = await dynamodb.update(params);
    return result.Attributes;
  }

  static async addMeasurement(sessionId, measurement) {
    const session = await this.getById(sessionId);
    if (!session) throw new Error('Session not found');

    const measurements = session.measurements || [];
    measurements.push({
      ...measurement,
      timestamp: Date.now()
    });

    // Keep only last 100 measurements
    const limitedMeasurements = measurements.slice(-100);

    return this.update(sessionId, {
      measurements: limitedMeasurements,
      lastUpdated: Date.now()
    });
  }

  static async delete(sessionId) {
    const params = {
      TableName: TABLES.NETWORK_SESSIONS,
      Key: { sessionId }
    };

    await dynamodb.delete(params);
  }

  static async getAllActive() {
    const params = {
      TableName: TABLES.NETWORK_SESSIONS,
      FilterExpression: 'isActive = :isActive',
      ExpressionAttributeValues: {
        ':isActive': true
      }
    };

    const result = await dynamodb.scan(params);
    return result.Items;
  }
}

module.exports = NetworkSession;
