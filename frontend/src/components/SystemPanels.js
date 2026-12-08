import React, { useState } from 'react';
import {
  Settings,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  ExternalLink,
  Mail,
  MessageCircle,
  Search
} from 'lucide-react';

/* ============================================================
   SETTINGS PANEL — functional preferences persisted to localStorage
   ============================================================ */

const SETTING_DEFS = [
  {
    group: 'Monitoring',
    items: [
      { key: 'autoMonitor', label: 'Auto-start monitoring on launch', desc: 'Begin collecting measurements automatically', type: 'toggle', default: true },
      { key: 'sampleInterval', label: 'Sample interval', desc: 'How often network metrics are recorded', type: 'select', options: ['10s', '30s', '1m', '5m'], default: '30s' },
      { key: 'retentionDays', label: 'Data retention', desc: 'How long measurement history is kept', type: 'select', options: ['7 days', '30 days', '90 days'], default: '30 days' }
    ]
  },
  {
    group: 'Predictions',
    items: [
      { key: 'predictionAlerts', label: 'Degradation alerts', desc: 'Notify when degradation is predicted', type: 'toggle', default: true },
      { key: 'horizon', label: 'Default forecast horizon', desc: 'Prediction window for AI forecasts', type: 'select', options: ['15s', '30s', '1m', '5m'], default: '30s' },
      { key: 'autoProactive', label: 'Auto-execute proactive actions', desc: 'Let WebPulse adapt without confirmation', type: 'toggle', default: false }
    ]
  },
  {
    group: 'Privacy & Data',
    items: [
      { key: 'shareAnalytics', label: 'Share anonymous analytics', desc: 'Help improve prediction models', type: 'toggle', default: false },
      { key: 'localOnly', label: 'Local-only mode', desc: 'Never send data off this device', type: 'toggle', default: true }
    ]
  }
];

