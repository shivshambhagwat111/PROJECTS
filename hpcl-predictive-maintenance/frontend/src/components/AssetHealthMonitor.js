import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import 'chart.js/auto';
import axios from 'axios';
import { API_URL } from '../constants';
import DamageRisk from './DamageRisk';

// Health score below this threshold is considered dangerous
const THRESHOLD = 40;

const SENSOR_LABELS = {
  vibration_mm_s: ['Vibration', 'mm per second'],
  bearing_temp_c: ['Bearing temp', '°C'],
  motor_temp_c: ['Motor temp', '°C'],
  discharge_pressure_bar: ['Discharge pressure', 'bar'],
  suction_pressure_bar: ['Suction pressure', 'bar'],
  flow_rate_m3h: ['Flow rate', 'cubic metres per hour'],
  rpm: ['Speed', 'turns per minute'],
  lubricant_quality_idx: ['Lubricant quality', '(0 to 1, higher is better)'],
  power_draw_kw: ['Power draw', 'kilowatts'],
  noise_db: ['Noise', 'decibels'],
  corrosion_index: ['Corrosion', '(0 to 1, lower is better)'],
  ambient_temp_c: ['Ambient temp', '°C'],
  humidity_pct: ['Humidity', '%'],
};

const chartOptions = {
  maintainAspectRatio: false,
  animation: false,
  scales: {
    x: { title: { display: true, text: 'Reading number (a new one every second)' } },
    y: { min: 0, max: 100, title: { display: true, text: 'Health score (%)' } },
  },
};

const AssetHealthMonitor = () => {
  const [reading, setReading] = useState(null);
  // Trend points for the current asset only. The /predict feed walks one
  // shared pointer across the whole fleet, so the history is reset whenever
  // the asset changes instead of splicing two assets into one line.
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/predict`);
        setReading(data);
        setError('');
        setHistory((previous) => {
          const sameAsset = previous.length > 0 && previous[0].assetId === data.asset_id;
          const point = { assetId: data.asset_id, time: data.time, score: data.health_score };
          return sameAsset ? [...previous, point] : [point];
        });
      } catch {
        setError('Live feed unavailable. Is the prediction backend (python app.py) running?');
      }
    };

    fetchData();
    const intervalId = setInterval(fetchData, 1000);
    return () => clearInterval(intervalId);
  }, []);

  if (!reading) {
    return <div className="text-center mt-6 mb-10 text-gray-500">{error || 'Loading live feed…'}</div>;
  }

  const low = reading.health_score < THRESHOLD;
  const trend = {
    labels: history.map((point) => point.time),
    datasets: [
      {
        label: 'Health score',
        data: history.map((point) => point.score),
        borderColor: low ? '#dc2626' : '#16a34a',
        borderWidth: 3,
        tension: 0.3,
      },
      {
        label: `Critical threshold (${THRESHOLD}%)`,
        data: history.map(() => THRESHOLD),
        borderColor: '#dc2626',
        borderDash: [6, 6],
        borderWidth: 1,
        pointRadius: 0,
      },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto mt-10 mb-10 px-4">
      <h2 className="text-2xl font-bold text-hpcl-blue-900 text-center">
        Live Feed &mdash; {reading.asset_id} ({reading.asset_type})
      </h2>

      {error && <div className="mt-4 p-3 rounded bg-red-100 border border-red-400 text-red-800 text-sm text-center">{error}</div>}

      {reading.alert && (
        <div role="alert" className="mt-4 p-4 rounded-lg bg-red-100 border-2 border-hpcl-orange text-red-800 font-semibold text-center">
          {reading.message}
        </div>
      )}

      <div className="flex justify-center flex-wrap gap-4 mt-4">
        <div className="flex flex-col items-center bg-white rounded shadow px-6 py-3">
          <span className="text-sm text-gray-500">Health Score</span>
          <span className={`text-3xl font-bold ${low ? 'text-red-600' : 'text-green-600'}`}>{reading.health_score}%</span>
        </div>
        <div className="flex flex-col items-center bg-white rounded shadow px-6 py-3">
          <span className="text-sm text-gray-500">Days of life left</span>
          <span className="text-3xl font-bold text-hpcl-blue-900">{reading.rul} days</span>
        </div>
      </div>

      {reading.damage_mechanism && (
        <div className="max-w-2xl mx-auto mt-4 p-4 rounded-lg bg-white shadow border-l-4 border-hpcl-blue-700">
          <DamageRisk mechanism={reading.damage_mechanism} description={reading.mechanism_description} />
          <p className="text-xs text-gray-400 mt-2">General information, not detected from sensor readings.</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div>
          <h3 className="font-bold text-xl text-center mb-2">Live sensor data</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Object.entries(reading.s_data).map(([key, value]) => {
              const [label, unit] = SENSOR_LABELS[key] || [key, ''];
              return (
                <div key={key} className="bg-white rounded shadow p-3">
                  <div className="text-xs text-gray-500">{label}</div>
                  <div className="text-lg font-bold text-hpcl-blue-900">
                    {Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 })}{' '}
                    <span className="text-xs font-normal text-gray-500">{unit}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="min-w-0">
          <h3 className="font-bold text-xl text-center mb-2">Health Score Trend</h3>
          <div className="p-2 bg-white rounded shadow h-96">
            <Line data={trend} options={chartOptions} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssetHealthMonitor;
