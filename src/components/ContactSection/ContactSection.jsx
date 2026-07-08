import React from 'react';
import { Mail, MapPin, MoveUpRight, Phone } from 'lucide-react';
import './ContactSection.css';

function ContactSection() {
  return (
    <section className="contact-section section-shell" id="contact">
      <div className="contact-panel">
        <div>
          <div className="eyebrow">Contact</div>
          <h2>Start a neuro screening conversation.</h2>
          <p>
            Replace these details with your real clinic, lab, or research contact information
            when your content is ready.
          </p>
        </div>

        <div className="contact-cards">
          <article>
            <Mail size={21} />
            <span>info@praxiatech.ai</span>
          </article>
          <article>
            <Phone size={21} />
            <span>+91 94132 59268</span>
          </article>
          <article>
            <MapPin size={21} />
            <span>Indore, Madhya Pradesh</span>
          </article>
        </div>

        <a className="primary-button" href="mailto:info@praxiatech.ai">
          Contact Team
          <span>
            <MoveUpRight size={17} />
          </span>
        </a>
      </div>
    </section>
  );
}

export default ContactSection;
