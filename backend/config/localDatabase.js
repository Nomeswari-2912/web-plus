const fs = require('fs').promises;
const path = require('path');

// Local file-based storage for development without AWS
const DATA_DIR = path.join(__dirname, '..', 'data');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');
const ANALYTICS_FILE = path.join(DATA_DIR, 'analytics.json');

// Ensure data directory exists
async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

// Initialize files
async function initializeFiles() {
  await ensureDataDir();

  try {
    await fs.access(SESSIONS_FILE);
  } catch {
    await fs.writeFile(SESSIONS_FILE, JSON.stringify({}));
  }

  try {
    await fs.access(ANALYTICS_FILE);
  } catch {
    await fs.writeFile(ANALYTICS_FILE, JSON.stringify({}));
  }
}

// Read sessions
async function readSessions() {
  await initializeFiles();
  const data = await fs.readFile(SESSIONS_FILE, 'utf8');
  return JSON.parse(data);
}

// Write sessions
async function writeSessions(sessions) {
  await fs.writeFile(SESSIONS_FILE, JSON.stringify(sessions, null, 2));
}

// Read analytics
async function readAnalytics() {
  await initializeFiles();
  const data = await fs.readFile(ANALYTICS_FILE, 'utf8');
  return JSON.parse(data);
}

// Write analytics
async function writeAnalytics(analytics) {
  await fs.writeFile(ANALYTICS_FILE, JSON.stringify(analytics, null, 2));
}

// Local database interface that mimics DynamoDB
const localDB = {
  async put(params) {
    const table = params.TableName;
    const item = params.Item;

    if (table.includes('Sessions')) {
      const sessions = await readSessions();
      sessions[item.sessionId] = item;
      await writeSessions(sessions);
    } else if (table.includes('Analytics')) {
      const analytics = await readAnalytics();
      const key = `${item.sessionId}_${item.timestamp}`;
      analytics[key] = item;
      await writeAnalytics(analytics);
    }

    return Promise.resolve();
  },

  async get(params) {
    const table = params.TableName;
    const key = params.Key;

    if (table.includes('Sessions')) {
      const sessions = await readSessions();
      const item = sessions[key.sessionId];
      return Promise.resolve({ Item: item || null });
    }

    return Promise.resolve({ Item: null });
  },

  async update(params) {
    const table = params.TableName;
    const key = params.Key;

    if (table.includes('Sessions')) {
      const sessions = await readSessions();
      if (sessions[key.sessionId]) {
        Object.assign(sessions[key.sessionId], params.ExpressionAttributeValues);
        await writeSessions(sessions);
        return Promise.resolve({ Attributes: sessions[key.sessionId] });
      }
    }

    return Promise.resolve({ Attributes: null });
  },

  async delete(params) {
    const table = params.TableName;
    const key = params.Key;

    if (table.includes('Sessions')) {
      const sessions = await readSessions();
      delete sessions[key.sessionId];
      await writeSessions(sessions);
    } else if (table.includes('Analytics')) {
      const analytics = await readAnalytics();
      const sessionKey = key.sessionId;
      Object.keys(analytics).forEach(k => {
        if (k.startsWith(sessionKey)) {
          delete analytics[k];
        }
      });
      await writeAnalytics(analytics);
    }

    return Promise.resolve();
  },

  async query(params) {
    const table = params.TableName;

    if (table.includes('Sessions') && params.IndexName === 'UserIdIndex') {
      const sessions = await readSessions();
      const userId = params.ExpressionAttributeValues[':userId'];
      const items = Object.values(sessions)
        .filter(s => s.userId === userId)
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, params.Limit || 10);
      return Promise.resolve({ Items: items });
    }

    if (table.includes('Analytics')) {
      const analytics = await readAnalytics();
      const sessionId = params.ExpressionAttributeValues[':sessionId'];
      const items = Object.values(analytics)
        .filter(a => a.sessionId === sessionId)
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, params.Limit || 100);

      if (params.FilterExpression && params.ExpressionAttributeValues[':eventType']) {
        const eventType = params.ExpressionAttributeValues[':eventType'];
        const filtered = items.filter(a => a.eventType === eventType);
        return Promise.resolve({ Items: filtered });
      }

      return Promise.resolve({ Items: items });
    }

    return Promise.resolve({ Items: [] });
  },

  async scan(params) {
    const table = params.TableName;

    if (table.includes('Sessions')) {
      const sessions = await readSessions();
      let items = Object.values(sessions);

      if (params.FilterExpression && params.ExpressionAttributeValues[':isActive']) {
        items = items.filter(s => s.isActive === params.ExpressionAttributeValues[':isActive']);
      }

      return Promise.resolve({ Items: items });
    }

    if (table.includes('Analytics')) {
      const analytics = await readAnalytics();
      return Promise.resolve({ Items: Object.values(analytics) });
    }

    return Promise.resolve({ Items: [] });
  }
};

const TABLES = {
  NETWORK_SESSIONS: 'WebPulseNetworkSessions',
  ANALYTICS: 'WebPulseAnalytics'
};

// Wrap each method so the returned promise also exposes .promise() —
// this makes both `await db.op()` and `db.op().promise()` work,
// matching the AWS DocumentClient interface.
const wrappedDB = {};
for (const [name, fn] of Object.entries(localDB)) {
  wrappedDB[name] = (...args) => {
    const p = fn(...args);
    p.promise = () => p;
    return p;
  };
}

async function initializeTables() {
  await initializeFiles();
  console.log('Local database initialized successfully');
}

module.exports = {
  dynamodb: wrappedDB,
  TABLES,
  initializeTables
};
