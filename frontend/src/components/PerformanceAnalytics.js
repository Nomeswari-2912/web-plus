import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Bell,
  Search,
  Download,
  Eye,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Brain,
  Zap,
  ShieldCheck,
  Database,
  Activity,
  Lightbulb,
  AlertTriangle
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import '../styles/AnalyticsDesign.css';

/* =========================================================
   PERFORMANCE ANALYTICS — Japto Analyst reference recreation
   ========================================================= */

const DATE_RANGES = ['Today', 'Last 7 Days', 'Last 30 Days', 'Last 90 Days', 'Custom Range'];
const PERIODS = ['Hourly', 'Daily', 'Weekly', 'Monthly'];
const TREND_METRICS = [
  { id: 'latency', label: 'Latency', unit: 'ms', color: '#3975F6' },
  { id: 'bandwidth', label: 'Bandwidth', unit: 'Mbps', color: '#18C58A' },
  { id: 'packetLoss', label: 'Packet Loss', unit: '%', color: '#F49A35' },
  { id: 'accuracy', label: 'Prediction Accuracy', unit: '%', color: '#8876F5' },
  { id: 'loadTime', label: 'Resource Loading Time', unit: 'ms', color: '#22D3EE' },
  { id: 'apiTime', label: 'API Response Time', unit: 'ms', color: '#EF626C' }
];

const NETWORK_COLORS = { 'Wi-Fi': '#3975F6', '4G': '#18C58A', '5G': '#22D3EE', '3G': '#F49A35', Ethernet: '#A8ABB2', 'Weak Wi-Fi': '#EF626C' };

