import React from 'react';
import { ClipboardCheck, Clock3, DatabaseZap, ShieldCheck } from 'lucide-react';
import './StatsStrip.css';

const stats = [
  { icon: <DatabaseZap size={22} />, value: '3', label: 'Modalities unified' },
  { icon: <ClipboardCheck size={22} />, value: 'AI', label: 'Decision support' },
  { icon: <Clock3 size={22} />, value: 'Early', label: 'Risk indicators' },
  { icon: <ShieldCheck size={22} />, value: 'Secure', label: 'Data-first workflow' },
];

function StatsStrip() {
  return (
    <section className="stats-strip section-shell" aria-label="Ai4Neuro highlights">
      {stats.map((stat) => (
        <article className="stat-card" key={stat.label}>
          <span>{stat.icon}</span>
          <strong>{stat.value}</strong>
          <small>{stat.label}</small>
        </article>
      ))}
    </section>
  );
}

export default StatsStrip;
