import React, { useEffect, useMemo, useState } from 'react';
import AlertsPanel from '../../components/AlertsPanel/AlertsPanel.jsx';
import Analytics from '../../components/Analytics/Analytics.jsx';
import DashboardSidebar from '../../components/DashboardSidebar/DashboardSidebar.jsx';
import DashboardTopbar from '../../components/DashboardTopbar/DashboardTopbar.jsx';
import RadiologistWorkflow from '../../components/RadiologistWorkflow/RadiologistWorkflow.jsx';
import ReportsTable from '../../components/ReportsTable/ReportsTable.jsx';
import SummaryCards from '../../components/SummaryCards/SummaryCards.jsx';
import { dashboardContent, roles } from '../../data/dashboardData.js';
import './DashboardPage.css';

const adminUsers = [
  { name: 'Dr. Meera Sharma', role: 'Doctor', status: 'Active', patients: 24 },
  { name: 'Dr. Rohan Iyer', role: 'Radiologist', status: 'Active', patients: 12 },
  { name: 'Dr. Asha Menon', role: 'Doctor', status: 'Review', patients: 18 },
];

const adminPatients = [
  { id: 'PT-102', name: 'Aarav Mehta', doctor: 'Dr. Meera Sharma', service: 'MRI + EEG', risk: 'High Risk' },
  { id: 'PT-118', name: 'Nisha Rao', doctor: 'Dr. Asha Menon', service: 'MRI', risk: 'Moderate Risk' },
  { id: 'PT-124', name: 'Kabir Sen', doctor: 'Dr. Meera Sharma', service: 'EEG', risk: 'Stable' },
];

const adminActionFields = {
  'Add Doctor': ['Doctor name', 'Specialty', 'Email address'],
  'Add Radiologist': ['Radiologist name', 'Imaging specialty', 'Email address'],
  'Add Patient': ['Patient name', 'Patient ID', 'Assigned doctor'],
  'Assign Doctor to Patient': ['Patient ID', 'Doctor name', 'Care priority'],
  'Manage Access': ['User email', 'Access role', 'Module access'],
};

function AdminActionModal({ action, roleLabel, onClose, onConfirm }) {
  if (!action) return null;

  const fields = adminActionFields[action] || ['Search / filter value', 'Notes'];

  return (
    <div className="admin-modal-backdrop" role="dialog" aria-modal="true" aria-label={action}>
      <form
        className="admin-modal"
        onSubmit={(event) => {
          event.preventDefault();
          onConfirm(action);
        }}
      >
        <div className="admin-modal-heading">
          <div>
            <span>{roleLabel} Action</span>
            <h3>{action}</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close action panel">
            Close
          </button>
        </div>

        <div className="admin-form-grid">
          {fields.map((field) => (
            <label key={field}>
              <span>{field}</span>
              <input placeholder={`Enter ${field.toLowerCase()}`} />
            </label>
          ))}
        </div>

        <div className="admin-modal-actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit">Save</button>
        </div>
      </form>
    </div>
  );
}

