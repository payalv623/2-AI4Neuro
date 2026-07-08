import React from 'react';
import './ReportsTable.css';

function ReportsTable({ title, columns, rows, onViewAll, onRowSelect }) {
  return (
    <article className="reports-table-card">
      <div className="table-heading">
        <h3>{title}</h3>
        <button type="button" onClick={onViewAll}>
          View All
        </button>
      </div>

      <div className="reports-table-wrap">
        <table className="reports-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.user}-${row.action}`} onClick={() => onRowSelect?.(row)}>
                <td>{row.user}</td>
                <td>{row.action}</td>
                <td>{row.module}</td>
                <td>{row.time}</td>
                <td>
                  <span className={`status-chip ${row.status.toLowerCase().replaceAll(' ', '-')}`}>
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}

export default ReportsTable;
