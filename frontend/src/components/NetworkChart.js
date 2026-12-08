import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function NetworkChart({ sessionId }) {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionId) {
      loadChartData();
    }
  }, [sessionId]);

  const loadChartData = async () => {
    try {
      const response = await fetch(`/api/network/analyze/${sessionId}`);
      const data = await response.json();

      if (data.success && data.session) {
        // Format measurements for chart
        const measurements = data.session.measurements || [];
        const formattedData = measurements.map((m, index) => ({
          time: index,
          downloadSpeed: parseFloat(m.downloadSpeed || 0).toFixed(2),
          latency: parseFloat(m.latency || 0).toFixed(0),
          packetLoss: parseFloat(m.packetLoss || 0) * 100
        }));

        setChartData(formattedData);
      }

      setLoading(false);
    } catch (error) {
      console.error('Failed to load chart data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="chart-loading">
        <div className="spinner"></div>
        <p>Loading chart data...</p>
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className="chart-empty">
        <p>No data available yet. Start monitoring to see network performance.</p>
      </div>
    );
  }

  return (
    <div className="network-chart">
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
          <XAxis
            dataKey="time"
            stroke="#9ca3af"
            label={{ value: 'Time', position: 'insideBottom', offset: -5, fill: '#9ca3af' }}
          />
          <YAxis
            stroke="#9ca3af"
            label={{ value: 'Speed (MB/s)', angle: -90, position: 'insideLeft', fill: '#9ca3af' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#111827',
              border: '1px solid #1f2937',
              borderRadius: '8px'
            }}
            itemStyle={{ color: '#ffffff' }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="downloadSpeed"
            stroke="#8b5cf6"
            strokeWidth={2}
            name="Download Speed (MB/s)"
            dot={{ fill: '#8b5cf6' }}
          />
          <Line
            type="monotone"
            dataKey="latency"
            stroke="#06b6d4"
            strokeWidth={2}
            name="Latency (ms)"
            dot={{ fill: '#06b6d4' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default NetworkChart;
