import React, { useState, useEffect } from 'react';
import axios from "axios";
import Navbar from './Navbar';
import AssetHealthMonitor from './AssetHealthMonitor';
import DamageRisk from './DamageRisk';
import { API_URL, statusBadgeClasses } from '../constants';

const healthBarColor = (score) => {
  if (score >= 70) return 'bg-green-500';
  if (score >= 40) return 'bg-yellow-500';
  return 'bg-red-500';
};

const UserDashboard = () => {
  const [assets, setAssets] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get(`${API_URL}/assets`)
      .then((response) => setAssets(response.data.assets || []))
      .catch(() => setError('Could not load the fleet. Is the prediction backend (python app.py) running?'));
  }, []);

  return (
    <>
      <Navbar />

      <div className="max-w-6xl mx-auto mt-6 px-4">
        <h2 className="text-2xl font-bold text-hpcl-blue-900 mb-1">Fleet Overview</h2>
        <p className="text-sm text-gray-500 mb-4">
          Health score: 70% or more is Healthy, 40&ndash;69% is Watch, below 40% is Critical.
          "Common problem" is general information about that kind of equipment, not detected from sensor readings.
        </p>
        {error && <div className="mb-4 p-3 rounded bg-red-100 border border-red-400 text-red-800 text-sm">{error}</div>}
        {!error && !assets && <p className="text-gray-500">Loading assets…</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {(assets || []).map((asset) => (
            <div key={asset.asset_id} className="bg-white rounded-lg shadow p-4 border-t-4 border-hpcl-orange">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-bold text-lg text-hpcl-blue-900">{asset.asset_id}</div>
                  <div className="text-sm text-gray-500">{asset.asset_type}</div>
                </div>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${statusBadgeClasses(asset.status)}`}>
                  {asset.status}
                </span>
              </div>

              <div className="mt-3">
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Health Score</span>
                  <span>{asset.health_score}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${healthBarColor(asset.health_score)}`}
                    style={{ width: `${asset.health_score}%` }}
                  ></div>
                </div>
              </div>

              <div className="mt-2 text-sm text-gray-600">Days of life left: <span className="font-semibold">{asset.rul} days</span></div>

              {asset.damage_mechanism && (
                <div className="mt-3 pt-2 border-t border-gray-100">
                  <DamageRisk mechanism={asset.damage_mechanism} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <AssetHealthMonitor />
    </>
  );
};

export default UserDashboard;
