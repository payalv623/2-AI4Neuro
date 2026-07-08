import React, { useMemo, useState } from 'react';
import {
  Activity,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  CloudUpload,
  FileText,
  Loader2,
  ScanLine,
  Waves,
} from 'lucide-react';
import './RadiologistWorkflow.css';

const scanOptions = [
  {
    id: 'mri',
    label: 'MRI Scan',
    title: 'Upload MRI Scan',
    subtitle: 'Upload structural brain scans for AI-assisted Alzheimer analysis.',
    formats: '.nii, .nii.gz, DICOM',
    icon: BrainCircuit,
    confidence: '96%',
    className: 'AD',
    risk: 'High',
    steps: ['Upload complete', 'Preprocessing complete', 'Model inference', 'Report generation'],
    biomarkers: ['Hippocampus volume', 'Cortical thickness', 'Ventricle ratio'],
  },
  {
    id: 'eeg',
    label: 'EEG Scan',
    title: 'Upload EEG Scan',
    subtitle: 'Upload EEG recordings for rhythm, slowing, and connectivity review.',
    formats: '.edf, .bdf, .csv',
    icon: Waves,
    confidence: '89%',
    className: 'MCI',
    risk: 'Moderate',
    steps: ['Upload complete', 'Signal cleaning complete', 'Feature extraction', 'Report generation'],
    biomarkers: ['Theta/beta ratio', 'Connectivity shift', 'Rhythm slowing'],
  },
  {
    id: 'pet',
    label: 'PET Scan',
    title: 'Upload PET Scan',
    subtitle: 'Upload PET scans for metabolic and amyloid-sensitive review.',
    formats: 'DICOM, .nii, .nii.gz',
    icon: Activity,
    confidence: '92%',
    className: 'AD Pattern',
    risk: 'Elevated',
    steps: ['Upload complete', 'Tracer alignment complete', 'Model inference', 'Report generation'],
    biomarkers: ['Amyloid uptake', 'Metabolic asymmetry', 'Temporal signal'],
  },
];

const processedCases = [
  { patient: 'Rahul Sharma', scan: 'MRI', date: '24 Jun 2026', prediction: 'AD', status: 'Complete' },
  { patient: 'Anita Jain', scan: 'EEG', date: '23 Jun 2026', prediction: 'Normal', status: 'Complete' },
  { patient: 'Mohan Patel', scan: 'PET', date: '22 Jun 2026', prediction: 'Processing', status: 'Processing' },
];

