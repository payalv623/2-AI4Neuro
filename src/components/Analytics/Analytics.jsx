import React from 'react';
import './Analytics.css';

function Analytics({ analytics }) {
  const total = analytics.donut.reduce((sum, item) => sum + item.value, 0);
  let progress = 0;
  const gradient = analytics.donut
    .map((item) => {
      const start = progress;
      progress += (item.value / total) * 100;
      return `${item.color} ${start}% ${progress}%`;
    })
    .join(', ');

  return (
    <section className="analytics-grid">
      <article className="chart-card">
        <div className="chart-heading">
          <h3>{analytics.title}</h3>
          <span>Weekly scan activity</span>
        </div>
        <div className="bar-chart">
          {analytics.bars.map((item) => (
            <div className="bar-group" key={item.label}>
              <div className="bars">
                <span className="bar mri" style={{ height: `${item.mri}%` }} />
                <span className="bar eeg" style={{ height: `${item.eeg}%` }} />
                <span className="bar pet" style={{ height: `${item.pet}%` }} />
              </div>
              <small>{item.label}</small>
            </div>
          ))}
        </div>
      </article>

      <article className="chart-card donut-card">
        <div className="chart-heading">
          <h3>Diagnosis Distribution</h3>
          <span>CN / MCI / AD</span>
        </div>
        <div className="donut-wrap">
          <div className="donut" style={{ background: `conic-gradient(${gradient})` }}>
            <span>AI</span>
          </div>
          <div className="donut-legend">
            {analytics.donut.map((item) => (
              <div key={item.label}>
                <i style={{ background: item.color }} />
                <span>{item.label}</span>
                <strong>{item.value}%</strong>
              </div>
            ))}
          </div>
        </div>
      </article>
    </section>
  );
}

export default Analytics;
