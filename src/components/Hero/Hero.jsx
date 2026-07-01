import React, { useRef } from "react";
import { Activity } from "lucide-react";
import VariableProximity from "../VariableProximity/VariableProximity.jsx";
import "./Hero.css";

function Hero() {
  const headingRef = useRef(null);

  return (
    <section className="hero section-shell" id="home">
      <div className="hero-copy">
        <div className="eyebrow">
          <Activity size={16} />
          Early Alzheimer's Detection
        </div>

        <h1 ref={headingRef}>
          <VariableProximity
            label="AI-powered neuro diagnostics for earlier, clearer decisions."
            className="hero-variable-title"
            fromFontVariationSettings="'wght' 520, 'opsz' 12"
            toFontVariationSettings="'wght' 1000, 'opsz' 64"
            containerRef={headingRef}
            radius={145}
            falloff="gaussian"
          />
        </h1>

        <p>
        AI4Neuro unifies EEG, MRI, and PET intelligence into a seamless clinical experience, enabling early cognitive risk screening and generating specialist-ready reports.
        </p>

        <div className="hero-actions">
          <a className="primary-button" href="#services">Explore Services</a>
          <a className="secondary-button" href="#process">View Process</a>
        </div>
      </div>

      <div className="hero-visual">
        {/* <div className="image-card doctor-card"> */}
          {/* <img src="/stethescope2.png" alt="Doctor" className="hero-image doctor-img" /> */}
        {/* </div> */}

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

      

        {/* <div className="visual-glow glow-one" />
        <div className="visual-glow glow-two" /> */}
      </div>
    </section>
  );
}

export default Hero;