function AdminWorkspace({ activeItem, content, onAction, onViewAllReports, onSelectRow }) {
  const serviceViews = {
    'MRI Analysis': {
      title: 'MRI Analysis Usage',
      text: 'Track structural scan usage, pending reports, and hospital-level MRI throughput.',
      metrics: ['648 MRI scans', '38 scans this week', '11 pending reviews'],
    },
    'EEG Analysis': {
      title: 'EEG Analysis Usage',
      text: 'Monitor EEG intelligence sessions, signal review queues, and report completion.',
      metrics: ['392 EEG sessions', '21 sessions this week', '6 reports pending'],
    },
    'PET Analysis': {
      title: 'PET Analysis Access',
      text: 'PET is visible for planning, but locked until the hospital subscription enables it.',
      metrics: ['144 PET scans', 'Locked for new uploads', 'Upgrade required'],
    },
  };

  if (activeItem === 'Patients') {
    return (
      <article className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span>Patient Management</span>
            <h3>Assign doctors and manage patient access.</h3>
          </div>
          <button type="button" onClick={() => onAction('Add Patient')}>
            Add Patient
          </button>
        </div>
        <div className="admin-record-grid">
          {adminPatients.map((patient) => (
            <button className="admin-record" type="button" key={patient.id} onClick={() => onAction('Assign Doctor to Patient')}>
              <strong>{patient.id}</strong>
              <span>{patient.name}</span>
              <small>{patient.doctor} | {patient.service} | {patient.risk}</small>
            </button>
          ))}
        </div>
      </article>
    );
  }

  if (activeItem === 'Reports') {
    return (
      <ReportsTable
        title="All Hospital Reports"
        columns={content.tableColumns}
        rows={content.rows}
        onViewAll={onViewAllReports}
        onRowSelect={onSelectRow}
      />
    );
  }

  if (activeItem === 'Billing') {
    return (
      <article className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span>Subscription & Billing</span>
            <h3>{content.subscription.plan}</h3>
          </div>
          <button type="button" onClick={() => onAction('Monitor Hospital Usage')}>
            Monitor Usage
          </button>
        </div>
        <div className="admin-stat-row">
          <div><strong>{content.subscription.scans}</strong><span>Scan balance</span></div>
          <div><strong>{content.subscription.storage}</strong><span>Storage balance</span></div>
          <div><strong>{content.subscription.renewal}</strong><span>Renewal date</span></div>
        </div>
      </article>
    );
  }

  if (activeItem === 'Settings') {
    return (
      <article className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span>User Access</span>
            <h3>Manage doctors, radiologists, and module permissions.</h3>
          </div>
          <button type="button" onClick={() => onAction('Manage Access')}>
            Manage Access
          </button>
        </div>
        <div className="admin-record-grid">
          {adminUsers.map((user) => (
            <button className="admin-record" type="button" key={user.name} onClick={() => onAction('Manage Access')}>
              <strong>{user.name}</strong>
              <span>{user.role}</span>
              <small>{user.status} | {user.patients} assigned patients</small>
            </button>
          ))}
        </div>
      </article>
    );
  }

  if (serviceViews[activeItem]) {
    const service = serviceViews[activeItem];
    return (
      <article className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span>AI4Neuro Service</span>
            <h3>{service.title}</h3>
          </div>
          <button type="button" onClick={() => onAction(activeItem === 'PET Analysis' ? 'Manage Access' : 'Monitor Hospital Usage')}>
            {activeItem === 'PET Analysis' ? 'Request Upgrade' : 'Monitor Usage'}
          </button>
        </div>
        <p className="admin-panel-copy">{service.text}</p>
        <div className="admin-stat-row">
          {service.metrics.map((metric) => (
            <div key={metric}>
              <strong>{metric}</strong>
              <span>{activeItem}</span>
            </div>
          ))}
        </div>
      </article>
    );
  }

  return (
    <>
      <Analytics analytics={content.analytics} />
      <ReportsTable
        title={content.tableTitle}
        columns={content.tableColumns}
        rows={content.rows}
        onViewAll={onViewAllReports}
        onRowSelect={onSelectRow}
      />
    </>
  );
}

const radiologyServiceConfig = {
  'MRI Analysis': {
    shortName: 'MRI',
    uploadTitle: 'MRI Scan Upload',
    processingTitle: 'MRI Processing',
    resultTitle: 'MRI Results & Report',
    formats: 'DICOM, .nii, .nii.gz',
    tableRows: [
      { patient: 'PT-102', report: 'MRI Brain Volume Report', scan: 'MRI', status: 'Processing' },
      { patient: 'PT-118', report: 'MRI Cortical Thickness Report', scan: 'MRI', status: 'Processed' },
      { patient: 'PT-124', report: 'MRI Hippocampus Review', scan: 'MRI', status: 'Report Ready' },
    ],
  },
  'EEG Analysis': {
    shortName: 'EEG',
    uploadTitle: 'EEG Scan Upload',
    processingTitle: 'EEG Processing',
    resultTitle: 'EEG Results & Report',
    formats: '.edf, .bdf, .csv',
    tableRows: [
      { patient: 'PT-204', report: 'EEG Rhythm Analysis', scan: 'EEG', status: 'Processing' },
      { patient: 'PT-218', report: 'EEG Connectivity Report', scan: 'EEG', status: 'Processed' },
      { patient: 'PT-231', report: 'EEG Slowing Pattern Review', scan: 'EEG', status: 'Report Ready' },
    ],
  },
  'PET Analysis': {
    shortName: 'PET',
    uploadTitle: 'PET Scan Upload',
    processingTitle: 'PET Processing',
    resultTitle: 'PET Results & Report',
    formats: 'DICOM, .nii, .nii.gz',
    tableRows: [
      { patient: 'PT-302', report: 'PET Metabolic Activity Report', scan: 'PET', status: 'Processing' },
      { patient: 'PT-318', report: 'PET Amyloid Biomarker Review', scan: 'PET', status: 'Processed' },
      { patient: 'PT-331', report: 'PET Temporal Signal Report', scan: 'PET', status: 'Report Ready' },
    ],
  },
};