function RadiologistWorkflow({ onAction }) {
  const [selectedScan, setSelectedScan] = useState(scanOptions[0]);
  const [menuOpen, setMenuOpen] = useState(false);

  const probabilityBars = useMemo(
    () =>
      selectedScan.id === 'eeg'
        ? [
            { label: 'Normal', value: 48 },
            { label: 'MCI', value: 39 },
            { label: 'AD', value: 13 },
          ]
        : [
            { label: 'CN', value: 5 },
            { label: 'MCI', value: selectedScan.id === 'pet' ? 22 : 18 },
            { label: 'AD', value: selectedScan.id === 'pet' ? 73 : 77 },
          ],
    [selectedScan],
  );

  const ScanIcon = selectedScan.icon;

  return (
    <section className="radiologist-workflow">
      <div className="radiologist-workflow-header">
        <div>
          <span>Quick Actions</span>
          <h2>Upload scans and review AI results</h2>
        </div>

        <div className="upload-menu">
          <button
            className="upload-menu-button"
            type="button"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <CloudUpload size={18} />
            Upload Scans
            <ChevronDown size={18} />
          </button>

          {menuOpen && (
            <div className="upload-dropdown">
              {scanOptions.map((option) => {
                const OptionIcon = option.icon;
                return (
                  <button
                    type="button"
                    key={option.id}
                    onClick={() => {
                      setSelectedScan(option);
                      setMenuOpen(false);
                    }}
                  >
                    <OptionIcon size={17} />
                    {option.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="scan-upload-page">
        <div className="scan-page-title">
          <span>
            <ScanIcon size={18} />
            {selectedScan.label}
          </span>
          <h3>{selectedScan.title}</h3>
          <p>{selectedScan.subtitle}</p>
        </div>

        <div className="scan-page-grid">
          <article className="upload-drop-card">
            <div className="upload-cloud">
              <CloudUpload size={34} />
            </div>
            <strong>Drag & drop {selectedScan.label}</strong>
            <span>or browse files</span>
            <small>{selectedScan.formats}</small>
            <button type="button" onClick={() => onAction?.(`Start ${selectedScan.label} Analysis`)}>
              Start Analysis
            </button>
          </article>

          <article className="patient-form-card">
            <h4>Patient Info</h4>
            <div className="patient-form-grid">
              <label>
                Patient ID
                <input value="PT-102" readOnly />
              </label>
              <label>
                Name
                <input value="Rahul Sharma" readOnly />
              </label>
              <label>
                Age
                <input value="68" readOnly />
              </label>
              <label>
                Gender
                <input value="Male" readOnly />
              </label>
            </div>
            <label className="notes-field">
              Notes
              <textarea defaultValue="Memory decline screening with follow-up technical observations." />
            </label>
          </article>
        </div>

        <article className="processing-card">
          <div>
            <Loader2 size={20} />
            <strong>Processing {selectedScan.label}...</strong>
            <span>Preprocessing and model inference in progress</span>
          </div>
          <div className="progress-track">
            <span style={{ width: selectedScan.id === 'eeg' ? '58%' : '65%' }} />
          </div>
          <div className="processing-steps">
            {selectedScan.steps.map((step, index) => (
              <span className={index < 2 ? 'done' : index === 2 ? 'active' : ''} key={step}>
                {index < 2 ? <CheckCircle2 size={15} /> : <Loader2 size={15} />}
                {step}
              </span>
            ))}
          </div>
        </article>

        <div className="result-grid">
          <article className="analysis-result-card">
            <span>AI Analysis Result</span>
            <h4>Prediction: {selectedScan.className}</h4>
            <div className="result-metrics">
              <div>
                <strong>{selectedScan.confidence}</strong>
                <small>Confidence</small>
              </div>
              <div>
                <strong>{selectedScan.risk}</strong>
                <small>Risk Level</small>
              </div>
            </div>
            <div className="probability-bars">
              {probabilityBars.map((item) => (
                <div key={item.label}>
                  <span>{item.label}</span>
                  <div>
                    <i style={{ width: `${item.value}%` }} />
                  </div>
                  <strong>{item.value}%</strong>
                </div>
              ))}
            </div>
          </article>

          <article className="visual-result-card">
            <span>MRI Preview</span>
            <div className="scan-preview-visual">
              <ScanLine size={48} />
            </div>
          </article>

          <article className="visual-result-card">
            <span>Heatmap</span>
            <div className="heatmap-visual">
              <BrainCircuit size={54} />
            </div>
          </article>

          <article className="visual-result-card biomarkers-card">
            <span>Biomarkers</span>
            {selectedScan.biomarkers.map((item) => (
              <strong key={item}>{item}</strong>
            ))}
          </article>
        </div>

        <article className="technical-notes-card">
          <div>
            <ClipboardList size={20} />
            <h4>Technical Notes</h4>
          </div>
          <textarea defaultValue="Motion artifacts minimal. Contrast acceptable. AI heatmap aligned with medial temporal regions." />
          <button type="button" onClick={() => onAction?.('Generate Technical Report')}>
            <FileText size={18} />
            Generate Technical Report
          </button>
        </article>

        <section className="processed-cases-section">
          <div className="processed-heading">
            <span>Processed Cases</span>
            <h3>Recent scan history</h3>
          </div>
          <div className="processed-card-grid">
            {processedCases.map((item) => (
              <article className="processed-case-card" key={`${item.patient}-${item.scan}`}>
                <div>
                  <strong>{item.patient}</strong>
                  <span>{item.scan} Scan</span>
                </div>
                <small>{item.date}</small>
                <p>Prediction: {item.prediction}</p>
                <div className={item.status === 'Processing' ? 'case-status processing' : 'case-status'}>
                  {item.status}
                </div>
                <button type="button" onClick={() => onAction?.(`View ${item.scan} Report`)}>
                  View Report
                </button>
              </article>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}

export default RadiologistWorkflow;
