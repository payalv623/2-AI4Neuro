import React from 'react';
import { FileSearch, MessageSquareText, ScanHeart, Sparkles } from 'lucide-react';
import './ProcessSection.css';

const steps = [
  { icon: <ScanHeart size={23} />, title: 'Scan Intake', text: 'MRI, EEG, and PET records are organized into a single patient view.' },
  { icon: <Sparkles size={23} />, title: 'AI Analysis', text: 'Models highlight regions, rhythm shifts, and biomarker patterns linked to decline.' },
  { icon: <FileSearch size={23} />, title: 'Clinical Review', text: 'Findings are shaped into a concise report for specialist interpretation.' },
  { icon: <MessageSquareText size={23} />, title: 'Care Discussion', text: 'Patients and care teams receive next-step guidance with clearer context.' },
];

function ProcessSection() {
  return (
    <section className="process-section section-shell" id="process">
      <div className="process-heading">
        <div className="eyebrow">Workflow</div>
        <h2>From scan to early insight.</h2>
      </div>
      <div className="process-grid">
        {steps.map((step, index) => (
          <article className="process-card" key={step.title}>
            <small>{String(index + 1).padStart(2, '0')}</small>
            <span>{step.icon}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default ProcessSection;
