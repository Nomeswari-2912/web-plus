import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Activity,
  Gauge,
  Timer,
  Percent,
  Brain,
  RotateCcw,
  Play,
  Square,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Wifi,
  WifiOff,
  ArrowDown,
  Zap,
  RefreshCw,
  CircleDot,
  History,
  SlidersHorizontal,
  ShieldAlert,
  Lightbulb
} from 'lucide-react';
import '../styles/SimulatorDesign.css';

/* =========================================================
   NETWORK SIMULATOR — APXY reference recreation
   ========================================================= */

const PRESETS = [
  {
    id: 'no-throttle',
    name: 'No Throttle',
    icon: 'NT',
    latency: 0,
    downloadMbps: Infinity,
    uploadMbps: Infinity,
    packetLoss: 0,
    condition: 'normal',
    spec: '0ms · ∞ · 0%'
  },
  {
    id: '3g',
    name: '3G',
    icon: '3G',
    latency: 200,
    downloadMbps: 0.75,
    uploadMbps: 0.25,
    packetLoss: 0,
    condition: 'degraded',
    spec: '200ms · 750K · 0%'
  },
  {
    id: 'slow-3g',
    name: 'Slow 3G',
    icon: 'S3',
    latency: 400,
    downloadMbps: 0.4,
    uploadMbps: 0.1,
    packetLoss: 2,
    condition: 'degraded',
    spec: '400ms · 400K · 2%'
  },
  {
    id: '4g',
    name: '4G',
    icon: '4G',
    latency: 50,
    downloadMbps: 10,
    uploadMbps: 5,
    packetLoss: 0.5,
    condition: 'normal',
    spec: '50ms · 10M · 0.5%'
  },
  {
    id: 'wifi',
    name: 'Wi-Fi',
    icon: 'WF',
    latency: 5,
    downloadMbps: 50,
    uploadMbps: 20,
    packetLoss: 0,
    condition: 'normal',
    spec: '5ms · 50M · 0%'
  },
  {
    id: 'high-latency',
    name: 'High Latency',
    icon: 'HL',
    latency: 2000,
    downloadMbps: 5,
    uploadMbps: 1,
    packetLoss: 1,
    condition: 'critical',
    spec: '2s · 5M · 1%'
  },
  {
    id: 'lossy',
    name: 'Lossy Network',
    icon: 'LN',
    latency: 100,
    downloadMbps: 2,
    uploadMbps: 0.5,
    packetLoss: 5,
    condition: 'critical',
    spec: '100ms · 2M · 5%'
  }
];

const DEFAULT_SETTINGS = {
  latency: 50,
  bandwidth: 50,          // slider position 0-100 → mapped to Mbps
  bandwidthUnlimited: false,
  packetLoss: 0.5,
  // advanced
  uploadMbps: 20,
  jitter: 5,
  timeout: 30,
  failureRate: 0,
  stability: 100,
  connectionType: 'Wi-Fi'
};

const CONNECTION_TYPES = ['Wi-Fi', '4G', '5G', '3G', 'Ethernet', 'Unstable Mobile Network'];

const TIMELINE_STEPS = [
  'Normal Network',
  'Increasing Latency',
  'Bandwidth Reduction',
  'High Packet Loss',
  'Offline Mode',
  'Network Recovery',
  'Auto Sync'
];

function classifyCondition(latency, downloadMbps, packetLoss) {
  const dl = downloadMbps === Infinity ? 999 : downloadMbps;
  if (dl === 0 || packetLoss >= 50) return 'offline';
  if (latency > 1000 || packetLoss > 10 || dl < 1) return 'critical';
  if (latency > 150 || packetLoss > 1 || dl < 5) return 'degraded';
  return 'normal';
}

function conditionLabel(c) {
  return { normal: 'Normal', degraded: 'Degraded', critical: 'Critical', offline: 'Offline', simulating: 'Simulating' }[c] || c;
}