export function SettingsPanel() {
  const [settings, setSettings] = useState(() => {
    const saved = {};
    SETTING_DEFS.forEach(g => g.items.forEach(i => {
      saved[i.key] = localStorage.getItem(`wp_setting_${i.key}`) ?? i.default;
    }));
    return saved;
  });
  const [saved, setSaved] = useState(false);

  const update = (key, value) => {
    setSettings(s => ({ ...s, [key]: value }));
    setSaved(false);
  };

  const saveAll = () => {
    Object.entries(settings).forEach(([k, v]) => localStorage.setItem(`wp_setting_${k}`, v));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const resetAll = () => {
    const fresh = {};
    SETTING_DEFS.forEach(g => g.items.forEach(i => {
      fresh[i.key] = i.default;
      localStorage.removeItem(`wp_setting_${i.key}`);
    }));
    setSettings(fresh);
  };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '28px 20px 48px' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Settings</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13.5 }}>
          Configure monitoring, predictions, and data preferences. Changes are saved locally.
        </p>
      </div>

      {SETTING_DEFS.map(group => (
        <div key={group.group} className="wp-card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '18px 22px', marginBottom: 16 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Settings size={15} color="var(--purple)" /> {group.group}
          </h3>
          {group.items.map(item => (
            <div key={item.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>{item.label}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{item.desc}</div>
              </div>
              {item.type === 'toggle' ? (
                <button
                  onClick={() => update(item.key, settings[item.key] === true || settings[item.key] === 'true' ? false : true)}
                  style={{
                    width: 44, height: 24, borderRadius: 999, border: 'none', cursor: 'pointer',
                    background: (settings[item.key] === true || settings[item.key] === 'true') ? 'var(--gradient-primary)' : 'var(--bg-secondary)',
                    position: 'relative', transition: 'background 0.2s ease', flexShrink: 0
                  }}
                >
                  <span style={{
                    position: 'absolute', top: 3, left: (settings[item.key] === true || settings[item.key] === 'true') ? 23 : 3,
                    width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left 0.2s ease',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.4)'
                  }} />
                </button>
              ) : (
                <select
                  value={settings[item.key]}
                  onChange={e => update(item.key, e.target.value)}
                  style={{
                    background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8,
                    padding: '8px 12px', color: 'var(--text-main)', fontSize: 13, fontFamily: 'inherit', cursor: 'pointer'
                  }}
                >
                  {item.options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              )}
            </div>
          ))}
        </div>
      ))}

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        <button className="wp-btn wp-btn-secondary" onClick={resetAll}>Reset Defaults</button>
        <button className="wp-btn wp-btn-primary" onClick={saveAll}>
          {saved ? <><CheckCircle2 size={15} /> Saved</> : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   HELP & SUPPORT PANEL — searchable FAQ + contact actions
   ============================================================ */

const FAQS = [
  { q: 'What is WebPulse?', a: 'WebPulse is a predictive network-aware application that monitors your connection in real time, forecasts degradation before it happens, and proactively adapts your app — preloading resources, compressing payloads, and enabling offline-first mode.' },
  { q: 'How does prediction work?', a: 'The prediction engine analyzes latency, bandwidth, jitter, and packet loss trends from your session measurements, then forecasts network quality across multiple horizons (15s to 5m) with confidence intervals.' },
  { q: 'Is my data private?', a: 'By default all measurements stay on this device or your configured backend. Enable "Local-only mode" in Settings to guarantee nothing leaves your machine.' },
  { q: 'What does the Network Simulator do?', a: 'It lets you safely test how WebPulse responds to degraded conditions — 3G, high latency, packet loss, disconnections — without affecting your real connection.' },
  { q: 'Why do I see sample data?', a: 'When the backend is unreachable or a session has no measurements yet, dashboards show clearly-labeled demonstration data so you can explore the UI.' },
  { q: 'How do proactive actions work?', a: 'When the AI predicts degradation, WebPulse queues non-critical requests, preloads essentials, compresses payloads, and prepares offline caches — you can review or override any action.' },
  { q: 'How do I add a monitor?', a: 'Click "+ Add Monitor" in the top header, name it, choose a type and sampling interval. The monitor begins tracking immediately.' },
  { q: 'Can I export my data?', a: 'Yes — Performance Analytics supports CSV export of session details, and metric cards offer per-metric CSV export on the Dashboard.' }
];

export function HelpPanel() {
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState(null);
  const [chatMsg, setChatMsg] = useState(null);

  const filtered = FAQS.filter(f =>
    !query || f.q.toLowerCase().includes(query.toLowerCase()) || f.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div style={{ maxWidth: 780, margin: '0 auto', padding: '28px 20px 48px' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Help & Support</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13.5 }}>
          Find answers about WebPulse features, predictions, and proactive actions.
        </p>
      </div>

      <div className="wp-field" style={{ marginBottom: 20 }}>
        <div style={{ position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input
            type="text"
            placeholder="Search help articles..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            style={{
              width: '100%', padding: '12px 13px 12px 40px',
              background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10,
              color: 'var(--text-main)', fontSize: 14, fontFamily: 'inherit', outline: 'none'
            }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
        {filtered.map((f, i) => {
          const realIdx = FAQS.indexOf(f);
          const open = openIdx === realIdx;
          return (
            <div key={realIdx} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
              <button
                onClick={() => setOpenIdx(open ? null : realIdx)}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '15px 18px', background: 'transparent', border: 'none', cursor: 'pointer',
                  color: 'var(--text-main)', fontSize: 13.5, fontWeight: 600, fontFamily: 'inherit', textAlign: 'left'
                }}
              >
                {f.q}
                {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {open && (
                <div style={{ padding: '0 18px 16px', fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                  {f.a}
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-secondary)', fontSize: 13.5 }}>
            No articles match "{query}". Try different keywords or contact support below.
          </div>
        )}
      </div>

      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '22px' }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Still need help?</h3>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <a href="mailto:support@webpulse.app" className="wp-btn wp-btn-secondary wp-btn-sm" style={{ textDecoration: 'none' }}>
            <Mail size={14} /> Email Support
          </a>
          <button
            className="wp-btn wp-btn-secondary wp-btn-sm"
            onClick={() => { setChatMsg('Live chat is not configured. Please use email support.'); setTimeout(() => setChatMsg(null), 3000); }}
          >
            <MessageCircle size={14} /> Live Chat
          </button>
          <a href="https://devin.ai/support" target="_blank" rel="noreferrer" className="wp-btn wp-btn-secondary wp-btn-sm" style={{ textDecoration: 'none' }}>
            <ExternalLink size={14} /> Documentation
          </a>
        </div>
        {chatMsg && (
          <div style={{ marginTop: 12, fontSize: 12.5, color: 'var(--yellow, #FACC15)' }}>{chatMsg}</div>
        )}
      </div>
    </div>
  );
}
