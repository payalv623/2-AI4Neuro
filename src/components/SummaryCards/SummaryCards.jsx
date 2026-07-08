import React from 'react';
import './SummaryCards.css';

function SummaryCards({ cards }) {
  return (
    <section className="summary-grid" aria-label="Dashboard summary">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <article className="summary-card" key={card.label} style={{ '--delay': `${index * 45}ms` }}>
            <div className="summary-icon">
              <Icon size={21} />
            </div>
            <small>{card.label}</small>
            <strong>{card.value}</strong>
            <span>{card.trend}</span>
          </article>
        );
      })}
    </section>
  );
}

export default SummaryCards;