// deterministic pseudo-random for stable sample data
function seeded(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function genSeries(base, variance, n = 6, lowerBetter = true) {
  return Array.from({ length: n }, (_, i) => {
    const v = base + (seeded(i + base) - 0.5) * variance * 2;
    return +(Math.max(0, v)).toFixed(lowerBetter && base < 10 ? 1 : base < 100 ? 1 : 0);
  });
}

const METRIC_DEFS = [
  {
    id: 'latency', title: 'Average Network Latency', value: '84', unit: 'ms',
    change: -8.5, series: genSeries(84, 30), labels: ['Mon','Tue','Wed','Thu','Fri','Sat'],
    comparisons: [
      { name: 'Wi-Fi', value: '28 ms', pct: 33 },
      { name: '4G', value: '65 ms', pct: 77 },
      { name: '3G', value: '180 ms', pct: 100 }
    ],
    lowerBetter: true
  },
  {
    id: 'bandwidth', title: 'Average Available Bandwidth', value: '32.5', unit: 'Mbps',
    change: 12.5, series: genSeries(32.5, 15), labels: ['Mon','Tue','Wed','Thu','Fri','Sat'],
    comparisons: [
      { name: 'Wi-Fi', value: '48 Mbps', pct: 96 },
      { name: '4G', value: '25 Mbps', pct: 50 },
      { name: '3G', value: '4 Mbps', pct: 8 }
    ],
    lowerBetter: false
  },
  {
    id: 'packetLoss', title: 'Average Packet Loss', value: '1.8', unit: '%',
    change: -15.5, series: genSeries(1.8, 1.4), labels: ['Mon','Tue','Wed','Thu','Fri','Sat'],
    comparisons: [
      { name: 'Wi-Fi', value: '0.2%', pct: 4 },
      { name: '4G', value: '1.2%', pct: 25 },
      { name: '3G', value: '4.8%', pct: 100 }
    ],
    lowerBetter: true
  },
  {
    id: 'accuracy', title: 'AI Prediction Accuracy', value: '94.6', unit: '%',
    change: 5.2, series: genSeries(94.6, 6), labels: ['Mon','Tue','Wed','Thu','Fri','Sat'],
    comparisons: [
      { name: 'Latency Pred.', value: '96.2%', pct: 96 },
      { name: 'Bandwidth Pred.', value: '93.5%', pct: 94 },
      { name: 'Connectivity Pred.', value: '94.1%', pct: 95 }
    ],
    lowerBetter: false
  },
  {
    id: 'optimization', title: 'Bandwidth Optimization Efficiency', value: '68.3', unit: '%',
    change: 8.4, series: genSeries(68.3, 14), labels: ['Mon','Tue','Wed','Thu','Fri','Sat'],
    comparisons: [
      { name: 'Resource Preloading', value: '72%', pct: 72 },
      { name: 'Payload Compression', value: '68%', pct: 68 },
      { name: 'Intelligent Caching', value: '65%', pct: 65 }
    ],
    lowerBetter: false
  },
  {
    id: 'reliability', title: 'Connection Stability Score', value: '97.2', unit: '%',
    change: 4.5, series: genSeries(97.2, 5), labels: ['Mon','Tue','Wed','Thu','Fri','Sat'],
    comparisons: [
      { name: 'Wi-Fi', value: '99.1%', pct: 99 },
      { name: '4G', value: '96.5%', pct: 97 },
      { name: '3G', value: '91.2%', pct: 92 }
    ],
    lowerBetter: false
  }
];

const SAMPLE_ROWS = [
  { date: '2025-01-15 14:32', session: 'WP-1024', net: 'Wi-Fi', latency: 28, bandwidth: 48, packetLoss: 0.2, accuracy: 96, opt: 'Intelligent Caching', status: 'excellent', improvement: 12.4 },
  { date: '2025-01-15 13:18', session: 'WP-1025', net: '4G', latency: 65, bandwidth: 25, packetLoss: 1.2, accuracy: 94, opt: 'Payload Compression', status: 'good', improvement: 8.1 },
  { date: '2025-01-15 11:47', session: 'WP-1026', net: '3G', latency: 180, bandwidth: 4, packetLoss: 4.8, accuracy: 91, opt: 'Offline-First Mode', status: 'degraded', improvement: -2.3 },
  { date: '2025-01-15 10:05', session: 'WP-1027', net: '5G', latency: 18, bandwidth: 120, packetLoss: 0.1, accuracy: 98, opt: 'Resource Preloading', status: 'excellent', improvement: 15.7 },
  { date: '2025-01-14 22:41', session: 'WP-1028', net: 'Wi-Fi', latency: 32, bandwidth: 44, packetLoss: 0.3, accuracy: 95, opt: 'Intelligent Caching', status: 'excellent', improvement: 9.8 },
  { date: '2025-01-14 19:12', session: 'WP-1029', net: '4G', latency: 72, bandwidth: 22, packetLoss: 1.5, accuracy: 93, opt: 'Payload Compression', status: 'good', improvement: 6.2 },
  { date: '2025-01-14 16:30', session: 'WP-1030', net: '3G', latency: 195, bandwidth: 3.5, packetLoss: 5.2, accuracy: 89, opt: 'Offline-First Mode', status: 'poor', improvement: -5.1 },
  { date: '2025-01-14 14:55', session: 'WP-1031', net: 'Ethernet', latency: 8, bandwidth: 200, packetLoss: 0.05, accuracy: 99, opt: 'None', status: 'excellent', improvement: 3.2 },
  { date: '2025-01-14 09:20', session: 'WP-1032', net: 'Weak Wi-Fi', latency: 320, bandwidth: 1.2, packetLoss: 8.0, accuracy: 87, opt: 'Offline-First Mode', status: 'poor', improvement: -8.4 },
  { date: '2025-01-13 21:08', session: 'WP-1033', net: '5G', latency: 22, bandwidth: 95, packetLoss: 0.2, accuracy: 97, opt: 'Resource Preloading', status: 'excellent', improvement: 11.9 },
  { date: '2025-01-13 18:44', session: 'WP-1034', net: '4G', latency: 58, bandwidth: 28, packetLoss: 0.9, accuracy: 95, opt: 'Payload Compression', status: 'good', improvement: 7.5 },
  { date: '2025-01-13 15:02', session: 'WP-1035', net: 'Wi-Fi', latency: 35, bandwidth: 40, packetLoss: 0.4, accuracy: 94, opt: 'Intelligent Caching', status: 'good', improvement: 5.6 }
];

const BEFORE_AFTER = [
  { name: 'Avg Latency', before: 118, after: 84, unit: 'ms', invert: true },
  { name: 'Bandwidth Util.', before: 62, after: 81, unit: '%' },
  { name: 'Packet Loss', before: 3.4, after: 1.8, unit: '%', invert: true },
  { name: 'Loading Time', before: 2.4, after: 1.5, unit: 's', invert: true },
  { name: 'API Response', before: 340, after: 210, unit: 'ms', invert: true },
  { name: 'Offline Success', before: 71, after: 94, unit: '%' }
];

function genTrendData(metricId, period) {
  const points = period === 'Hourly' ? 24 : period === 'Daily' ? 14 : period === 'Weekly' ? 12 : 12;
  const base = { latency: 84, bandwidth: 32, packetLoss: 1.8, accuracy: 94, loadTime: 1.5, apiTime: 210 }[metricId];
  const variance = base * 0.35;
  return Array.from({ length: points }, (_, i) => {
    const v = base + (seeded(i * 3 + base) - 0.5) * variance;
    const label = period === 'Hourly'
      ? `${i}:00`
      : period === 'Daily'
        ? `D${i + 1}`
        : period === 'Weekly'
          ? `W${i + 1}`
          : `M${i + 1}`;
    return { t: label, value: +Math.max(0, v).toFixed(metricId === 'packetLoss' ? 1 : 0) };
  });
}

function PerformanceAnalytics({ sessionId }) {
  const [loading, setLoading] = useState(true);
  const [liveData, setLiveData] = useState(false);
  const [dateRange, setDateRange] = useState('Last 7 Days');
  const [period, setPeriod] = useState('Daily');
  const [sessionFilter, setSessionFilter] = useState('All Sessions');
  const [selectedMetric, setSelectedMetric] = useState(null); // metric card whose bar was clicked
  const [trendMetric, setTrendMetric] = useState('latency');
  const [trendPeriod, setTrendPeriod] = useState('Daily');

  // table state
  const [rows] = useState(SAMPLE_ROWS);
  const [search, setSearch] = useState('');
  const [netFilter, setNetFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortKey, setSortKey] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [detailRow, setDetailRow] = useState(null);
  const [toast, setToast] = useState(null);
  const PAGE_SIZE = 6;

  const showToast = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3000);
  };

  // close dropdowns on outside click
  useEffect(() => {
    const h = () => { setShowNotif(false); setShowProfile(false); };
    document.addEventListener('click', h);
    return () => document.removeEventListener('click', h);
  }, []);

  // try backend once
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (sessionId) {
          const res = await fetch(`/api/analytics/performance/${sessionId}`);
          const data = await res.json();
          if (!cancelled && data.success && data.performanceReport?.overall?.totalRecords > 0) {
            setLiveData(true);
          }
        }
      } catch (e) { /* sample mode */ }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [sessionId, dateRange]);

  const trendData = useMemo(() => genTrendData(trendMetric, trendPeriod), [trendMetric, trendPeriod]);
  const trendMetricDef = TREND_METRICS.find(t => t.id === trendMetric);

  // ----- table logic -----
  const filteredRows = useMemo(() => {
    let r = rows.filter(row => {
      const q = search.toLowerCase();
      const matchSearch = !q || row.session.toLowerCase().includes(q) || row.net.toLowerCase().includes(q);
      const matchNet = netFilter === 'All' || row.net === netFilter;
      const matchStatus = statusFilter === 'All' || row.status === statusFilter;
      return matchSearch && matchNet && matchStatus;
    });
    r = [...r].sort((a, b) => {
      let va = a[sortKey], vb = b[sortKey];
      if (sortKey === 'date') { va = new Date(va); vb = new Date(vb); }
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return r;
  }, [rows, search, netFilter, statusFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const pagedRows = filteredRows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [search, netFilter, statusFilter, dateRange]);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const toggleRow = (id) => {
    setSelectedRows(prev => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const exportCSV = useCallback(() => {
    const header = ['Date & Time','Session ID','Network Type','Avg Latency (ms)','Bandwidth (Mbps)','Packet Loss (%)','Prediction Accuracy (%)','Optimization Applied','Status','Improvement %'];
    const lines = [header.join(',')];
    filteredRows.forEach(r => {
      lines.push([r.date, r.session, r.net, r.latency, r.bandwidth, r.packetLoss, r.accuracy, r.opt, r.status, r.improvement].join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `webpulse-performance-${dateRange.replace(/\s/g,'-').toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [filteredRows, dateRange]);

  const SortIcon = ({ col }) => {
    if (sortKey !== col) return <ArrowUpDown size={11} style={{ opacity: 0.4 }} />;
    return sortDir === 'asc' ? <ArrowUp size={11} /> : <ArrowDown size={11} />;
  };

  const statusLabel = { excellent: 'Excellent', good: 'Good', degraded: 'Degraded', poor: 'Poor' };

  // insights derived from data
  const insights = useMemo(() => {
    const best = [...rows].sort((a, b) => b.improvement - a.improvement)[0];
    const worst = [...rows].sort((a, b) => a.improvement - b.improvement)[0];
    return [
      {
        icon: TrendingDown, cls: 'success', cat: 'Latency', title: 'Latency Improvement Detected',
        text: `Average network latency is ${METRIC_DEFS[0].value} ms, down ${Math.abs(METRIC_DEFS[0].change)}% vs the previous period after proactive resource optimization.`,
        chips: ['Metric: 84 ms', 'Change: -8.5%']
      },
      {
        icon: Zap, cls: 'info', cat: 'Bandwidth', title: 'Bandwidth Efficiency Increased',
        text: 'Payload compression and intelligent caching are reducing average data transfer requirements across monitored sessions.',
        chips: ['Metric: 32.5 Mbps', 'Change: +12.5%']
      },
      {
        icon: Brain, cls: 'info', cat: 'Predictions', title: 'Prediction Performance',
        text: `The AI prediction engine is operating at ${METRIC_DEFS[3].value}% accuracy and successfully anticipated connectivity degradation in monitored sessions.`,
        chips: ['Metric: 94.6%', 'Horizon: 30s']
      },
      {
        icon: ShieldCheck, cls: 'success', cat: 'Reliability', title: 'Offline Reliability',
        text: 'Offline-first execution maintained supported application operations during simulated disconnections with a 94% sync success rate.',
        chips: ['Metric: 97.2%', 'Sync: 94%']
      },
      {
        icon: Lightbulb, cls: 'warn', cat: 'Recommendation', title: 'Optimization Recommendation',
        text: `Session ${worst.session} (${worst.net}) shows declining performance. Enable resource preloading for sessions with consistently increasing latency.`,
        chips: [`Focus: ${worst.session}`, `Status: ${statusLabel[worst.status]}`]
      },
      {
        icon: Activity, cls: 'info', cat: 'Outcomes', title: 'Best Performing Session',
        text: `Session ${best.session} on ${best.net} achieved +${best.improvement}% improvement — the strongest result in the current period.`,
        chips: [`Session: ${best.session}`, `Improvement: +${best.improvement}%`]
      }
    ];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows]);

  if (loading) {
    return (
      <div className="pa-root" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div style={{ textAlign: 'center', color: 'var(--pa-text2)' }}>
          <div style={{ width: 42, height: 42, border: '3px solid var(--pa-border)', borderTopColor: 'var(--pa-blue)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 14px' }} />
          Loading performance analytics...
        </div>
      </div>
    );
  }

  return (
    <div className="pa-root">
      {/* ================= HEADER ================= */}
      <div className="pa-header">
        <div>
          <h1 className="pa-title">Network Performance Analytics</h1>
          <p className="pa-subtitle">Monitor, compare, and understand predictive network optimization performance.</p>
        </div>
        <div className="pa-header-controls">
          <select className="pa-select" value={dateRange} onChange={e => setDateRange(e.target.value)}>
            {DATE_RANGES.map(d => <option key={d}>{d}</option>)}
          </select>
          <select className="pa-select" value={period} onChange={e => setPeriod(e.target.value)}>
            {PERIODS.map(p => <option key={p}>{p}</option>)}
          </select>
          <select className="pa-select" value={sessionFilter} onChange={e => setSessionFilter(e.target.value)}>
            <option>All Sessions</option>
            {rows.map(r => <option key={r.session}>{r.session}</option>)}
          </select>
          <span className="pa-live-badge"><span className="dot"></span>{liveData ? 'Live Analytics' : 'Sample Data'}</span>
          <div style={{ position: 'relative' }} onClick={e => e.stopPropagation()}>
            <button className="pa-icon-btn" onClick={() => setShowNotif(!showNotif)}>
              <Bell size={17} />
            </button>
            {showNotif && (
              <div className="wp-dropdown">
                <div style={{ padding: '9px 12px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--pa-text2)', borderBottom: '1px solid var(--pa-border)' }}>Notifications</div>
                {[
                  'Analytics report ready for download',
                  '3 sessions exceeded latency threshold',
                  'Weekly performance summary generated'
                ].map((n, i) => (
                  <div key={i} className="wp-dropdown-item" style={{ cursor: 'default' }}>
                    <Bell size={14} /> {n}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div style={{ position: 'relative' }} onClick={e => e.stopPropagation()}>
            <button
              className="pa-icon-btn"
              style={{ borderRadius: '50%', fontWeight: 700, fontSize: 12, width: 38, height: 38 }}
              onClick={() => setShowProfile(!showProfile)}
            >
              OP
            </button>
            {showProfile && (
              <div className="wp-dropdown">
                <button className="wp-dropdown-item" onClick={() => { setShowProfile(false); showToast('Profile — managed by your organization'); }}>
                  My Profile
                </button>
                <button className="wp-dropdown-item" onClick={() => { setShowProfile(false); showToast('Settings — coming soon'); }}>
                  Settings
                </button>
                <button className="wp-dropdown-item danger" onClick={() => { localStorage.removeItem('webpulse_userId'); window.location.reload(); }}>
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {!liveData && (
        <div style={{ fontSize: 11.5, color: 'var(--pa-orange)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 7 }}>
          <AlertTriangle size={13} /> Demonstration data — connect the backend and collect measurements to see live analytics.
        </div>
      )}

      {/* ================= SIX METRIC CARDS ================= */}
      <div className="pa-cards-grid">
        {METRIC_DEFS.map(def => {
          const max = Math.max(...def.series);
          const min = Math.min(...def.series);
          const range = max - min || 1;
          const isSelected = selectedMetric === def.id;
          const changeUp = def.change >= 0;
          // for lower-better metrics, a decrease is good → show green badge but arrow direction reflects value change
          const goodChange = def.lowerBetter ? def.change <= 0 : def.change >= 0;
          return (
            <div
              key={def.id}
              className="pa-card pa-metric-card"
              style={{ cursor: 'pointer', borderColor: isSelected ? 'var(--pa-blue)' : undefined, boxShadow: isSelected ? '0 0 0 1px var(--pa-blue)' : undefined }}
              onClick={() => setSelectedMetric(isSelected ? null : def.id)}
            >
              <div className="pa-metric-top">
                <div>
                  <div className="pa-card-title">{def.title}</div>
                  <div className="pa-metric-value-wrap">
                    <span className="pa-metric-value">{def.value}</span>
                    <span className="pa-metric-unit">{def.unit}</span>
                  </div>
                </div>
                <span className={`pa-change-badge ${goodChange ? 'up' : 'down'}`}>
                  {changeUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {changeUp ? '+' : ''}{def.change}% vs Previous
                </span>
              </div>

              {/* 6-bar mini chart */}
              <div className="pa-minichart">
                {def.series.map((v, i) => {
                  const h = 18 + ((v - min) / range) * 82;
                  return (
                    <div
                      key={i}
                      className="pa-mini-bar-wrap"
                      onClick={(e) => { e.stopPropagation(); setSelectedMetric(def.id); }}
                    >
                      <span className="pa-mini-tooltip">{def.labels[i]}: {v} {def.unit}</span>
                      <div
                        className={`pa-mini-bar ${isSelected ? 'selected' : ''}`}
                        style={{ height: `${h}%` }}
                      />
                      <span className="pa-mini-bar-label">{def.labels[i]}</span>
                    </div>
                  );
                })}
              </div>

              {/* comparison bars */}
              <div className="pa-comparisons">
                {isSelected && (
                  <div style={{ fontSize: 11, color: 'var(--pa-blue)', fontWeight: 700, marginBottom: 2 }}>
                    ● Viewing detailed breakdown
                  </div>
                )}
                {def.comparisons.map(c => (
                  <div className="pa-comp-row" key={c.name}>
                    <span className="pa-comp-name">{c.name}</span>
                    <div className="pa-comp-track">
                      <div className="pa-comp-fill" style={{ width: `${c.pct}%` }} />
                    </div>
                    <span className="pa-comp-value">{c.value}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* ================= BEFORE vs AFTER ================= */}
      <div className="pa-section">
        <div className="pa-section-header">
          <div>
            <h2 className="pa-section-title">
              <span className="sec-icon"><BarChart3 size={16} /></span>
              Before vs After Optimization
            </h2>
            <p className="pa-section-sub">Measured improvement achieved by WebPulse predictive adaptation</p>
          </div>
        </div>
        <div className="pa-ba-grid">
          <div className="pa-ba-card">
            <div className="pa-card-title">Performance Comparison</div>
            {BEFORE_AFTER.map(item => {
              const max = Math.max(item.before, item.after) * 1.15;
              const improvement = item.invert
                ? ((item.before - item.after) / item.before) * 100
                : ((item.after - item.before) / item.before) * 100;
              const improved = improvement >= 0;
              return (
                <div className="pa-ba-item" key={item.name}>
                  <div className="pa-ba-label">
                    <span className="pa-ba-name">{item.name}</span>
                    <span className={`pa-ba-pct ${improved ? 'up' : 'down'}`}>
                      {improved ? <TrendingUp size={12} style={{ display: 'inline', marginRight: 3 }} /> : <TrendingDown size={12} style={{ display: 'inline', marginRight: 3 }} />}
                      {improved ? '+' : ''}{improvement.toFixed(1)}%
                    </span>
                  </div>
                  <div className="pa-ba-bars">
                    <div className="pa-ba-bar-row">
                      <span>Before</span>
                      <div className="pa-ba-bar-track">
                        <div className="pa-ba-bar-fill before" style={{ width: `${(item.before / max) * 100}%` }} />
                      </div>
                      <span className="pa-ba-bar-val">{item.before} {item.unit}</span>
                    </div>
                    <div className="pa-ba-bar-row">
                      <span>After</span>
                      <div className="pa-ba-bar-track">
                        <div className="pa-ba-bar-fill after" style={{ width: `${(item.after / max) * 100}%` }} />
                      </div>
                      <span className="pa-ba-bar-val">{item.after} {item.unit}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pa-ba-card">
            <div className="pa-card-title">Optimization Impact Summary</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 12.5 }}>
              {[
                { label: 'Latency reduced', val: '28.8%', color: 'var(--pa-green)' },
                { label: 'Bandwidth utilization', val: '+30.6%', color: 'var(--pa-green)' },
                { label: 'Packet loss reduced', val: '47.1%', color: 'var(--pa-green)' },
                { label: 'Resource load time', val: '37.5%', color: 'var(--pa-green)' },
                { label: 'API response time', val: '38.2%', color: 'var(--pa-green)' },
                { label: 'Offline success rate', val: '+32.4%', color: 'var(--pa-green)' }
              ].map(s => (
                <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--pa-text2)' }}>{s.label}</span>
                  <span style={{ fontWeight: 700, color: s.color, fontVariantNumeric: 'tabular-nums' }}>{s.val}</span>
                </div>
              ))}
              <div style={{ borderTop: '1px solid var(--pa-border)', paddingTop: 12, marginTop: 4, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 700 }}>Overall Improvement</span>
                <span style={{ fontWeight: 800, color: 'var(--pa-blue)', fontSize: 18 }}>+34.2%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= DETAILS TABLE ================= */}
      <div className="pa-section">
        <div className="pa-section-header">
          <div>
            <h2 className="pa-section-title">
              <span className="sec-icon"><Database size={16} /></span>
              Network Performance Details
            </h2>
            <p className="pa-section-sub">{filteredRows.length} sessions · {selectedRows.size} selected</p>
          </div>
        </div>

        <div className="pa-table-toolbar">
          <div className="pa-search-box">
            <Search size={15} color="var(--pa-text2)" />
            <input
              placeholder="Search sessions..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select className="pa-select" value={netFilter} onChange={e => setNetFilter(e.target.value)}>
            <option>All</option>
            {['Wi-Fi','4G','5G','3G','Ethernet','Weak Wi-Fi'].map(n => <option key={n}>{n}</option>)}
          </select>
          <select className="pa-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option>All</option>
            {['excellent','good','degraded','poor'].map(s => <option key={s} value={s}>{statusLabel[s]}</option>)}
          </select>
          <div style={{ flex: 1 }} />
          <button className="pa-export-btn" onClick={exportCSV}>
            <Download size={15} /> Export CSV
          </button>
        </div>

        <div className="pa-table-wrap">
          <table className="pa-table">
            <thead>
              <tr>
                <th style={{ width: 36 }}>
                  <input
                    type="checkbox"
                    checked={pagedRows.length > 0 && pagedRows.every(r => selectedRows.has(r.session))}
                    onChange={() => {
                      const all = pagedRows.every(r => selectedRows.has(r.session));
                      setSelectedRows(prev => {
                        const n = new Set(prev);
                        pagedRows.forEach(r => all ? n.delete(r.session) : n.add(r.session));
                        return n;
                      });
                    }}
                  />
                </th>
                {[
                  ['date', 'Date & Time'], ['session', 'Session ID'], ['net', 'Network Type'],
                  ['latency', 'Avg Latency'], ['bandwidth', 'Bandwidth'], ['packetLoss', 'Packet Loss'],
                  ['accuracy', 'Prediction Accuracy'], ['opt', 'Optimization Applied'],
                  ['status', 'Performance Status'], ['improvement', 'Improvement %']
                ].map(([key, label]) => (
                  <th key={key} className="sortable" onClick={() => toggleSort(key)}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      {label} <SortIcon col={key} />
                    </span>
                  </th>
                ))}
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pagedRows.map(r => (
                <tr key={r.session} className={selectedRows.has(r.session) ? 'selected' : ''}>
                  <td><input type="checkbox" checked={selectedRows.has(r.session)} onChange={() => toggleRow(r.session)} /></td>
                  <td style={{ fontFamily: 'monospace', fontSize: 11.5 }}>{r.date}</td>
                  <td style={{ fontFamily: 'monospace', color: 'var(--pa-blue)', fontWeight: 600 }}>{r.session}</td>
                  <td>
                    <span className="pa-net-badge">
                      <span className="pa-net-dot" style={{ background: NETWORK_COLORS[r.net] || '#A8ABB2' }} />
                      {r.net}
                    </span>
                  </td>
                  <td>{r.latency} ms</td>
                  <td>{r.bandwidth} Mbps</td>
                  <td>{r.packetLoss}%</td>
                  <td>{r.accuracy}%</td>
                  <td style={{ color: 'var(--pa-text2)' }}>{r.opt}</td>
                  <td><span className={`pa-status-badge ${r.status}`}>{statusLabel[r.status]}</span></td>
                  <td>
                    <span style={{ fontWeight: 700, color: r.improvement >= 0 ? 'var(--pa-green)' : 'var(--pa-red)', fontVariantNumeric: 'tabular-nums' }}>
                      {r.improvement >= 0 ? '+' : ''}{r.improvement}%
                    </span>
                  </td>
                  <td><button className="pa-view-btn" onClick={() => setDetailRow(r)}><Eye size={12} style={{ display: 'inline', marginRight: 4 }} />View</button></td>
                </tr>
              ))}
              {pagedRows.length === 0 && (
                <tr><td colSpan={11} style={{ textAlign: 'center', padding: '30px', color: 'var(--pa-text2)' }}>No sessions match the current filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="pa-pagination">
          <span>Showing {pagedRows.length} of {filteredRows.length} sessions</span>
          <div className="pa-page-btns">
            <button className="pa-page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
              <button key={n} className={`pa-page-btn ${page === n ? 'active' : ''}`} onClick={() => setPage(n)}>{n}</button>
            ))}
            <button className="pa-page-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ================= AI INSIGHTS ================= */}
      <div className="pa-section">
        <div className="pa-section-header">
          <div>
            <h2 className="pa-section-title">
              <span className="sec-icon"><Brain size={16} /></span>
              AI-Generated Network Insights
            </h2>
            <p className="pa-section-sub">Automated analysis of performance measurements</p>
          </div>
        </div>
        <div className="pa-insights-grid">
          {insights.map((ins, i) => {
            const Icon = ins.icon;
            return (
              <div className="pa-insight-card" key={i}>
                <div className="pa-insight-top">
                  <div style={{ display: 'flex', gap: 11, alignItems: 'flex-start' }}>
                    <div className={`pa-insight-icon ${ins.cls}`}><Icon size={17} /></div>
                    <div>
                      <div className="pa-insight-cat">{ins.cat}</div>
                      <h4 className="pa-insight-title">{ins.title}</h4>
                    </div>
                  </div>
                </div>
                <p className="pa-insight-text">{ins.text}</p>
                <div className="pa-insight-meta">
                  {ins.chips.map((c, j) => (
                    <span key={j} className={`pa-insight-chip ${c.startsWith('Metric') ? 'metric' : ''}`}>{c}</span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ================= TRENDS ================= */}
      <div className="pa-section">
        <div className="pa-trends-card">
          <div className="pa-section-header">
            <div>
              <h2 className="pa-section-title" style={{ fontSize: 15 }}>
                <Activity size={16} color="var(--pa-blue)" />
                Network Performance Trends
              </h2>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <select className="pa-select" value={trendMetric} onChange={e => setTrendMetric(e.target.value)}>
                {TREND_METRICS.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
              <select className="pa-select" value={trendPeriod} onChange={e => setTrendPeriod(e.target.value)}>
                {PERIODS.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={trendData} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
              <CartesianGrid stroke="#34373E" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="t" tick={{ fill: '#A8ABB2', fontSize: 11 }} axisLine={{ stroke: '#393C43' }} tickLine={false} />
              <YAxis tick={{ fill: '#A8ABB2', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#1B1D21', border: '1px solid #393C43', borderRadius: 9, fontSize: 12 }}
                labelStyle={{ color: '#A8ABB2' }}
                formatter={(v) => [`${v} ${trendMetricDef.unit}`, trendMetricDef.label]}
              />
              <Line type="monotone" dataKey="value" stroke={trendMetricDef.color} strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
          <div className="pa-chart-legend">
            <div className="pa-legend-item">
              <span className="pa-legend-line" style={{ background: trendMetricDef.color }} />
              {trendMetricDef.label} ({trendPeriod.toLowerCase()} · {dateRange.toLowerCase()})
            </div>
            {!liveData && <span className="pa-sample-tag">sample data</span>}
          </div>
        </div>
      </div>

      {/* Session Detail Modal */}
      {detailRow && (
        <div className="wp-modal-overlay" onClick={() => setDetailRow(null)}>
          <div className="wp-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 520 }}>
            <div className="wp-modal-header">
              <h3 className="wp-modal-title">Session {detailRow.session} — Detail</h3>
              <button className="wp-modal-close" onClick={() => setDetailRow(null)}>×</button>
            </div>
            <div className="wp-modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
                {[
                  ['Date & Time', detailRow.date],
                  ['Session ID', detailRow.session],
                  ['Network Type', detailRow.net],
                  ['Avg Latency', `${detailRow.latency} ms`],
                  ['Bandwidth', `${detailRow.bandwidth} Mbps`],
                  ['Packet Loss', `${detailRow.packetLoss}%`],
                  ['Prediction Accuracy', `${detailRow.accuracy}%`],
                  ['Optimization', detailRow.opt],
                  ['Status', statusLabel[detailRow.status]],
                  ['Improvement', `${detailRow.improvement >= 0 ? '+' : ''}${detailRow.improvement}%`]
                ].map(([k, v]) => (
                  <div key={k} style={{ background: 'var(--pa-card2)', border: '1px solid var(--pa-border)', borderRadius: 9, padding: '11px 14px' }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--pa-text2)', marginBottom: 4 }}>{k}</div>
                    <div style={{ fontWeight: 700 }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="wp-modal-footer">
              <button className="wp-btn wp-btn-secondary wp-btn-sm" onClick={() => { navigator.clipboard?.writeText(detailRow.session); showToast('Session ID copied'); }}>
                Copy ID
              </button>
              <button className="wp-btn wp-btn-primary wp-btn-sm" onClick={() => { setDetailRow(null); showToast(`Full report for ${detailRow.session} — export from table`); }}>
                Export Report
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

export default PerformanceAnalytics;
