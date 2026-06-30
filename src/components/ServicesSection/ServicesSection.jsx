import React from 'react';
import { Brain, MoveUpRight, RadioTower, ScanSearch } from 'lucide-react';
import './ServicesSection.css';

const services = [
  {
    icon: <ScanSearch size={24} />,
    title: 'MRI Analysis',
    text: 'Structural brain scan review for volume, region change, and Alzheimer-linked imaging markers.',
    visual: 'mri',
  },
  {
    icon: <RadioTower size={24} />,
    title: 'EEG Intelligence',
    text: 'Signal pattern analysis for rhythm, slowing, connectivity, and cognitive decline indicators.',
    visual: 'eeg',
  },
  {
    icon: <Brain size={24} />,
    title: 'PET Biomarkers',
    text: 'Metabolic and amyloid-sensitive PET support for earlier specialist-led interpretation.',
    visual: 'pet',
  },
];

function ServicesSection() {
  return (
    <section className="services-section section-shell" id="services">
      <div className="section-heading">
        <div className="eyebrow">Neuro Imaging Services</div>
        <h2>Specialized scans, designed as one intelligent workflow.</h2>
      </div>

      <div className="service-grid">
        {services.map((service) => (
          <article className="service-card" key={service.title}>
            <div className={`service-visual service-visual-${service.visual}`} aria-hidden="true">
              <span className="visual-core" />
              <span className="visual-line line-one" />
              <span className="visual-line line-two" />
              <span className="visual-line line-three" />
            </div>
            <button className="icon-button service-arrow" aria-label={`Open ${service.title}`}>
              <MoveUpRight size={19} />
            </button>
            <div className="service-icon">{service.icon}</div>
            <h3>{service.title}</h3>
            <p>{service.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default ServicesSection;
