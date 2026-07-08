import React from 'react';
import { BrainCircuit, MoveUpRight, ShieldPlus } from 'lucide-react';
import GradientText from '../GradientText/GradientText.jsx';
import './AboutSection.css';

function AboutSection() {
  return (
    <section className="about-section section-shell" id="about">
      <div className="about-visual">
        <div className="about-image">
          <img src="/about/DoctorsGroup.png" alt="Doctors group" className="about-doctors-image" />
        </div>
        <div className="about-floating-card">
          <BrainCircuit size={28} />
          <strong>Multimodal AI</strong>
          <small>MRI + EEG + PET interpretation support</small>
        </div>
      </div>

      <div className="about-copy">
        <div className="eyebrow">About Ai4Neuro</div>
        <h2>
          <GradientText
            colors={['#021f3d', '#064f8f', '#0b6fb3']}
            animationSpeed={8}
            showBorder={false}
            className="about-gradient-heading"
          >
            Built for clinicians working against the clock.
          </GradientText>
        </h2>
        <p>
          Ai4Neuro supports early Alzheimer detection by combining scan findings, signal
          behavior, and biomarker views into a clean diagnostic dashboard. The experience is
          designed for clarity, not clutter.
        </p>
        <div className="about-list">
          <span>
            <ShieldPlus size={20} />
            Privacy-aware patient handling
          </span>
          <span>
            <ShieldPlus size={20} />
            Specialist-ready visual summaries
          </span>
        </div>
        <a className="primary-button" href="#contact">
          Book Screening
          <span>
            <MoveUpRight size={17} />
          </span>
        </a>
      </div>
    </section>
  );
}

export default AboutSection;
