import React from 'react';

export default function SummaryCard({ title, value, unit, icon }) {
  return (
    <div className="summary-card">
      <div className="card-icon">{icon}</div>
      <div className="card-content">
        <h3 className="card-title">{title}</h3>
        <div className="card-value">
          <span className="value-number">{value ?? '—'}</span>
          {unit && <span className="card-unit"> {unit}</span>}
        </div>
      </div>
    </div>
  );
}
