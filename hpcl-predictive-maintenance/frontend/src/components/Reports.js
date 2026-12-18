import React from 'react';
import Navbar from './Navbar';
import heatmap from '../images/correlation_heatmap.png';
import actualVsPredicted from '../images/actual_vs_predicted.png';
import boxPlot from '../images/box_plot.png';
import gainPlot from '../images/feature_weights_plot.png';
import splitPlot from '../images/xgb_importance_plot.png';

const REPORTS = [
  { title: 'Which sensors matter most', note: 'Each bar is the sensor\'s share, in %, of the influence on predicted days of life left.', src: gainPlot },
  { title: 'How often each sensor is checked', note: 'How many times the prediction model looks at each one. Checked often does not mean most important.', src: splitPlot },
  { title: 'Which readings move together', note: 'Scale from -1 to 1. Red: both rise together. Blue: one rises while the other falls. 0: no clear link.', src: heatmap },
  { title: 'How much the readings vary', note: 'Sensors use different units, so all are put on one scale where 0 is the average. Dots are unusual values.', src: boxPlot },
  { title: 'How accurate the predictions are', note: 'Tested on equipment the model had not seen. Dots closer to the dashed line are better.', src: actualVsPredicted },
];

const Reports = () => (
  <>
    <Navbar />
    <div className="max-w-6xl mx-auto mt-6 mb-10 px-4 grid grid-cols-1 lg:grid-cols-2 gap-8">
      {REPORTS.map((report) => (
        <figure key={report.title}>
          <figcaption className="text-center mb-2">
            <div className="text-xl font-bold">{report.title}</div>
            <div className="text-sm text-gray-500">{report.note}</div>
          </figcaption>
          <img src={report.src} alt={report.title} className="w-full h-auto" />
        </figure>
      ))}
    </div>
  </>
);

export default Reports;
