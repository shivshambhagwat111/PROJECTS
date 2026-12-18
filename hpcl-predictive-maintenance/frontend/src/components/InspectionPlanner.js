import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from './Navbar';
import { API_URL, statusBadgeClasses } from '../constants';
import { problemName } from './DamageRisk';

const COLUMNS = [
  'Asset', 'Type', 'Status', 'Health score', 'Days of life left',
  'How often to inspect', 'Next inspection due', 'Common problem',
];

const whole = (value) => Math.round(value).toLocaleString();

// "2026-12-21" -> "21 Dec 2026"
const readableDate = (isoDate) => new Date(`${isoDate}T00:00:00`)
  .toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

const InspectionPlanner = () => {
  const [plan, setPlan] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get(`${API_URL}/inspection-plan`)
      .then((response) => {
        setPlan(response.data.plan || []);
        setSummary(response.data.summary || null);
      })
      .catch(() => setError('Could not load the inspection plan. Is the prediction backend (python app.py) running?'));
  }, []);

  const extra = summary
    ? summary.optimized_inspections_per_year - summary.baseline_inspections_per_year
    : 0;

  return (
    <>
      <Navbar />

      <div className="max-w-6xl mx-auto mt-6 mb-10 px-4">
        <h2 className="text-2xl font-bold text-hpcl-blue-900 mb-1">Inspection Planner</h2>
        <p className="text-sm text-gray-500 mb-4">
          Inspection intervals below are derived from each asset's predicted days of life left and health status,
          rather than walking the whole fleet on one fixed calendar.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded bg-red-100 border border-red-400 text-red-800 text-sm">{error}</div>
        )}

        {summary && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow p-4 border-t-4 border-gray-400">
              <div className="text-sm text-gray-500">Fixed schedule</div>
              <div className="text-2xl font-bold text-hpcl-blue-900">{whole(summary.baseline_inspections_per_year)}</div>
              <div className="text-sm font-medium text-hpcl-blue-900">inspections per year</div>
              <div className="text-xs text-gray-500 mt-1">
                All {plan.length} machines, once every {summary.baseline_interval_days} days
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-4 border-t-4 border-hpcl-orange">
              <div className="text-sm text-gray-500">Schedule based on machine condition</div>
              <div className="text-2xl font-bold text-hpcl-blue-900">{whole(summary.optimized_inspections_per_year)}</div>
              <div className="text-sm font-medium text-hpcl-blue-900">inspections per year</div>
              <div className="text-xs text-gray-500 mt-1">Healthy machines less often, weak ones more often</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4 border-t-4 border-hpcl-blue-700">
              <div className="text-sm text-gray-500">Difference</div>
              <div className="text-2xl font-bold text-hpcl-blue-900">{whole(Math.abs(extra))}</div>
              <div className="text-sm font-medium text-hpcl-blue-900">
                {extra >= 0 ? 'more' : 'fewer'} inspections per year
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {Math.round(Math.abs(summary.pct_change))}% {extra >= 0 ? 'more' : 'fewer'} than the fixed schedule.
                Critical machines are checked every 3 days.
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-hpcl-blue-700 text-white">
              <tr>
                {COLUMNS.map((column) => <th key={column} className="text-left px-4 py-2">{column}</th>)}
              </tr>
            </thead>
            <tbody>
              {plan.map((a) => (
                <tr key={a.asset_id} className="border-t border-gray-100">
                  <td className="px-4 py-2 font-semibold text-hpcl-blue-900 whitespace-nowrap">{a.asset_id}</td>
                  <td className="px-4 py-2 text-gray-600">{a.asset_type}</td>
                  <td className="px-4 py-2">
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${statusBadgeClasses(a.status)}`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="px-4 py-2">{a.health_score}%</td>
                  <td className="px-4 py-2">{a.rul} days</td>
                  <td className="px-4 py-2">every {a.recommended_interval_days} days</td>
                  <td className="px-4 py-2 whitespace-nowrap">{readableDate(a.next_inspection_date)}</td>
                  <td className="px-4 py-2 text-gray-500">{problemName(a.damage_mechanism)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default InspectionPlanner;
