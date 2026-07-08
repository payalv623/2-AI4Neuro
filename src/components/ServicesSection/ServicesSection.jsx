import React from 'react';
import { Brain, MoveUpRight, RadioTower, ScanSearch } from 'lucide-react';
import RotatingText from '../RotatingText/RotatingText.jsx';
import './ServicesSection.css';

const services = [
  {
    icon: <ScanSearch size={24} />,
    title: 'MRI Analysis',
    text: 'Structural brain scan review for volume, region change, and Alzheimer-linked imaging markers.',
    visual: 'mri',
    image: '/services/mripatient.png',
  },
  {
    icon: <RadioTower size={24} />,
    title: 'EEG Intelligence',
    text: 'Signal pattern analysis for rhythm, slowing, connectivity, and cognitive decline indicators.',
    visual: 'eeg',
    image: '/services/eegpatient.png',
  },
  {
    icon: <Brain size={24} />,
    title: 'PET Biomarkers',
    text: 'Metabolic and amyloid-sensitive PET support for earlier specialist-led interpretation.',
    visual: 'pet',
    image: '/services/petpatient.png',
  },
];

function ServicesSection() {
  return (
    <section className="services-section section-shell" id="services">
      <div className="section-heading">
        <div className="eyebrow">Neuro Imaging Services</div>
        <h2>
          AI-powered diagnostics for{' '}
          <RotatingText
            texts={['EEG', 'MRI', 'PET']}
            mainClassName="services-rotating-text"
            splitLevelClassName="services-rotating-word"
            elementLevelClassName="services-rotating-letter"
            staggerFrom="last"
            staggerDuration={0.035}
            rotationInterval={1800}
            splitBy="characters"
            auto
            loop
          />
        </h2>
      </div>

      <div className="service-grid">
        {services.map((service) => (
          <article className="service-card" key={service.title}>
            <div className={`service-visual service-visual-${service.visual}`}>
              <img className="service-image" src={service.image} alt={`${service.title} patient`} />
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
