import React from "react";
import { Activity } from "lucide-react";
import "./Hero.css";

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
          AI4Neuro brings MRI, EEG, and PET intelligence into one calm clinical
          experience for early cognitive risk screening and specialist-ready reports.
        </p>

        <div className="hero-actions">
          <a className="primary-button" href="#services">Explore Services</a>
          <a className="secondary-button" href="#process">View Process</a>
        </div>
      </div>

      <div className="hero-visual">
        <div className="image-card doctor-card">
          <img src="/doctor.png" alt="Doctor" className="hero-image doctor-img" />
        </div>

        <div className="image-card patient-card">
          <img src="/patient.png" alt="Patient consultation" className="hero-image patient-img" />
        </div>

        <div className="helix-wrap" aria-hidden="true">
          <img
            src="/double helix animation GIF by Matthew Butler.gif"
            alt=""
            className="helix-img"
          />
        </div>

        <div className="brain-card">
          {/* <img src="/CrystalBrain.png" alt="Crystal Brain" className="hero-image brain-img" /> */}
          {/* <span className="brain-scan-line" /> */}
        </div>

        <div className="visual-glow glow-one" />
        <div className="visual-glow glow-two" />
      </div>
    </section>
  );
}

export default Hero;
