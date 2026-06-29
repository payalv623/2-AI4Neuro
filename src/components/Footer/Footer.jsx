import React from 'react';
import { BrainCircuit } from 'lucide-react';
import './Footer.css';

function Footer() {
  return (
    <footer className="footer section-shell">
      <a className="footer-brand" href="#home">
        <span>
          <BrainCircuit size={18} />
        </span>
        Ai4Neuro
      </a>
      <p>Early Alzheimer detection through MRI, EEG, and PET intelligence.</p>
    </footer>
  );
}

export default Footer;