function formatBandwidth(mbps) {
  if (mbps === Infinity) return 'Unlimited';
  if (mbps >= 1) return `${mbps % 1 === 0 ? mbps : mbps.toFixed(1)} Mbps`;
  return `${Math.round(mbps * 1000)} Kbps`;
}

function NetworkSimulator({ sessionId }) {
  // ----- state -----
  const [activePreset, setActivePreset] = useState('wifi');
  const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS });
  const [applied, setApplied] = useState({ ...DEFAULT_SETTINGS });
  const [isSimulating, setIsSimulating] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [toast, setToast] = useState(null);
  const [timelineStep, setTimelineStep] = useState(-1);
  const [liveMetrics, setLiveMetrics] = useState({ latency: 5, bandwidth: 50, packetLoss: 0, quality: 98 });
  const [aiResponse, setAiResponse] = useState(null);
  const timersRef = useRef([]);

  const showToast = useCallback((msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => () => timersRef.current.forEach(clearTimeout), []);

  // bandwidth slider: 7 positions → 0,1,10,20,30,40,50 Mbps
  // "Unlimited" is preset-only via bandwidthUnlimited flag
  const BANDWIDTH_STEPS = [0, 1, 10, 20, 30, 40, 50];
  const bandwidthToSlider = (mbps) => {
    if (mbps === Infinity) return 6;
    let best = 0, bestDiff = Infinity;
    BANDWIDTH_STEPS.forEach((v, i) => {
      const diff = Math.abs(v - mbps);
      if (diff < bestDiff) { bestDiff = diff; best = i; }
    });
    // sub-Mbps values snap to 1 Mbps rather than 0
    if (mbps > 0 && mbps < 0.75) return 1;
    return best;
  };
  const sliderToBandwidth = (idx) => BANDWIDTH_STEPS[idx];

  const currentDownload = applied.bandwidthUnlimited ? Infinity : sliderToBandwidth(applied.bandwidth);
  const currentCondition = isSimulating
    ? 'simulating'
    : classifyCondition(applied.latency, currentDownload, applied.packetLoss);

  // ----- helpers -----
  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setActivePreset('custom');
  };

  const applyPreset = (preset) => {
    setActivePreset(preset.id);
    setSettings(prev => ({
      ...prev,
      latency: preset.latency,
      bandwidth: preset.downloadMbps === Infinity ? 6 : bandwidthToSlider(preset.downloadMbps),
      bandwidthUnlimited: preset.downloadMbps === Infinity,
      packetLoss: preset.packetLoss,
      uploadMbps: preset.uploadMbps === Infinity ? 50 : preset.uploadMbps
    }));
  };

  // ----- simulation engine -----
  const computeQuality = (latency, dl, pl) => {
    const dlScore = dl === Infinity ? 100 : Math.min(100, (dl / 50) * 100);
    const latScore = Math.max(0, 100 - (latency / 50));
    const plScore = Math.max(0, 100 - pl * 10);
    return Math.round((dlScore * 0.4 + latScore * 0.35 + plScore * 0.25));
  };

  const generateAiResponse = (latency, dl, pl) => {
    const condition = classifyCondition(latency, dl, pl);
    const quality = computeQuality(latency, dl, pl);
    const confidence = Math.min(98, 70 + Math.abs(quality - 50) * 0.5 + (condition === 'critical' ? 15 : 0));
    const reasons = [];
    if (latency > 150) reasons.push(`Latency elevated at ${latency}ms`);
    if (pl > 1) reasons.push(`Packet loss at ${pl}% exceeds threshold`);
    if (dl !== Infinity && dl < 5) reasons.push(`Download bandwidth limited to ${formatBandwidth(dl)}`);
    if (dl === Infinity && latency <= 50 && pl <= 0.5) reasons.push('Network conditions are optimal');
    if (!reasons.length) reasons.push('Metrics within normal operating range');

    const actions = [];
    if (condition === 'critical' || condition === 'offline') {
      actions.push('Activate offline-first mode immediately', 'Queue all non-critical API requests', 'Preload essential resources', 'Reduce media quality to minimum');
    } else if (condition === 'degraded') {
      actions.push('Preload essential resources', 'Compress upcoming API payloads', 'Queue non-critical API requests', 'Reduce image and media quality', 'Adjust synchronization frequency');
    } else {
      actions.push('Maintain current resource cache', 'Standard synchronization interval', 'No proactive intervention required');
    }

    const eta = condition === 'critical' ? '< 15s' : condition === 'degraded' ? '30–60s' : 'Stable';
    return { condition, quality, confidence: Math.round(confidence), reasons, actions, eta };
  };

  const startLiveMetrics = (latency, dl, pl) => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    const dlVal = dl === Infinity ? 50 : dl;
    const jitter = settings.jitter || 0;
    let tick = 0;
    const interval = setInterval(() => {
      tick++;
      const noise = () => (Math.random() - 0.5) * 2;
      setLiveMetrics({
        latency: Math.max(0, Math.round(latency + noise() * (jitter + 5) + (isSimulating ? 0 : 0))),
        bandwidth: Math.max(0, +(dlVal + noise() * dlVal * 0.08).toFixed(2)),
        packetLoss: Math.max(0, +(pl + noise() * 0.3).toFixed(2)),
        quality: computeQuality(latency, dl, pl)
      });
      if (tick > 200) clearInterval(interval);
    }, 1000);
    timersRef.current.push(interval);
  };

  const runScenario = (stepsConfig, onDone) => {
    // stepsConfig: array of {latency, dl, pl, hold} applied sequentially
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setIsSimulating(true);
    setTimelineStep(0);
    let i = 0;
    const next = () => {
      if (i >= stepsConfig.length) {
        setTimelineStep(TIMELINE_STEPS.length - 1);
        setIsSimulating(false);
        if (onDone) onDone();
        return;
      }
      const s = stepsConfig[i];
      setTimelineStep(i);
      setApplied(prev => ({
        ...prev,
        latency: s.latency,
        bandwidth: s.dl === Infinity ? 6 : bandwidthToSlider(s.dl),
        bandwidthUnlimited: s.dl === Infinity,
        packetLoss: s.pl
      }));
      setAiResponse(generateAiResponse(s.latency, s.dl, s.pl));
      startLiveMetrics(s.latency, s.dl, s.pl);
      i++;
      timersRef.current.push(setTimeout(next, s.hold || 2200));
    };
    next();
  };

  const handleApply = async () => {
    const dl = currentDownloadPreview;
    setApplied({ ...settings });
    setIsSimulating(true);
    setTimelineStep(0);

    // notify prediction engine if backend available
    try {
      await fetch('/api/network/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          latency: settings.latency,
          downloadMbps: dl === Infinity ? 999 : dl,
          uploadMbps: settings.uploadMbps,
          packetLoss: settings.packetLoss,
          jitter: settings.jitter
        })
      });
    } catch (e) {
      // backend optional — simulation still works locally
    }

    const condition = classifyCondition(settings.latency, dl, settings.packetLoss);
    setAiResponse(generateAiResponse(settings.latency, dl, settings.packetLoss));
    startLiveMetrics(settings.latency, dl, settings.packetLoss);

    // walk the degradation timeline quickly to reflect scenario
    const seq = [];
    if (condition !== 'normal') {
      seq.push({ latency: settings.latency, dl, pl: settings.packetLoss, hold: 1600 });
    } else {
      seq.push({ latency: settings.latency, dl, pl: settings.packetLoss, hold: 1600 });
    }
    runScenario(seq, () => {
      setIsSimulating(false);
      showToast(`Simulation applied — ${conditionLabel(classifyCondition(settings.latency, dl, settings.packetLoss))} conditions active`);
      // record history
      setHistory(prev => [{
        id: `SIM-${String(prev.length + 1).padStart(3, '0')}`,
        preset: activePreset === 'custom' ? 'Custom' : (PRESETS.find(p => p.id === activePreset)?.name || 'Custom'),
        latency: settings.latency,
        bandwidth: formatBandwidth(dl),
        packetLoss: `${settings.packetLoss}%`,
        start: new Date().toLocaleTimeString(),
        duration: '—',
        result: conditionLabel(classifyCondition(settings.latency, dl, settings.packetLoss))
      }, ...prev].slice(0, 8));
    });
  };

  const handleStop = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setIsSimulating(false);
    setTimelineStep(-1);
    showToast('Simulation stopped', true);
  };

  const handleReset = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setSettings({ ...DEFAULT_SETTINGS });
    setApplied({ ...DEFAULT_SETTINGS });
    setActivePreset('wifi');
    setIsSimulating(false);
    setTimelineStep(-1);
    setAiResponse(null);
    setLiveMetrics({ latency: 5, bandwidth: 50, packetLoss: 0, quality: 98 });
    showToast('Settings reset to defaults');
  };

  const currentDownloadPreview = settings.bandwidthUnlimited ? Infinity : sliderToBandwidth(settings.bandwidth);

  // ----- scenario quick actions -----
  const scenarios = [
    {
      id: 'degradation',
      label: 'Degradation',
      icon: TrendingDownIcon,
      cls: 'warn',
      run: () => {
        setActivePreset('custom'); setSettings(s => ({ ...s, latency: 400, bandwidth: 1, bandwidthUnlimited: false, packetLoss: 3 }));
        runScenario([
          { latency: 100, dl: 10, pl: 0.5, hold: 1500 },
          { latency: 400, dl: 2, pl: 3, hold: 2500 }
        ]);
      }
    },
    {
      id: 'disconnect',
      label: 'Sudden Disconnect',
      icon: WifiOff,
      cls: 'danger',
      run: () => {
        setActivePreset('custom');
        setSettings(s => ({ ...s, latency: 0, bandwidth: 0, bandwidthUnlimited: false, packetLoss: 100 }));
        runScenario([
          { latency: 50, dl: 50, pl: 0, hold: 1200 },
          { latency: 0, dl: 0, pl: 100, hold: 3000 }
        ]);
      }
    },
    {
      id: 'packetloss',
      label: 'Packet Loss',
      icon: Percent,
      cls: 'warn',
      run: () => {
        setActivePreset('custom');
        setSettings(s => ({ ...s, latency: 150, bandwidth: 2, bandwidthUnlimited: false, packetLoss: 15 }));
        runScenario([
          { latency: 150, dl: 5, pl: 15, hold: 3000 }
        ]);
      }
    },
    {
      id: 'recovery',
      label: 'Network Recovery',
      icon: RefreshCw,
      cls: 'success',
      run: () => {
        setActivePreset('custom');
        setSettings(s => ({ ...s, latency: 5, bandwidth: 6, bandwidthUnlimited: false, packetLoss: 0 }));
        runScenario([
          { latency: 500, dl: 1, pl: 8, hold: 1500 },
          { latency: 100, dl: 10, pl: 1, hold: 1500 },
          { latency: 5, dl: Infinity, pl: 0, hold: 2500 }
        ]);
      }
    },
    {
      id: 'normal',
      label: 'Restore Normal',
      icon: Wifi,
      cls: '',
      run: () => {
        applyPreset(PRESETS[4]);
        runScenario([{ latency: 5, dl: Infinity, pl: 0, hold: 2000 }]);
      }
    }
  ];

  const latencyFill = (settings.latency / 5000) * 100;
  const bwFill = (settings.bandwidth / 6) * 100;
  const plFill = settings.packetLoss;

  const qualityStatus = (q) => q >= 80 ? 'good' : q >= 50 ? 'warn' : 'bad';
  const latencyStatus = (l) => l < 100 ? 'good' : l < 500 ? 'warn' : 'bad';
  const bwStatus = (b) => b === Infinity || b >= 20 ? 'good' : b >= 5 ? 'warn' : 'bad';
  const plStatus = (p) => p < 1 ? 'good' : p < 5 ? 'warn' : 'bad';

  return (
    <div className="sim-root">
      {/* ===== Page Header ===== */}
      <div className="sim-page-header">
        <div>
          <h1 className="sim-page-title">Network Conditions</h1>
          <p className="sim-page-subtitle">
            Simulate latency, bandwidth throttling, packet loss, and network degradation.
          </p>
        </div>
        <div className={`sim-condition-badge ${currentCondition}`}>
          <span className="badge-dot"></span>
          {conditionLabel(currentCondition)}
        </div>
      </div>

      {/* ===== Presets ===== */}
      <div className="sim-card">
        <h3 className="sim-card-title">
          <span className="title-icon"><SlidersHorizontal size={16} /></span>
          Presets
        </h3>
        <div className="sim-presets-grid">
          {PRESETS.map(p => (
            <button
              key={p.id}
              className={`sim-preset-btn ${activePreset === p.id ? 'active' : ''}`}
              onClick={() => applyPreset(p)}
            >
              <span className="preset-icon">{p.icon}</span>
              <span className="preset-name">{p.name}</span>
              <span className="preset-spec">{p.spec}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ===== Custom Settings ===== */}
      <div className="sim-card">
        <h3 className="sim-card-title">
          <span className="title-icon"><Gauge size={16} /></span>
          Custom Settings
        </h3>

        {/* Latency */}
        <div className="sim-slider-block">
          <div className="sim-slider-header">
            <span className="sim-slider-label">Latency</span>
            <span className="sim-slider-value">{settings.latency} ms</span>
          </div>
          <div className="sim-slider-track-wrap">
            <input
              type="range"
              min="0"
              max="5000"
              step="10"
              value={settings.latency}
              onChange={e => updateSetting('latency', +e.target.value)}
              className="sim-slider"
              style={{ '--fill': `${latencyFill}%` }}
            />
            <div className="sim-slider-scale">
              <span className="sim-scale-label">0 ms</span>
              <span className="sim-scale-label">1s</span>
              <span className="sim-scale-label">2s</span>
              <span className="sim-scale-label">3s</span>
              <span className="sim-scale-label">4s</span>
              <span className="sim-scale-label">5s</span>
            </div>
          </div>
        </div>

        {/* Bandwidth */}
        <div className="sim-slider-block">
          <div className="sim-slider-header">
            <span className="sim-slider-label">Bandwidth</span>
            <span className="sim-slider-value">
              {settings.bandwidthUnlimited ? 'Unlimited' : formatBandwidth(sliderToBandwidth(settings.bandwidth))}
            </span>
          </div>
          <div className="sim-slider-track-wrap">
            <input
              type="range"
              min="0"
              max="6"
              step="1"
              value={settings.bandwidth}
              onChange={e => {
                setSettings(prev => ({ ...prev, bandwidth: +e.target.value, bandwidthUnlimited: false }));
                setActivePreset('custom');
              }}
              className="sim-slider"
              style={{ '--fill': `${bwFill}%` }}
            />
            <div className="sim-slider-scale">
              <span className="sim-scale-label">0</span>
              <span className="sim-scale-label">1M</span>
              <span className="sim-scale-label">10M</span>
              <span className="sim-scale-label">20M</span>
              <span className="sim-scale-label">30M</span>
              <span className="sim-scale-label">40M</span>
              <span className="sim-scale-label">50M</span>
            </div>
          </div>
        </div>

        {/* Packet Loss */}
        <div className="sim-slider-block">
          <div className="sim-slider-header">
            <span className="sim-slider-label">Packet Loss</span>
            <span className="sim-slider-value">{settings.packetLoss}%</span>
          </div>
          <div className="sim-slider-track-wrap">
            <input
              type="range"
              min="0"
              max="100"
              step="0.5"
              value={settings.packetLoss}
              onChange={e => updateSetting('packetLoss', +e.target.value)}
              className="sim-slider"
              style={{ '--fill': `${plFill}%` }}
            />
            <div className="sim-slider-scale">
              <span className="sim-scale-label">0%</span>
              <span className="sim-scale-label">20%</span>
              <span className="sim-scale-label">40%</span>
              <span className="sim-scale-label">60%</span>
              <span className="sim-scale-label">80%</span>
              <span className="sim-scale-label">100%</span>
            </div>
          </div>
        </div>

        {/* Advanced toggle */}
        <button className="sim-advanced-toggle" onClick={() => setAdvancedOpen(!advancedOpen)}>
          <span>Advanced Network Configuration</span>
          {advancedOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {advancedOpen && (
          <div className="sim-advanced-body">
            <div className="sim-field">
              <label>Upload Bandwidth (Mbps)</label>
              <input
                type="number"
                min="0"
                max="1000"
                step="0.5"
                value={settings.uploadMbps}
                onChange={e => updateSetting('uploadMbps', +e.target.value)}
              />
            </div>
            <div className="sim-field">
              <label>Jitter (ms)</label>
              <input
                type="range"
                min="0"
                max="200"
                value={settings.jitter}
                onChange={e => updateSetting('jitter', +e.target.value)}
              />
              <span style={{ fontSize: 11, color: 'var(--sim-text2)' }}>{settings.jitter} ms</span>
            </div>
            <div className="sim-field">
              <label>Connection Timeout (s)</label>
              <input
                type="number"
                min="1"
                max="300"
                value={settings.timeout}
                onChange={e => updateSetting('timeout', +e.target.value)}
              />
            </div>
            <div className="sim-field">
              <label>Request Failure Rate (%)</label>
              <input
                type="range"
                min="0"
                max="50"
                step="0.5"
                value={settings.failureRate}
                onChange={e => updateSetting('failureRate', +e.target.value)}
              />
              <span style={{ fontSize: 11, color: 'var(--sim-text2)' }}>{settings.failureRate}%</span>
            </div>
            <div className="sim-field">
              <label>Network Stability (%)</label>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.stability}
                onChange={e => updateSetting('stability', +e.target.value)}
              />
              <span style={{ fontSize: 11, color: 'var(--sim-text2)' }}>{settings.stability}%</span>
            </div>
            <div className="sim-field">
              <label>Connection Type</label>
              <select
                value={settings.connectionType}
                onChange={e => updateSetting('connectionType', e.target.value)}
              >
                {CONNECTION_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
        )}

        {/* Apply row */}
        <div className="sim-actions-row">
          {isSimulating && (
            <span className="sim-running-indicator"><span className="dot"></span>Simulation Running</span>
          )}
          {isSimulating ? (
            <button className="sim-btn sim-btn-stop" onClick={handleStop}>
              <Square size={15} /> Stop Simulation
            </button>
          ) : (
            <>
              <button className="sim-btn sim-btn-reset" onClick={handleReset}>
                <RotateCcw size={15} /> Reset
              </button>
              <button className="sim-btn sim-btn-apply" onClick={handleApply}>
                <Play size={15} /> Apply
              </button>
            </>
          )}
        </div>
      </div>

      {/* ===== Scenario Controls + Timeline ===== */}
      <div className="sim-card">
        <h3 className="sim-card-title">
          <span className="title-icon"><Zap size={16} /></span>
          Simulation Scenarios
        </h3>
        <div className="sim-scenario-grid">
          {scenarios.map(sc => {
            const Icon = sc.icon;
            return (
              <button
                key={sc.id}
                className={`sim-scenario-btn ${sc.cls || ''}`}
                onClick={sc.run}
                disabled={isSimulating}
              >
                <span className="sc-icon"><Icon size={16} /></span>
                {sc.label}
              </button>
            );
          })}
        </div>
        <div className="sim-timeline">
          {TIMELINE_STEPS.map((label, i) => (
            <div
              key={label}
              className={`sim-tl-step ${timelineStep === i ? 'active' : ''} ${timelineStep > i ? 'done' : ''}`}
            >
              <div className="sim-tl-dot">
                {timelineStep > i ? <CheckCircle2 size={15} /> : i + 1}
              </div>
              <span className="sim-tl-label">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ===== Live Simulation Results ===== */}
      <div className="sim-card">
        <h3 className="sim-card-title">
          <span className="title-icon"><Activity size={16} /></span>
          Live Simulation Results
        </h3>
        <div className="sim-results-grid">
          <div className="sim-result-card">
            <span className="sim-result-label"><Timer size={13} /> Simulated Latency</span>
            <span className="sim-result-value" style={{ color: liveMetrics.latency > 500 ? 'var(--sim-red)' : liveMetrics.latency > 150 ? 'var(--sim-yellow)' : 'var(--sim-green)' }}>
              {liveMetrics.latency} ms
            </span>
            <span className="sim-result-sub">vs baseline 5ms</span>
            <span className={`sim-result-status ${latencyStatus(liveMetrics.latency)}`}>
              {latencyStatus(liveMetrics.latency) === 'good' ? 'Good' : latencyStatus(liveMetrics.latency) === 'warn' ? 'Elevated' : 'Critical'}
            </span>
          </div>
          <div className="sim-result-card">
            <span className="sim-result-label"><ArrowDown size={13} /> Effective Bandwidth</span>
            <span className="sim-result-value" style={{ color: bwStatus(liveMetrics.bandwidth) === 'good' ? 'var(--sim-green)' : bwStatus(liveMetrics.bandwidth) === 'warn' ? 'var(--sim-yellow)' : 'var(--sim-red)' }}>
              {liveMetrics.bandwidth >= 50 ? '50+' : liveMetrics.bandwidth} Mbps
            </span>
            <span className="sim-result-sub">downlink throughput</span>
            <span className={`sim-result-status ${bwStatus(liveMetrics.bandwidth)}`}>
              {bwStatus(liveMetrics.bandwidth) === 'good' ? 'Good' : bwStatus(liveMetrics.bandwidth) === 'warn' ? 'Reduced' : 'Throttled'}
            </span>
          </div>
          <div className="sim-result-card">
            <span className="sim-result-label"><Percent size={13} /> Packet Loss</span>
            <span className="sim-result-value" style={{ color: plStatus(liveMetrics.packetLoss) === 'good' ? 'var(--sim-green)' : plStatus(liveMetrics.packetLoss) === 'warn' ? 'var(--sim-yellow)' : 'var(--sim-red)' }}>
              {liveMetrics.packetLoss.toFixed(1)}%
            </span>
            <span className="sim-result-sub">dropped packets</span>
            <span className={`sim-result-status ${plStatus(liveMetrics.packetLoss)}`}>
              {plStatus(liveMetrics.packetLoss) === 'good' ? 'Normal' : plStatus(liveMetrics.packetLoss) === 'warn' ? 'Elevated' : 'Severe'}
            </span>
          </div>
          <div className="sim-result-card">
            <span className="sim-result-label"><Gauge size={13} /> Connection Quality</span>
            <span className="sim-result-value" style={{ color: qualityStatus(liveMetrics.quality) === 'good' ? 'var(--sim-green)' : qualityStatus(liveMetrics.quality) === 'warn' ? 'var(--sim-yellow)' : 'var(--sim-red)' }}>
              {liveMetrics.quality}%
            </span>
            <span className="sim-result-sub">composite score</span>
            <span className={`sim-result-status ${qualityStatus(liveMetrics.quality)}`}>
              {qualityStatus(liveMetrics.quality) === 'good' ? 'Excellent' : qualityStatus(liveMetrics.quality) === 'warn' ? 'Fair' : 'Poor'}
            </span>
          </div>
        </div>
      </div>

      {/* ===== AI Predictive Response ===== */}
      <div className="sim-ai-card">
        <div className="sim-ai-header">
          <div className="sim-ai-icon"><Brain size={19} /></div>
          <div>
            <h3 className="sim-ai-title">WebPulse AI Adaptive Response</h3>
            <p className="sim-ai-sub">Predictions generated from the active simulation profile</p>
          </div>
        </div>
        {aiResponse ? (
          <div className="sim-ai-body">
            <div className="sim-ai-section">
              <h4>Prediction</h4>
              <span className={`sim-ai-risk ${aiResponse.condition}`}>
                {aiResponse.condition === 'critical' || aiResponse.condition === 'offline' ? <ShieldAlert size={14} /> : aiResponse.condition === 'degraded' ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
                {conditionLabel(aiResponse.condition)} Risk
              </span>
              <ul className="sim-ai-list">
                <li><CircleDot size={13} /> Confidence: {aiResponse.confidence}%</li>
                <li><Timer size={13} /> Expected impact: {aiResponse.eta}</li>
                <li><Gauge size={13} /> Predicted quality: {aiResponse.quality}%</li>
              </ul>
            </div>
            <div className="sim-ai-section">
              <h4>Reasoning</h4>
              <ul className="sim-ai-list">
                {aiResponse.reasons.map((r, i) => <li key={i}><Lightbulb size={13} /> {r}</li>)}
              </ul>
            </div>
            <div className="sim-ai-section" style={{ gridColumn: '1 / -1' }}>
              <h4>Recommended Proactive Actions</h4>
              <ul className="sim-ai-list" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: '8px 20px' }}>
                {aiResponse.actions.map((a, i) => (
                  <li key={i} style={{ width: 'auto' }}><CheckCircle2 size={13} /> {a}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <p style={{ fontSize: 13, color: 'var(--sim-text2)', margin: 0 }}>
            Apply a preset or custom configuration to generate an AI prediction for the simulated conditions.
          </p>
        )}
      </div>

      {/* ===== Simulation History ===== */}
      <div className="sim-card">
        <h3 className="sim-card-title">
          <span className="title-icon"><History size={16} /></span>
          Simulation History
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="sim-history-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Preset</th>
                <th>Latency</th>
                <th>Bandwidth</th>
                <th>Packet Loss</th>
                <th>Start Time</th>
                <th>Duration</th>
                <th>Result</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr><td colSpan="9" className="sim-history-empty">No simulations recorded yet. Apply a configuration to begin.</td></tr>
              ) : (
                history.map(h => (
                  <tr key={h.id}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--sim-cyan)' }}>{h.id}</td>
                    <td>{h.preset}</td>
                    <td>{h.latency} ms</td>
                    <td>{h.bandwidth}</td>
                    <td>{h.packetLoss}</td>
                    <td>{h.start}</td>
                    <td>{h.duration}</td>
                    <td>{h.result}</td>
                    <td>
                      <button
                        className="sim-repeat-btn"
                        onClick={() => {
                          const p = PRESETS.find(pp => pp.name === h.preset);
                          if (p) applyPreset(p);
                          else showToast('Custom profile — adjust sliders manually');
                        }}
                      >
                        Repeat
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`sim-toast ${toast.isError ? 'error' : ''}`}>
          {toast.isError ? <XCircle size={17} color="var(--sim-red)" /> : <CheckCircle2 size={17} color="var(--sim-green)" />}
          {toast.msg}
        </div>
      )}
    </div>
  );
}

// tiny inline icon helper for scenario buttons
function TrendingDownIcon(props) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="22 17 13.5 8.5 8.5 13.5 2 7" />
      <polyline points="16 17 22 17 22 11" />
    </svg>
  );
}

export default NetworkSimulator;
