// Check if AWS credentials are configured
const hasAwsCredentials = process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY;

if (hasAwsCredentials) {
  // Use AWS DynamoDB
  const AWS = require('aws-sdk');

  AWS.config.update({
    region: process.env.AWS_REGION || 'us-east-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  });

  if (process.env.DYNAMODB_ENDPOINT) {
    AWS.config.update({
      endpoint: process.env.DYNAMODB_ENDPOINT
    });
  }

  const dynamodb = new AWS.DynamoDB.DocumentClient();

  const TABLES = {
    NETWORK_SESSIONS: process.env.DYNAMODB_TABLE_NETWORK_SESSIONS || 'WebPulseNetworkSessions',
    ANALYTICS: process.env.DYNAMODB_TABLE_ANALYTICS || 'WebPulseAnalytics'
  };

  async function initializeTables() {
    const db = new AWS.DynamoDB();

    try {
      const sessionsTableExists = await checkTableExists(db, TABLES.NETWORK_SESSIONS);
      if (!sessionsTableExists) {
        console.log(`Creating table: ${TABLES.NETWORK_SESSIONS}`);
        await db.createTable({
          TableName: TABLES.NETWORK_SESSIONS,
          KeySchema: [{ AttributeName: 'sessionId', KeyType: 'HASH' }],
          AttributeDefinitions: [
            { AttributeName: 'sessionId', AttributeType: 'S' },
            { AttributeName: 'userId', AttributeType: 'S' }
          ],
          GlobalSecondaryIndexes: [
            {
              IndexName: 'UserIdIndex',
              KeySchema: [{ AttributeName: 'userId', KeyType: 'HASH' }],
              Projection: { ProjectionType: 'ALL' },
              ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 }
            }
          ],
          ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 }
        }).promise();
        await waitForTableActive(db, TABLES.NETWORK_SESSIONS);
      }

      const analyticsTableExists = await checkTableExists(db, TABLES.ANALYTICS);
      if (!analyticsTableExists) {
        console.log(`Creating table: ${TABLES.ANALYTICS}`);
        await db.createTable({
          TableName: TABLES.ANALYTICS,
          KeySchema: [
            { AttributeName: 'sessionId', KeyType: 'HASH' },
            { AttributeName: 'timestamp', KeyType: 'RANGE' }
          ],
          AttributeDefinitions: [
            { AttributeName: 'sessionId', AttributeType: 'S' },
            { AttributeName: 'timestamp', AttributeType: 'N' }
          ],
          ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 }
        }).promise();
        await waitForTableActive(db, TABLES.ANALYTICS);
      }

      console.log('DynamoDB tables initialized successfully');
    } catch (error) {
      console.error('Error initializing DynamoDB tables:', error);
    }
  }

  async function checkTableExists(db, tableName) {
    try {
      await db.describeTable({ TableName: tableName }).promise();
      return true;
    } catch (error) {
      if (error.code === 'ResourceNotFoundException') return false;
      throw error;
    }
  }

  async function waitForTableActive(db, tableName) {
    let status = 'CREATING';
    while (status !== 'ACTIVE') {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const result = await db.describeTable({ TableName: tableName }).promise();
      status = result.Table.TableStatus;
      console.log(`Table ${tableName} status: ${status}`);
    }
  }

  module.exports = {
    dynamodb,
    TABLES,
    initializeTables
  };
} else {
  // Use local file-based storage
  console.log('AWS credentials not configured. Using local file-based storage.');
  module.exports = require('./localDatabase');
}
