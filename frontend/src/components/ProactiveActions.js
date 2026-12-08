import React, { useState, useEffect } from 'react';
import {
  Play,
  Package,
  Clock,
  TrendingUp,
  Database,
  GitBranch,
  File,
  Image,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Trophy,
  Zap,
  Download,
  Brain
} from 'lucide-react';
import './ProactiveActions.css';

function ProactiveActions({ sessionId }) {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    actionsExecuted: 0,
    resourcesOptimized: 0,
    avgActionTime: '0ms',
    performancePreserved: '0%',
    bandwidthSaved: '0 MB'
  });
  const [actions, setActions] = useState([]);
  const [workflow, setWorkflow] = useState([]);
  const [decision, setDecision] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [activities, setActivities] = useState([]);
  const [outcomes, setOutcomes] = useState({
    performancePreserved: '0%',
    bandwidthSaved: '0 MB',
    actionsExecuted: 0,
    offlineOperations: 0
  });
  const [automationStatus, setAutomationStatus] = useState('active');
  const [reviewDetail, setReviewDetail] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    if (sessionId) {
      loadProactiveData();
    } else {
      generateSampleData();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const loadProactiveData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/network/analyze/${sessionId}`);
      const data = await response.json();

      if (data.success) {
        updateMetricsFromData(data);
        generateActionsFromPredictions(data.predictions);
        generateWorkflowSteps(data.predictions);
        generateDecisionFromPredictions(data.predictions);
        generateActivities();
        generateOutcomes(data);
      } else {
        generateSampleData();
      }
    } catch (error) {
      console.error('Failed to load proactive data:', error);
      generateSampleData();
    } finally {
      setLoading(false);
    }
  };

  const generateSampleData = () => {
    setMetrics({
      actionsExecuted: 24,
      resourcesOptimized: 18,
      avgActionTime: '245ms',
      performancePreserved: '94%',
      bandwidthSaved: '2.4 GB'
    });

    setActions([
      {
        id: 1,
        name: 'Essential Resource Preloading',
        icon: Download,
        progress: { current: 6, total: 8 },
        status: 'in-progress',
        description: 'Preloading critical resources for offline access'
      },
      {
        id: 2,
        name: 'API Request Prioritization',
        icon: GitBranch,
        status: 'awaiting',
        description: 'Reordering API calls based on network conditions'
      },
      {
        id: 3,
        name: 'Intelligent Payload Compression',
        icon: File,
        status: 'in-progress',
        description: 'Compressing data payloads to reduce bandwidth usage'
      },
      {
        id: 4,
        name: 'Adaptive Media Quality',
        icon: Image,
        status: 'completed',
        description: 'Adjusting image and video quality dynamically'
      },
      {
        id: 5,
        name: 'Offline Cache Preparation',
        icon: Database,
        progress: { current: 4, total: 6 },
        status: 'in-progress',
        description: 'Preparing local cache for offline operations'
      },
      {
        id: 6,
        name: 'Background Synchronization',
        icon: RefreshCw,
        status: 'pending',
        description: 'Scheduling data sync for network recovery'
      }
    ]);

    setWorkflow([
      { id: 1, title: 'Detect Network Degradation Risk', status: 'completed', description: 'Analyzing network patterns for degradation signs' },
      { id: 2, title: 'Analyze Network Behavior', status: 'completed', description: 'Evaluating latency, bandwidth, and packet loss trends' },
      { id: 3, title: 'Calculate Prediction Confidence', status: 'completed', description: 'Determining prediction accuracy and reliability' },
      { id: 4, title: 'Preload Essential Resources', status: 'completed', description: 'Downloading critical resources while connection is stable' },
      { id: 5, title: 'Prioritize Critical API Requests', status: 'completed', description: 'Reordering requests based on priority and urgency' },
      { id: 6, title: 'Compress Upcoming Payloads', status: 'active', description: 'Applying compression to reduce data transfer' },
      { id: 7, title: 'Activate Offline-First Preparation', status: 'pending', description: 'Enabling offline mode for essential features' },
      { id: 8, title: 'Synchronize After Network Recovery', status: 'pending', description: 'Queueing sync operations for when connection restores' }
    ]);

    setDecision({
      currentDecision: 'Network degradation predicted within 15 seconds',
      reasons: [
        'Increasing network latency detected',
        'Download bandwidth decreasing',
        'Packet loss exceeding normal threshold',
        'Connection stability declining',
        'Historical network pattern indicates degradation risk'
      ],
      actions: [
        'Preload critical application resources',
        'Queue non-essential API requests',
        'Reduce image and media quality',
        'Enable intelligent caching',
        'Increase synchronization interval',
        'Prepare offline-first execution'
      ],
      priority: 'High',
      confidence: '87%'
    });

    setReviews([
      {
        id: 1,
        title: 'Critical API request blocked',
        status: 'critical',
        statusText: 'Review Required',
        description: 'High-priority API call exceeded bandwidth threshold'
      },
      {
        id: 2,
        title: 'Large resource download exceeds threshold',
        status: 'warning',
        statusText: 'Approval Required',
        description: 'Resource size exceeds safe download limit for current conditions'
      },
      {
        id: 3,
        title: 'Conflicting offline data detected',
        status: 'warning',
        statusText: 'Manual Verification Needed',
        description: 'Multiple offline changes require conflict resolution'
      }
    ]);

    setActivities([
      { id: 1, time: '09:12', description: 'Network degradation prediction generated', status: 'success', icon: Brain },
      { id: 2, time: '09:18', description: 'Essential resources preloaded', status: 'success', icon: Download },
      { id: 3, time: '09:24', description: 'API requests reprioritized', status: 'success', icon: GitBranch },
      { id: 4, time: '09:31', description: 'Payload compression activated', status: 'success', icon: File },
      { id: 5, time: '09:37', description: 'Offline cache updated', status: 'success', icon: Database },
      { id: 6, time: '09:45', description: 'Media quality adjusted', status: 'success', icon: Image },
      { id: 7, time: '09:52', description: 'Synchronization frequency changed', status: 'success', icon: RefreshCw },
      { id: 8, time: '10:04', description: 'Network recovery detected', status: 'success', icon: CheckCircle }
    ]);

    setOutcomes({
      performancePreserved: '94%',
      bandwidthSaved: '2.4 GB',
      actionsExecuted: 24,
      offlineOperations: 156
    });

    setLoading(false);
  };

  const updateMetricsFromData = (data) => {
    const measurements = data.session?.measurements || [];
    if (measurements.length > 0) {
      const recentActions = measurements.filter(m => m.actionExecuted).length;
      const avgLatency = measurements.reduce((sum, m) => sum + m.latency, 0) / measurements.length;
      const avgSpeed = measurements.reduce((sum, m) => sum + m.downloadSpeed, 0) / measurements.length;

      setMetrics({
        actionsExecuted: recentActions,
        resourcesOptimized: Math.floor(recentActions * 0.75),
        avgActionTime: `${Math.floor(avgLatency * 2)}ms`,
        performancePreserved: `${Math.min(99, Math.floor(100 - avgLatency / 10))}%`,
        bandwidthSaved: `${(avgSpeed * 0.1).toFixed(1)} GB`
      });
    }
  };

  const generateActionsFromPredictions = (predictions) => {
    const actions = [
      {
        id: 1,
        name: 'Essential Resource Preloading',
        icon: Download,
        progress: { current: 6, total: 8 },
        status: 'in-progress',
        description: 'Preloading critical resources for offline access'
      },
      {
        id: 2,
        name: 'API Request Prioritization',
        icon: GitBranch,
        status: predictions?.overallRisk > 0.5 ? 'awaiting' : 'completed',
        description: 'Reordering API calls based on network conditions'
      },
      {
        id: 3,
        name: 'Intelligent Payload Compression',
        icon: File,
        status: predictions?.overallRisk > 0.3 ? 'in-progress' : 'pending',
        description: 'Compressing data payloads to reduce bandwidth usage'
      },
      {
        id: 4,
        name: 'Adaptive Media Quality',
        icon: Image,
        status: predictions?.overallRisk > 0.7 ? 'in-progress' : 'completed',
        description: 'Adjusting image and video quality dynamically'
      },
      {
        id: 5,
        name: 'Offline Cache Preparation',
        icon: Database,
        progress: { current: 4, total: 6 },
        status: 'in-progress',
        description: 'Preparing local cache for offline operations'
      },
      {
        id: 6,
        name: 'Background Synchronization',
        icon: RefreshCw,
        status: predictions?.overallRisk > 0.8 ? 'pending' : 'completed',
        description: 'Scheduling data sync for network recovery'
      }
    ];

    setActions(actions);
  };

  const generateWorkflowSteps = (predictions) => {
    const risk = predictions?.overallRisk || 0;
    const steps = [
      { id: 1, title: 'Detect Network Degradation Risk', status: 'completed', description: 'Analyzing network patterns for degradation signs' },
      { id: 2, title: 'Analyze Network Behavior', status: 'completed', description: 'Evaluating latency, bandwidth, and packet loss trends' },
      { id: 3, title: 'Calculate Prediction Confidence', status: 'completed', description: 'Determining prediction accuracy and reliability' },
      { id: 4, title: 'Preload Essential Resources', status: 'completed', description: 'Downloading critical resources while connection is stable' },
      { id: 5, title: 'Prioritize Critical API Requests', status: 'completed', description: 'Reordering requests based on priority and urgency' },
      { id: 6, title: 'Compress Upcoming Payloads', status: risk > 0.5 ? 'active' : 'completed', description: 'Applying compression to reduce data transfer' },
      { id: 7, title: 'Activate Offline-First Preparation', status: risk > 0.7 ? 'active' : 'pending', description: 'Enabling offline mode for essential features' },
      { id: 8, title: 'Synchronize After Network Recovery', status: 'pending', description: 'Queueing sync operations for when connection restores' }
    ];

    setWorkflow(steps);
  };

  const generateDecisionFromPredictions = (predictions) => {
    const risk = predictions?.overallRisk || 0;
    
    let decision = 'Network conditions appear stable';
    let priority = 'Low';
    let confidence = '95%';

    if (risk > 0.8) {
      decision = 'Critical network degradation predicted within 15 seconds';
      priority = 'Critical';
      confidence = '92%';
    } else if (risk > 0.6) {
      decision = 'Network degradation predicted within 30 seconds';
      priority = 'High';
      confidence = '87%';
    } else if (risk > 0.4) {
      decision = 'Minor network degradation possible within 1 minute';
      priority = 'Medium';
      confidence = '78%';
    } else if (risk > 0.2) {
      decision = 'Network stability at risk within 5 minutes';
      priority = 'Low';
      confidence = '65%';
    }

    const reasons = [
      risk > 0.5 ? 'Increasing network latency detected' : 'Network latency within normal range',
      risk > 0.6 ? 'Download bandwidth decreasing' : 'Download bandwidth stable',
      risk > 0.7 ? 'Packet loss exceeding normal threshold' : 'Packet loss minimal',
      risk > 0.4 ? 'Connection stability declining' : 'Connection stability good',
      risk > 0.3 ? 'Historical network pattern indicates degradation risk' : 'Historical patterns show stability'
    ];

    const actions = [
      'Preload critical application resources',
      'Queue non-essential API requests',
      'Reduce image and media quality',
      'Enable intelligent caching',
      'Increase synchronization interval',
      'Prepare offline-first execution'
    ];

    setDecision({
      currentDecision: decision,
      reasons,
      actions,
      priority,
      confidence
    });
  };

  const generateActivities = () => {
    const activities = [
      { id: 1, time: '09:12', description: 'Network degradation prediction generated', status: 'success', icon: Brain },
      { id: 2, time: '09:18', description: 'Essential resources preloaded', status: 'success', icon: Download },
      { id: 3, time: '09:24', description: 'API requests reprioritized', status: 'success', icon: GitBranch },
      { id: 4, time: '09:31', description: 'Payload compression activated', status: 'success', icon: File },
      { id: 5, time: '09:37', description: 'Offline cache updated', status: 'success', icon: Database },
      { id: 6, time: '09:45', description: 'Media quality adjusted', status: 'success', icon: Image },
      { id: 7, time: '09:52', description: 'Synchronization frequency changed', status: 'success', icon: RefreshCw },
      { id: 8, time: '10:04', description: 'Network recovery detected', status: 'success', icon: CheckCircle }
    ];

    setActivities(activities);
  };

  const generateOutcomes = (data) => {
    const measurements = data.session?.measurements || [];
    const actionCount = measurements.filter(m => m.actionExecuted).length;
    const offlineOps = measurements.filter(m => m.offlineMode).length;

    setOutcomes({
      performancePreserved: data.survivalScore ? `${data.survivalScore}%` : '94%',
      bandwidthSaved: `${(actionCount * 0.1).toFixed(1)} GB`,
      actionsExecuted: actionCount || 24,
      offlineOperations: offlineOps || 156
    });
  };

  const handleStartAllActions = () => {
    setActions(prev => prev.map(action => ({
      ...action,
      status: action.status === 'pending' ? 'in-progress' : action.status
    })));
    setAutomationStatus('active');
  };

  const handlePauseAutomation = () => {
    setAutomationStatus('paused');
  };

  const handleResumeAutomation = () => {
    setAutomationStatus('active');
  };

  const handleReviewAction = (reviewId, action) => {
    setReviews(prev => prev.filter(review => review.id !== reviewId));
    showToast(`Review ${action}`);
    // Add activity
    const newActivity = {
      id: Date.now(),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      description: `${action} ${action === 'approved' ? 'approved' : 'rejected'}`,
      status: 'success',
      icon: action === 'approved' ? CheckCircle : XCircle
    };
    setActivities(prev => [newActivity, ...prev]);
  };

  const MetricCard = ({ icon: Icon, title, value, description }) => (
    <div className="metric-card">
      <div className="metric-icon-wrapper">
        <Icon size={20} />
      </div>
      <div className="metric-content">
        <h3 className="metric-title">{title}</h3>
        <div className="metric-value">{value}</div>
        <p className="metric-description">{description}</p>
      </div>
    </div>
  );

  const ActionItem = ({ action }) => {
    const Icon = action.icon;
    const progressPercentage = action.progress
      ? (action.progress.current / action.progress.total) * 100
      : 0;

    return (
      <div className="action-item">
        <div className="action-icon">
          <Icon size={16} />
        </div>
        <div className="action-content">
          <div className="action-name">{action.name}</div>
          {action.progress && (
            <div className="action-progress">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
              <span className="progress-text">
                {action.progress.current} of {action.progress.total} steps
              </span>
            </div>
          )}
          <div className="action-description">{action.description}</div>
        </div>
        <div className={`action-status ${action.status}`}>
          {action.status === 'in-progress' ? 'In Progress' :
           action.status === 'awaiting' ? 'Awaiting Approval' :
           action.status === 'completed' ? 'Completed' : 'Pending'}
        </div>
      </div>
    );
  };

  const WorkflowStep = ({ step, index }) => {
    const getStatusIcon = () => {
      if (step.status === 'completed') return <CheckCircle size={16} />;
      if (step.status === 'active') return <Zap size={16} />;
      return <div style={{ width: 16, height: 16 }}></div>;
    };

    return (
      <div className={`timeline-item ${step.status}`}>
        <div className={`timeline-icon ${step.status}`}>
          {getStatusIcon()}
        </div>
        <div className="timeline-content">
          <div className="timeline-title">{step.title}</div>
          <div className="timeline-status">{step.status}</div>
          <div className="timeline-description">{step.description}</div>
        </div>
      </div>
    );
  };

  const ReviewItem = ({ review }) => {
    const Icon = review.status === 'critical' ? AlertTriangle : AlertTriangle;
    
    return (
      <div className="review-item">
        <div className={`review-icon ${review.status}`}>
          <Icon size={16} />
        </div>
        <div className="review-content">
          <div className="review-title">{review.title}</div>
          <div className={`review-status ${review.status}`}>{review.statusText}</div>
          <div className="review-description">{review.description}</div>
        </div>
        <div className="review-actions">
          <button
            className="review-btn approve"
            onClick={() => handleReviewAction(review.id, 'approved')}
          >
            Approve
          </button>
          <button
            className="review-btn reject"
            onClick={() => handleReviewAction(review.id, 'rejected')}
          >
            Reject
          </button>
          <button
            className="review-btn details"
            onClick={() => setReviewDetail(review)}
          >
            Details
          </button>
        </div>
      </div>
    );
  };

  const ActivityItem = ({ activity }) => {
    const Icon = activity.icon;
    
    return (
      <div className="activity-item">
        <div className="activity-icon">
          <Icon size={16} />
        </div>
        <div className="activity-content">
          <div className="activity-time">{activity.time}</div>
          <div className="activity-description">{activity.description}</div>
          <div className={`activity-status ${activity.status}`}>
            {activity.status === 'success' ? 'Success' : 'Info'}
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="proactive-actions-app">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading proactive actions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="proactive-actions-app">
      {/* Main Content — global sidebar/header provided by App layout */}
      <main className="proactive-main">
        {/* Automation control bar */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 14, flexWrap: 'wrap',
          background: 'var(--pa-card, #0B1D30)', border: '1px solid var(--pa-border, #20384E)',
          borderRadius: 12, padding: '12px 18px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              width: 9, height: 9, borderRadius: '50%',
              background: automationStatus === 'active' ? '#42D88B' : '#F6C344',
              boxShadow: `0 0 8px ${automationStatus === 'active' ? '#42D88B' : '#F6C344'}`,
              animation: 'simPulse 1.6s infinite'
            }} />
            <span style={{ fontSize: 13, fontWeight: 600 }}>
              {automationStatus === 'active' ? 'Predictive Automation Active' : 'Automation Paused'}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="wp-btn wp-btn-primary wp-btn-sm" onClick={handleStartAllActions}>
              <Play size={14} /> Start All Actions
            </button>
            {automationStatus === 'active' ? (
              <button className="wp-btn wp-btn-secondary wp-btn-sm" onClick={handlePauseAutomation}>
                Pause Automation
              </button>
            ) : (
              <button className="wp-btn wp-btn-primary wp-btn-sm" onClick={handleResumeAutomation}>
                <RefreshCw size={14} /> Resume Automation
              </button>
            )}
          </div>
        </div>

        {/* Metric Cards */}
        <div className="metrics-grid">
          <MetricCard
            icon={Play}
            title="Actions Executed Today"
            value={metrics.actionsExecuted}
            description="Successfully executed network adaptations"
          />
          <MetricCard
            icon={Package}
            title="Resources Optimized"
            value={metrics.resourcesOptimized}
            description="Resources preloaded or optimized"
          />
          <MetricCard
            icon={Clock}
            title="Average Action Time"
            value={metrics.avgActionTime}
            description="Average adaptation execution time"
          />
          <MetricCard
            icon={TrendingUp}
            title="Network Performance Preserved"
            value={metrics.performancePreserved}
            description="Improvement measured against baseline"
          />
          <MetricCard
            icon={Database}
            title="Bandwidth Saved"
            value={metrics.bandwidthSaved}
            description="Estimated bandwidth saved through optimization"
          />
        </div>

        {/* Three Column Layout */}
        <div className="three-column-layout">
          {/* Active Proactive Action Queue */}
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Active Proactive Action Queue</h2>
              <p className="panel-subtitle">Network adaptation workflows</p>
            </div>
            <div className="action-queue-list">
              {actions.map((action) => (
                <ActionItem key={action.id} action={action} />
              ))}
            </div>
            <div className="action-stats">
              <div className="stat-item">
                <span className="stat-label">Active Actions</span>
                <span className="stat-value">{actions.filter(a => a.status === 'in-progress').length}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Completed Today</span>
                <span className="stat-value">{actions.filter(a => a.status === 'completed').length}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Awaiting Approval</span>
                <span className="stat-value">{actions.filter(a => a.status === 'awaiting').length}</span>
              </div>
            </div>
          </div>

          {/* Network Action Orchestration Engine */}
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Network Action Orchestration Engine</h2>
              <p className="panel-subtitle">Selected: Predictive Degradation Response</p>
            </div>
            <div className="workflow-timeline">
              {workflow.map((step, index) => (
                <WorkflowStep key={step.id} step={step} index={index} />
              ))}
            </div>
            <div className="workflow-progress">
              <div className="workflow-stats">
                <div className="workflow-stat">
                  <span className="workflow-stat-label">Completion</span>
                  <span className="workflow-stat-value">
                    {Math.round((workflow.filter(s => s.status === 'completed').length / workflow.length) * 100)}%
                  </span>
                </div>
                <div className="workflow-stat">
                  <span className="workflow-stat-label">Remaining Time</span>
                  <span className="workflow-stat-value">~45s</span>
                </div>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${(workflow.filter(s => s.status === 'completed').length / workflow.length) * 100}%`,
                    background: 'var(--cyan)'
                  }}
                ></div>
              </div>
            </div>
          </div>

          {/* AI Decision Engine */}
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">AI Decision Engine</h2>
              <p className="panel-subtitle">Current network analysis</p>
            </div>
            {decision && (
              <div className="decision-card">
                <div className="decision-section">
                  <div className="decision-label">Current Decision</div>
                  <div className="decision-text">{decision.currentDecision}</div>
                </div>
                <div className="decision-section">
                  <div className="decision-label">AI Reasoning</div>
                  <div className="decision-reasons">
                    {decision.reasons.map((reason, index) => (
                      <div key={index} className="decision-reason">{reason}</div>
                    ))}
                  </div>
                </div>
                <div className="decision-section">
                  <div className="decision-label">Automated Actions</div>
                  <div className="decision-actions">
                    {decision.actions.map((action, index) => (
                      <div key={index} className="decision-action">{action}</div>
                    ))}
                  </div>
                </div>
                <div className="decision-footer">
                  <div className="decision-priority">
                    <span className="priority-label">Priority</span>
                    <span className="priority-value">{decision.priority}</span>
                  </div>
                  <div className="decision-confidence">
                    <span className="confidence-label">Confidence</span>
                    <span className="confidence-value">{decision.confidence}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="bottom-section">
          {/* Human Review Required */}
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Human Review Required</h2>
              <p className="panel-subtitle">Actions requiring manual approval</p>
            </div>
            <div className="review-list">
              {reviews.map((review) => (
                <ReviewItem key={review.id} review={review} />
              ))}
            </div>
            <div className="review-stats">
              <div className="stat-item">
                <span className="stat-label">Review Queue</span>
                <span className="stat-value">{reviews.length}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Resolved Today</span>
                <span className="stat-value">12</span>
              </div>
            </div>
          </div>

          {/* Proactive Action Activity Feed */}
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Proactive Action Activity Feed</h2>
              <p className="panel-subtitle">Recent automation activities</p>
            </div>
            <div className="activity-feed">
              {activities.map((activity) => (
                <ActivityItem key={activity.id} activity={activity} />
              ))}
            </div>
          </div>
        </div>

        {/* Network Optimization Outcomes */}
        <div className="outcomes-section">
          <div className="outcomes-header">
            <div className="outcomes-icon">
              <Trophy size={20} />
            </div>
            <h2 className="outcomes-title">Network Optimization Outcomes</h2>
          </div>
          <div className="outcomes-grid">
            <div className="outcome-item">
              <div className="outcome-value">{outcomes.performancePreserved}</div>
              <div className="outcome-label">Performance Preserved</div>
              <div className="outcome-description">Network performance maintained</div>
            </div>
            <div className="outcome-item">
              <div className="outcome-value">{outcomes.bandwidthSaved}</div>
              <div className="outcome-label">Bandwidth Saved</div>
              <div className="outcome-description">Data usage optimized</div>
            </div>
            <div className="outcome-item">
              <div className="outcome-value">{outcomes.actionsExecuted}</div>
              <div className="outcome-label">Actions Executed</div>
              <div className="outcome-description">Automated adaptations</div>
            </div>
            <div className="outcome-item">
              <div className="outcome-value">{outcomes.offlineOperations}</div>
              <div className="outcome-label">Offline Operations</div>
              <div className="outcome-description">Supported during outages</div>
            </div>
          </div>
        </div>
      </main>

      {/* Review Detail Modal */}
      {reviewDetail && (
        <div className="wp-modal-overlay" onClick={() => setReviewDetail(null)}>
          <div className="wp-modal" onClick={e => e.stopPropagation()}>
            <div className="wp-modal-header">
              <h3 className="wp-modal-title">Review Details</h3>
              <button className="wp-modal-close" onClick={() => setReviewDetail(null)}>×</button>
            </div>
            <div className="wp-modal-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <span className={`review-status ${reviewDetail.status}`}>{reviewDetail.statusText}</span>
              </div>
              <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>{reviewDetail.title}</p>
              <p style={{ fontSize: 13, color: 'var(--pa-text2, #A8B8C9)', lineHeight: 1.6 }}>
                {reviewDetail.description}. This action requires manual review because it may impact
                critical application functionality or exceed safe automated thresholds. Review the
                details below before approving or rejecting.
              </p>
              <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
                {[
                  ['Request ID', `REQ-${reviewDetail.id}${Date.now().toString().slice(-4)}`],
                  ['Priority', 'High'],
                  ['Submitted', new Date().toLocaleString()],
                  ['Auto-resolution', 'Disabled for this action type']
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--pa-card2, #10253A)', borderRadius: 8, border: '1px solid var(--border, #20384E)' }}>
                    <span style={{ color: 'var(--pa-text2, #A8B8C9)' }}>{k}</span>
                    <span style={{ fontWeight: 600 }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="wp-modal-footer">
              <button className="wp-btn wp-btn-secondary wp-btn-sm" onClick={() => setReviewDetail(null)}>Close</button>
              <button
                className="wp-btn wp-btn-danger wp-btn-sm"
                onClick={() => { handleReviewAction(reviewDetail.id, 'rejected'); setReviewDetail(null); }}
              >
                Reject
              </button>
              <button
                className="wp-btn wp-btn-primary wp-btn-sm"
                onClick={() => { handleReviewAction(reviewDetail.id, 'approved'); setReviewDetail(null); }}
              >
                Approve
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`wp-toast ${toast.isError ? 'error' : ''}`}>
          {toast.isError ? '⚠ ' : '✓ '}{toast.msg}
        </div>
      )}
    </div>
  );
}

export default ProactiveActions;