function RadiologistServiceWorkspace({ activeItem, onAction }) {
  const [uploadState, setUploadState] = useState('idle');
  const service = radiologyServiceConfig[activeItem];

  if (!service) return null;

  const handleUpload = () => {
    setUploadState('processing');
    onAction(`${service.shortName} scan uploaded`);
    window.setTimeout(() => setUploadState('ready'), 900);
  };

  const statusLabel =
    uploadState === 'ready'
      ? 'Analysis complete'
      : uploadState === 'processing'
        ? 'Processing scan'
        : 'Waiting for upload';

  return (
    <section className="radiology-service-panel">
      <article className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span>Radiologist Workflow</span>
            <h3>{activeItem}</h3>
          </div>
          <button type="button" onClick={handleUpload}>
            Upload {service.shortName} Scan
          </button>
        </div>

        <div className="radiology-flow-grid">
          <article className="radiology-flow-card upload">
            <span>01</span>
            <h4>{service.uploadTitle}</h4>
            <p>Upload patient scan files for AI-assisted review.</p>
            <small>{service.formats}</small>
            <button type="button" onClick={handleUpload}>
              Upload Scan
            </button>
          </article>

          <article className={`radiology-flow-card processing ${uploadState === 'processing' ? 'active' : ''}`}>
            <span>02</span>
            <h4>{service.processingTitle}</h4>
            <p>{statusLabel}</p>
            <div className="radiology-progress-track">
              <i style={{ width: uploadState === 'ready' ? '100%' : uploadState === 'processing' ? '68%' : '18%' }} />
            </div>
            <small>Preprocessing, quality check, AI inference</small>
          </article>

          <article className={`radiology-flow-card result ${uploadState === 'ready' ? 'active' : ''}`}>
            <span>03</span>
            <h4>{service.resultTitle}</h4>
            <p>{uploadState === 'ready' ? 'Report generated and ready to download.' : 'Results will appear after processing.'}</p>
            <strong>{uploadState === 'ready' ? 'Ready' : 'Pending'}</strong>
            <button type="button" onClick={() => onAction(`Download ${service.shortName} Report`)}>
              Download Report
            </button>
          </article>
        </div>
      </article>

      <article className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span>Patient Reports</span>
            <h3>{service.shortName} scan queue and report status.</h3>
          </div>
          <button type="button" onClick={() => onAction(`View all ${service.shortName} reports`)}>
            View All
          </button>
        </div>

        <div className="radiology-table-wrap">
          <table className="radiology-status-table">
            <thead>
              <tr>
                <th>Patient ID</th>
                <th>Patient Report</th>
                <th>Type of Scan</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {service.tableRows.map((row) => (
                <tr key={`${row.patient}-${row.report}`}>
                  <td>{row.patient}</td>
                  <td>{row.report}</td>
                  <td>{row.scan}</td>
                  <td>
                    <span className={`status-chip ${row.status.toLowerCase().replaceAll(' ', '-')}`}>
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}

function FocusedWorkspace({ role, activeItem, content, onAction, onViewAllReports, onSelectRow }) {
  if (role === 'hospital_admin') {
    return (
      <AdminWorkspace
        activeItem={activeItem}
        content={content}
        onAction={onAction}
        onViewAllReports={onViewAllReports}
        onSelectRow={onSelectRow}
      />
    );
  }

  if (activeItem === 'Reports' || activeItem === 'My Reports') {
    return (
      <ReportsTable
        title={activeItem === 'My Reports' ? 'My Downloadable Reports' : `${content.roleLabel} Reports`}
        columns={content.tableColumns}
        rows={content.rows}
        onViewAll={onViewAllReports}
        onRowSelect={onSelectRow}
      />
    );
  }

  if (activeItem === 'Patients') {
    const patientItems = role === 'doctor'
      ? [
          { id: 'PT-102', name: 'Aarav Mehta', detail: 'High AD Risk | MRI + EEG | Review needed' },
          { id: 'PT-118', name: 'Nisha Rao', detail: 'Moderate Risk | MRI | Follow-up planned' },
          { id: 'PT-124', name: 'Kabir Sen', detail: 'Stable | EEG | Routine monitoring' },
        ]
      : [
          { id: 'PT-102', name: 'Rahul Sharma', detail: 'MRI scan processing | Technical notes pending' },
          { id: 'PT-118', name: 'Anita Jain', detail: 'PET upload pending | Quality check required' },
          { id: 'PT-124', name: 'Mohan Patel', detail: 'Completed scan | Report ready' },
        ];

    return (
      <article className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span>{content.roleLabel} Patients</span>
            <h3>{role === 'doctor' ? 'Assigned patient monitoring.' : 'Imaging patient queue.'}</h3>
          </div>
          <button type="button" onClick={() => onAction(role === 'doctor' ? 'View Patient History' : 'Upload MRI Scan')}>
            {role === 'doctor' ? 'Open History' : 'Upload Scan'}
          </button>
        </div>
        <div className="admin-record-grid">
          {patientItems.map((patient) => (
            <button className="admin-record" type="button" key={patient.id} onClick={() => onAction(role === 'doctor' ? 'Review AI Predictions' : 'Review AI Results')}>
              <strong>{patient.id}</strong>
              <span>{patient.name}</span>
              <small>{patient.detail}</small>
            </button>
          ))}
        </div>
      </article>
    );
  }

  if (activeItem === 'Upload Scans') {
    return <RadiologistWorkflow onAction={onAction} />;
  }

  if (activeItem === 'Processed Cases') {
    return (
      <article className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span>Processed Cases</span>
            <h3>Completed and processing scan history.</h3>
          </div>
          <button type="button" onClick={() => onAction('Generate Technical Report')}>
            Generate Report
          </button>
        </div>
        <div className="admin-record-grid">
          {['MRI SC-441 | PT-102 | Processing', 'EEG SC-552 | PT-118 | Completed', 'PET SC-771 | PT-131 | Report Pending'].map((item) => (
            <button className="admin-record" type="button" key={item} onClick={() => onAction('Review AI Results')}>
              <strong>{item.split('|')[0].trim()}</strong>
              <span>{item.split('|')[1].trim()}</span>
              <small>{item.split('|')[2].trim()}</small>
            </button>
          ))}
        </div>
      </article>
    );
  }

  if (activeItem === 'Hospitals' || activeItem === 'Hospital Admins') {
    return (
      <article className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span>Super Admin</span>
            <h3>{activeItem === 'Hospitals' ? 'Manage admin hospitals.' : 'Manage hospital admin accounts.'}</h3>
          </div>
          <button type="button" onClick={() => onAction(activeItem === 'Hospitals' ? 'Add Hospital' : 'Manage Hospital Admins')}>
            {activeItem === 'Hospitals' ? 'Add Hospital' : 'Manage Admins'}
          </button>
        </div>
        <div className="admin-record-grid">
          {['NeuroCare Delhi | Enterprise | Active', 'Aster Brain Center | Pro | Active', 'MedAxis Mumbai | Storage Review | Warning'].map((item) => (
            <button className="admin-record" type="button" key={item} onClick={() => onAction('Manage Hospital Admins')}>
              <strong>{item.split('|')[0].trim()}</strong>
              <span>{item.split('|')[1].trim()}</span>
              <small>{item.split('|')[2].trim()}</small>
            </button>
          ))}
        </div>
      </article>
    );
  }

  if (activeItem === 'Storage' || activeItem === 'Sales') {
    return (
      <article className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span>{activeItem}</span>
            <h3>{activeItem === 'Storage' ? 'Disk storage and scan volume control.' : 'Sales graph and revenue activity.'}</h3>
          </div>
          <button type="button" onClick={() => onAction(activeItem === 'Storage' ? 'Audit Storage' : 'View Sales Report')}>
            {activeItem === 'Storage' ? 'Audit Storage' : 'View Sales Report'}
          </button>
        </div>
        <Analytics analytics={content.analytics} />
      </article>
    );
  }

  if (activeItem === 'Billing') {
    const subscription = content.subscription || {
      plan: `${content.roleLabel} Access`,
      scans: 'Included in hospital plan',
      storage: 'Managed by hospital admin',
      renewal: 'Contact hospital admin',
    };

    return (
      <article className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span>Billing</span>
            <h3>{subscription.plan}</h3>
          </div>
          <button type="button" onClick={() => onAction('View Billing')}>
            View Billing
          </button>
        </div>
        <div className="admin-stat-row">
          <div><strong>{subscription.scans}</strong><span>Plan usage</span></div>
          <div><strong>{subscription.storage}</strong><span>Storage</span></div>
          <div><strong>{subscription.renewal}</strong><span>Renewal</span></div>
        </div>
      </article>
    );
  }

  if (activeItem === 'Profile' || activeItem === 'Settings' || activeItem === 'Help') {
    const title = activeItem === 'Profile' ? 'Patient profile and hospital details.' : activeItem === 'Help' ? 'Help and support center.' : `${content.roleLabel} settings.`;
    return (
      <article className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span>{activeItem}</span>
            <h3>{title}</h3>
          </div>
          <button type="button" onClick={() => onAction(activeItem)}>
            Save / Open
          </button>
        </div>
        <div className="admin-record-grid">
          {['Account details', 'Notification preferences', 'Security and access'].map((item) => (
            <button className="admin-record" type="button" key={item} onClick={() => onAction(item)}>
              <strong>{item}</strong>
              <span>{content.roleLabel}</span>
              <small>Click to open mock {activeItem.toLowerCase()} panel</small>
            </button>
          ))}
        </div>
      </article>
    );
  }

  if (role === 'radiologist' && ['MRI Analysis', 'EEG Analysis', 'PET Analysis'].includes(activeItem)) {
    return <RadiologistServiceWorkspace activeItem={activeItem} onAction={onAction} />;
  }

  if (['MRI Analysis', 'EEG Analysis', 'PET Analysis'].includes(activeItem)) {
    return (
      <article className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span>AI4Neuro Service</span>
            <h3>{activeItem} module.</h3>
          </div>
          <button type="button" onClick={() => onAction(activeItem)}>
            Open Module
          </button>
        </div>
        <p className="admin-panel-copy">Role-specific access and activity for {activeItem}. The module content changes based on the selected dashboard role.</p>
        <Analytics analytics={content.analytics} />
      </article>
    );
  }

  return (
    <>
      <Analytics analytics={content.analytics} />
      <ReportsTable
        title={content.tableTitle}
        columns={content.tableColumns}
        rows={content.rows}
        onViewAll={onViewAllReports}
        onRowSelect={onSelectRow}
      />
    </>
  );
}

function PatientSummary({ content, onAction }) {
  if (content.roleLabel !== 'Patient') return null;

  return (
    <article className="patient-summary">
      <div>
        <span>Latest Diagnosis Summary</span>
        <h3>Diagnosis: MCI</h3>
        <p>Confidence: 87% | Doctor: Dr. Sharma | Hospital: AI4Neuro Hospital</p>
      </div>
      <div className="patient-summary-actions">
        {content.actions.map((action) => (
          <button type="button" key={action} onClick={() => onAction?.(action)}>
            {action}
          </button>
        ))}
      </div>
    </article>
  );
}

function DashboardPage({ role, onLogout }) {
  const [activeItem, setActiveItem] = useState('Dashboard');
  const [activeAction, setActiveAction] = useState(null);
  const [notice, setNotice] = useState('');
  const [topbarPanel, setTopbarPanel] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const content = dashboardContent[role] || dashboardContent.hospital_admin;
  const isPatient = role === 'patient';
  const isRadiologist = role === 'radiologist';
  const isHospitalAdmin = role === 'hospital_admin';
  const isFocusedView = activeItem !== 'Dashboard';
  const roleMeta = roles.find((item) => item.id === role) || roles.find((item) => item.id === 'hospital_admin');
  const route = roleMeta?.route || '/admin-dashboard';
  const theme = roleMeta?.theme || {};
  const dashboardThemeStyle = {
    '--dashboard-accent': theme.accent || roleMeta?.accent || '#0f9bb3',
    '--dashboard-accent-two': theme.accentTwo || '#22d3ee',
    '--dashboard-deep': theme.deep || '#075e6d',
    '--dashboard-soft': theme.soft || '#e8fbff',
    '--dashboard-glow': theme.glow || 'rgba(15, 155, 179, 0.16)',
    '--dashboard-card-glow': theme.cardGlow || 'rgba(34, 211, 238, 0.14)',
  };

  useEffect(() => {
    setActiveItem('Dashboard');
    setActiveAction(null);
    setNotice('');
    setTopbarPanel(null);
    setIsSidebarOpen(false);
  }, [role]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  const handleNavigate = (item) => {
    setActiveItem(item);
    setTopbarPanel(null);
    setIsSidebarOpen(false);
    setNotice(`${item} view opened.`);
  };

  const handleLogout = () => {
    setIsSidebarOpen(false);
    onLogout();
  };

  const handleAction = (action) => {
    if (isHospitalAdmin && action === 'View All Reports') {
      setActiveItem('Reports');
      setNotice('All hospital reports opened.');
      return;
    }

    if (isHospitalAdmin && action === 'Monitor Hospital Usage') {
      setActiveItem('Billing');
      setNotice('Hospital usage monitor opened.');
      return;
    }

    setActiveAction(action);
  };

  const handleActionConfirm = (action) => {
    setActiveAction(null);
    setNotice(`${action} saved successfully in mock dashboard.`);
  };

  const handleRowSelect = (row) => {
    setNotice(`${row.user} opened: ${row.action}`);
  };

  const leftColumnContent = useMemo(() => {
    if (isFocusedView) {
      return (
        <FocusedWorkspace
          role={role}
          activeItem={activeItem}
          content={content}
          onAction={handleAction}
          onViewAllReports={() => handleAction('View All Reports')}
          onSelectRow={handleRowSelect}
        />
      );
    }

    if (!isHospitalAdmin) {
      return (
        <>
          <Analytics analytics={content.analytics} />
          <ReportsTable
            title={content.tableTitle}
            columns={content.tableColumns}
            rows={content.rows}
            onViewAll={() => setNotice('All reports opened.')}
            onRowSelect={handleRowSelect}
          />
        </>
      );
    }

    return (
      <AdminWorkspace
        activeItem={activeItem}
        content={content}
        onAction={handleAction}
        onViewAllReports={() => handleAction('View All Reports')}
        onSelectRow={handleRowSelect}
      />
    );
  }, [activeItem, content, isFocusedView, isHospitalAdmin, role]);

  return (
    <main className={`dashboard-shell ${isPatient ? 'patient-mode' : ''}`} style={dashboardThemeStyle}>
      <div className={`dashboard-sidebar-layer ${isSidebarOpen ? 'open' : ''}`}>
        <button
          className="dashboard-sidebar-backdrop"
          type="button"
          aria-label="Close dashboard menu"
          onClick={() => setIsSidebarOpen(false)}
        />
        <DashboardSidebar role={role} onLogout={handleLogout} activeItem={activeItem} onNavigate={handleNavigate} />
      </div>

      <section className="dashboard-main">
        <DashboardTopbar
          content={content}
          activePanel={topbarPanel}
          onTogglePanel={(panelName) => setTopbarPanel((panel) => (panel === panelName ? null : panelName))}
          onOpenSidebar={() => {
            setTopbarPanel(null);
            setIsSidebarOpen(true);
          }}
        />

        <div className="dashboard-hero">
          <div>
            <span>{content.roleLabel}</span>
            <h1>{content.title}</h1>
            <p>{content.subtitle}</p>
          </div>
          <div className="dashboard-route">{route}</div>
        </div>

        {notice && (
          <button className="dashboard-notice" type="button" onClick={() => setNotice('')}>
            {notice}
          </button>
        )}

        {isFocusedView && (
          <section className="admin-focused-view">
            {leftColumnContent}
          </section>
        )}

        {!isFocusedView && <SummaryCards cards={content.summary} />}

        {!isFocusedView && <PatientSummary content={content} onAction={handleAction} />}

        {isRadiologist && !isFocusedView ? (
          <RadiologistWorkflow onAction={handleAction} />
        ) : !isFocusedView ? (
          <div className="dashboard-content-grid">
            <div className="dashboard-left-column">
              {leftColumnContent}
            </div>
            <AlertsPanel
              actions={content.actions}
              alerts={content.alerts}
              role={role}
              subscription={content.subscription}
              onAction={handleAction}
            />
          </div>
        ) : null}
      </section>

      {activeAction && (
        <AdminActionModal
          action={activeAction}
          roleLabel={content.roleLabel}
          onClose={() => setActiveAction(null)}
          onConfirm={handleActionConfirm}
        />
      )}
    </main>
  );
}

export default DashboardPage;
