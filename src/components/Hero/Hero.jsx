import React from 'react';
import { Activity, Brain, MoveUpRight, ScanLine, ShieldCheck, Waves } from 'lucide-react';
import './Hero.css';

const chips = [
  { icon: <Brain size={20} />, label: 'Brain Health', value: 'MRI scan check', visual: 'brain' },
  { icon: <Waves size={20} />, label: 'Signal Mapping', value: 'EEG rhythm view', visual: 'wave' },
  { icon: <ScanLine size={20} />, label: 'PET Biomarkers', value: 'Metabolic scan', visual: 'scan' },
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
          AI4Neuro brings MRI, EEG, and PET intelligence into one calm clinical experience
          for early cognitive risk screening and specialist-ready reports.
        </p>
        <div className="hero-actions">
          <a className="primary-button" href="#services">
            Explore Services
            <span>
              {/* <MoveUpRight size={17} /> */}
            </span>
          </a>
          <a className="secondary-button" href="#process">
            View Process
            <span>
              {/* <MoveUpRight size={17} /> */}
            </span>
          </a>
        </div>
      </div>

      <img src="/CrystalBrain.png" alt="Brain" className="crystalbrain" />


      {/* <div className="hero-board" aria-label="Ai4Neuro diagnostic preview">
        <div className="hero-scan-notes" aria-hidden="true">
          <span>Fast scan review</span>
          <strong>3-in-1</strong>
          <small>MRI EEG PET</small>
        </div>
        <div className="hero-patient-card">
          <div className="doctor-portrait" aria-label="Doctor diagnostic preview">
            <span className="doctor-halo" />
            <span className="doctor-hair" />
            <span className="doctor-face" />
            <span className="doctor-neck" />
            <span className="doctor-coat" />
            <span className="doctor-lapel left" />
            <span className="doctor-lapel right" />
            <span className="stethoscope line" />
            <span className="stethoscope chest" />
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
          <div className="lung-panel" aria-label="Lung scan preview">
            <span className="lung-shape left" />
            <span className="lung-shape right" />
            <span className="lung-branch left" />
            <span className="lung-branch right" />
            <span className="scan-spine" />
            <span className="scan-pulse one" />
            <span className="scan-pulse two" />
          </div>
          <span className="orbit-dot dot-one" />
          <span className="orbit-dot dot-two" />
          <span className="orbit-dot dot-three" />
        </div>

        <div className="hero-chip-list">
          {chips.map((chip) => (
            <article className="hero-chip" key={chip.label}>
              <div className={`chip-visual ${chip.visual}`}>
                <span>{chip.icon}</span>
              </div>
              <div>
                <strong>{chip.label}</strong>
                <small>{chip.value}</small>
              </div>
            </article>
          ))}
        </div>
      </div> */}
    </section>
  );
}

export default Hero;
