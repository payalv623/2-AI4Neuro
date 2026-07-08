import React from 'react';
import { ArrowLeft, ArrowRight, BrainCircuit } from 'lucide-react';
import { roles } from '../../data/dashboardData.js';
import './RoleSelectionPage.css';

function RoleSelectionPage({ onBack, onSelectRole }) {
  return (
    <main className="role-selection-page">
      <div className="role-selection-shell">
        <button className="role-back" type="button" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to website
        </button>

        <section className="role-selection-hero">
          <div className="role-brand">
            <span>
              <BrainCircuit size={24} />
            </span>
            Ai4Neuro
          </div>
          <p>Hospital-controlled access</p>
          <h1>Select your role to enter the dashboard.</h1>
          <small>No public signup is enabled. Hospital/admin controls all user access.</small>
        </section>

        <section className="role-selection-grid" aria-label="Select dashboard role">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <button
                className="selection-role-card"
                type="button"
                key={role.id}
                style={{
                  '--role-accent': role.theme?.accent || role.accent,
                  '--role-accent-two': role.theme?.accentTwo || role.accent,
                  '--role-deep': role.theme?.deep || role.accent,
                  '--role-soft': role.theme?.soft || '#ffffff',
                  '--role-glow': role.theme?.glow || 'rgba(22, 82, 118, 0.12)',
                  '--role-card-glow': role.theme?.cardGlow || 'rgba(22, 82, 118, 0.1)',
                }}
                onClick={() => onSelectRole(role.id)}
              >
                <span className="selection-role-icon">
                  <Icon size={27} />
                </span>
                <strong>{role.title}</strong>
                <small>{role.description}</small>
                <span className="selection-role-route">
                  Open {role.route}
                  <ArrowRight size={16} />
                </span>
              </button>
            );
          })}
        </section>
      </div>
    </main>
  );
}

export default RoleSelectionPage;
