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
            <span>hello@ai4neuro.com</span>
          </article>
          <article>
            <Phone size={21} />
            <span>+91 00000 00000</span>
          </article>
          <article>
            <MapPin size={21} />
            <span>IIT Indore, India</span>
          </article>
        </div>

        <a className="primary-button" href="mailto:hello@ai4neuro.com">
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
