import React from 'react';
import { AlertTriangle, Lock, Loader2 } from 'lucide-react';
import { emptyStates } from '../../data/dashboardData.js';
import './AlertsPanel.css';

const iconMap = {
  critical: AlertTriangle,
  locked: Lock,
  pending: Loader2,
  info: AlertTriangle,
};

function AlertsPanel({ alerts, actions, subscription, role, onAction }) {
  return (
    <aside className="alerts-panel">
      <article className="actions-card">
        <h3>Quick Actions</h3>
        <div>
          {actions.map((action) => (
            <button type="button" key={action} onClick={() => onAction?.(action)}>
              {action}
            </button>
          ))}
        </div>
      </article>

      {subscription && (
        <article className="subscription-card">
          <h3>Subscription</h3>
          <strong>{subscription.plan}</strong>
          <span>{subscription.scans}</span>
          <span>{subscription.storage}</span>
          <small>Renewal: {subscription.renewal}</small>
        </article>
      )}

      <article className="actions-card">
        <h3>Alerts & States</h3>
        <div className="alert-list">
          {alerts.map((alert) => {
            const Icon = iconMap[alert.tone] || AlertTriangle;
            return (
              <div className={`alert-item ${alert.tone}`} key={alert.title}>
                <Icon size={18} />
                <div>
                  <strong>{alert.title}</strong>
                  <span>{alert.text}</span>
                </div>
              </div>
            );
          })}
        </div>
      </article>

      {role !== 'patient' && (
        <article className="state-card">
          <h3>UI States Included</h3>
          {emptyStates.map((state) => (
            <div key={state.title}>
              <strong>{state.title}</strong>
              <span>{state.description}</span>
            </div>
          ))}
        </article>
      )}
    </aside>
  );
}

export default AlertsPanel;
