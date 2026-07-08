import React from 'react';
import { ArrowRight, X } from 'lucide-react';
import { roles } from '../../data/dashboardData.js';
import './LoginModal.css';

function LoginModal({ onClose, onSelectRole }) {
  return (
    <div className="login-overlay" role="dialog" aria-modal="true" aria-labelledby="login-title">
      <div className="login-modal">
        <button className="login-close" type="button" onClick={onClose} aria-label="Close login">
          <X size={20} />
        </button>

        <div className="login-copy">
          <span>AI4Neuro Access</span>
          <h2 id="login-title">Choose your role to enter dashboard.</h2>
          <p>No public signup is enabled. Access is controlled by hospital/admin credentials.</p>
        </div>

        <div className="role-grid">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <button
                className="role-card"
                type="button"
                key={role.id}
                style={{ '--role-accent': role.accent }}
                onClick={() => onSelectRole(role.id)}
              >
                <span className="role-icon">
                  <Icon size={24} />
                </span>
                <strong>{role.title}</strong>
                <small>{role.description}</small>
                <span className="role-route">
                  {role.route}
                  <ArrowRight size={16} />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default LoginModal;
