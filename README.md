# WebPulse - AI-Powered Predictive Network-Aware Application

A comprehensive, intelligent network-aware application that predicts upcoming connectivity degradation and proactively adapts its operations before the network becomes slow.

## Features

### Core Capabilities
- **Personalized Network Intelligence**: Unique session IDs, real-time network monitoring, individual network behavior profiles
- **AI Predictive Engine**: Predicts network degradation within 5, 15, and 30 seconds with confidence scores
- **Proactive Resource Manager**: Preloads resources, delays non-critical APIs, compresses payloads, adjusts media quality
- **Adaptive Synchronization**: Changes sync intervals based on network quality, maintains local operation queue
- **Offline-First Execution**: Service worker, Cache API, IndexedDB integration

### Unique Features
- **Network DNA**: Unique fingerprint of your network behavior
- **Network Digital Twin**: Virtual representation for simulation and prediction
- **Smart Priority Brain**: Intelligent resource prioritization based on network conditions
- **Recovery Intelligence**: Optimized sync strategies when connectivity returns
- **Network Survival Score**: Overall resilience metric (0-100)
- **Performance Analytics**: Before/after adaptation metrics, cache hit ratios, time/bandwidth savings

### Interactive Network Simulator
Three simulation scenarios:
- Stable Wi-Fi
- Unstable Mobile Data
- Weak Connectivity

## Tech Stack

### Frontend
- React.js 18
- Recharts (data visualization)
- Framer Motion (animations)
- Lucide React (icons)
- Axios (HTTP client)
- Service Worker (offline capabilities)

### Backend
- Node.js with Express
- AWS DynamoDB (persistent storage)
- AWS SDK (DynamoDB integration)
- CORS (cross-origin requests)
- Helmet (security headers)
- Compression (response compression)

## Project Structure

```
web server/
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   └── service-worker.js
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.js
│   │   │   ├── NetworkMonitor.js
│   │   │   ├── PredictionsPanel.js
│   │   │   ├── ProactiveActions.js
│   │   │   ├── NetworkSimulator.js
│   │   │   ├── PerformanceAnalytics.js
│   │   │   ├── NetworkDNA.js
│   │   │   ├── DigitalTwin.js
│   │   │   ├── SurvivalScore.js
│   │   │   ├── PriorityBrain.js
│   │   │   ├── RecoveryIntelligence.js
│   │   │   ├── Header.js
│   │   │   ├── Sidebar.js
│   │   │   ├── NetworkChart.js
│   │   │   ├── PredictionTimeline.js
│   │   │   └── ActionTimeline.js
│   │   ├── App.js
│   │   ├── index.js
│   │   ├── index.css
│   │   └── App.css
│   └── package.json
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── models/
│   │   ├── NetworkSession.js
│   │   └── Analytics.js
│   ├── routes/
│   │   ├── network.js
│   │   ├── sessions.js
│   │   ├── analytics.js
│   │   └── predictions.js
│   ├── services/
│   │   ├── predictiveEngine.js
│   │   └── resourceManager.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- AWS Account with DynamoDB access (optional - local file-based storage available)

### Backend Setup

**Option 1: Local File-Based Storage (No AWS Required)**

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the backend server (will use local file storage automatically):
```bash
npm start
# For development with auto-reload:
npm run dev
```

**Option 2: AWS DynamoDB (Optional)**

If you want to use AWS DynamoDB instead of local storage:

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your AWS credentials:
```
PORT=5000
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here
DYNAMODB_TABLE_NETWORK_SESSIONS=WebPulseNetworkSessions
DYNAMODB_TABLE_ANALYTICS=WebPulseAnalytics
```

4. Start the backend server:
```bash
npm start
# For development with auto-reload:
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the React development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

### Quick Start (From Root Directory)

For convenience, you can use the root package.json scripts:

1. Install all dependencies:
```bash
npm run install:all
```

2. Start both backend and frontend:
```bash
npm start
# For development with auto-reload on backend:
npm run dev
```

### AWS DynamoDB Setup (Optional)

If you choose to use AWS DynamoDB instead of local file storage, the backend will automatically create the required DynamoDB tables on first run if they don't exist. Alternatively, you can create them manually:

**Network Sessions Table:**
- Table Name: `WebPulseNetworkSessions`
- Partition Key: `sessionId` (String)
- GSI: `UserIdIndex` (Partition Key: `userId`)

**Analytics Table:**
- Table Name: `WebPulseAnalytics`
- Partition Key: `sessionId` (String)
- Sort Key: `timestamp` (Number)

## API Endpoints

### Sessions
- `POST /api/sessions/create` - Create new session
- `GET /api/sessions/:sessionId` - Get session by ID
- `GET /api/sessions/user/:userId` - Get all sessions for user
- `PUT /api/sessions/:sessionId/sync-queue` - Add to sync queue
- `POST /api/sessions/:sessionId/sync` - Process sync queue
- `PUT /api/sessions/:sessionId/offline-cache` - Update offline cache
- `DELETE /api/sessions/:sessionId` - Delete session

### Network
- `POST /api/network/measure` - Record network measurement
- `GET /api/network/analyze/:sessionId` - Analyze network session
- `POST /api/network/simulate` - Simulate network conditions
- `GET /api/network/dna/:sessionId` - Get network DNA
- `GET /api/network/digital-twin/:sessionId` - Get digital twin

### Predictions
- `GET /api/predictions/:sessionId` - Get predictions
- `POST /api/predictions/proactive-actions` - Get proactive actions
- `GET /api/predictions/survival-score/:sessionId` - Get survival score
- `GET /api/predictions/priority-brain/:sessionId` - Get priority brain
- `GET /api/predictions/recovery-intelligence/:sessionId` - Get recovery intelligence

### Analytics
- `POST /api/analytics/record` - Record analytics event
- `GET /api/analytics/session/:sessionId` - Get session analytics
- `GET /api/analytics/session/:sessionId/type/:eventType` - Get by event type
- `GET /api/analytics/stats/:sessionId` - Get aggregated stats
- `GET /api/analytics/performance/:sessionId` - Get performance report

## Usage

1. **Start Monitoring**: Navigate to the Network Monitor section and click "Start Monitoring"
2. **View Predictions**: Check the AI Predictions panel to see network degradation forecasts
3. **Run Simulations**: Use the Network Simulator to test different network scenarios
4. **Analyze Performance**: View Performance Analytics to see adaptation improvements
5. **Check Network DNA**: View your unique network fingerprint and behavior patterns

## UI Design

The application features a premium, futuristic SaaS dashboard with:
- Dark navy background (#0a0e1a)
- Purple, cyan, and electric blue accents
- Animated network visualizations
- Live monitoring charts
- Prediction timeline
- Proactive action timeline
- Responsive desktop and mobile layouts

## Offline Capabilities

The application includes a service worker for:
- Caching essential resources
- Offline page access
- Background synchronization
- Push notifications for network alerts

## Notes

- Each user session generates unique predictions based on their network behavior
- No two users will see identical results for the same scenario
- The AI predictive engine uses trend analysis and volatility metrics
- Proactive actions are automatically triggered based on prediction confidence
- All dashboard sections work independently

## License

ISC
