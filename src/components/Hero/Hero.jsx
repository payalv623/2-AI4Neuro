import React from 'react';
import { Activity, Brain, MoveUpRight, ScanLine, ShieldCheck, Waves } from 'lucide-react';
import './Hero.css';

const chips = [
  { icon: <Brain size={20} />, label: 'MRI Brain Scan', value: 'Imaging AI' },
  { icon: <Waves size={20} />, label: 'EEG Signals', value: 'Pattern Mapping' },
  { icon: <ScanLine size={20} />, label: 'PET Biomarkers', value: 'Metabolic View' },
];

function Hero() {
  return (
    <section className="hero section-shell" id="home">
      <div className="hero-copy">
        <div className="eyebrow">
          <Activity size={16} />
          Early Alzheimer Detection
        </div>
        <h1>AI-powered neuro diagnostics for earlier, clearer decisions.</h1>
        <p>
          Ai4Neuro brings MRI, EEG, and PET intelligence into one calm clinical experience
          for early cognitive risk screening and specialist-ready reports.
        </p>
        <div className="hero-actions">
          <a className="primary-button" href="#services">
            Explore Services
            <span>
              <MoveUpRight size={17} />
            </span>
          </a>
          <a className="secondary-button" href="#process">
            View Process
            <span>
              <MoveUpRight size={17} />
            </span>
          </a>
        </div>
      </div>

      <div className="hero-board" aria-label="Ai4Neuro diagnostic preview">
        <div className="hero-patient-card">
          <div className="placeholder-image hero-person">
            <span>Doctor / patient image placeholder</span>
          </div>
          <div className="hero-badge top">
            <ShieldCheck size={20} />
            <strong>Secure</strong>
            <small>Clinical workflow</small>
          </div>
          <div className="hero-badge bottom">
            <strong>24hr</strong>
            <small>Report support</small>
          </div>
        </div>

        <div className="neuro-orbit">
          <div className="brain-core">
            <Brain size={74} strokeWidth={1.4} />
          </div>
          <span className="orbit-dot dot-one" />
          <span className="orbit-dot dot-two" />
          <span className="orbit-dot dot-three" />
        </div>

        <div className="hero-chip-list">
          {chips.map((chip) => (
            <article className="hero-chip" key={chip.label}>
              <span>{chip.icon}</span>
              <div>
                <strong>{chip.label}</strong>
                <small>{chip.value}</small>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Hero;
