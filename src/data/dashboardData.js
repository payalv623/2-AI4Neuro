import {
  Activity,
  AlertTriangle,
  BarChart3,
  BrainCircuit,
  Building2,
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  Database,
  FileText,
  HardDrive,
  Hospital,
  ScanLine,
  Stethoscope,
  UploadCloud,
  UserRound,
  UsersRound,
  Waves,
} from 'lucide-react';

export const roles = [
  {
    id: 'super_admin',
    title: 'Super Admin',
    description: 'Manage hospital admins, subscriptions, storage, scan volume, and platform sales.',
    route: '/super-admin-dashboard',
    accent: '#0b7bd3',
    theme: {
      accent: '#0b7bd3',
      accentTwo: '#38bdf8',
      deep: '#064f8f',
      soft: '#eaf6ff',
      glow: 'rgba(11, 123, 211, 0.16)',
      cardGlow: 'rgba(56, 189, 248, 0.14)',
    },
    icon: Hospital,
  },
  {
    id: 'hospital_admin',
    title: 'Hospital Admin',
    description: 'Manage doctors, radiologists, patients, access, billing, and hospital usage.',
    route: '/admin-dashboard',
    accent: '#0f9bb3',
    theme: {
      accent: '#0f9bb3',
      accentTwo: '#22d3ee',
      deep: '#075e6d',
      soft: '#e8fbff',
      glow: 'rgba(15, 155, 179, 0.16)',
      cardGlow: 'rgba(34, 211, 238, 0.14)',
    },
    icon: Building2,
  },
  {
    id: 'doctor',
    title: 'Doctor',
    description: 'Monitor assigned patients, review AI predictions, and download reports.',
    route: '/doctor-dashboard',
    accent: '#2663ff',
    theme: {
      accent: '#2663ff',
      accentTwo: '#60a5fa',
      deep: '#1d4ed8',
      soft: '#eef5ff',
      glow: 'rgba(38, 99, 255, 0.15)',
      cardGlow: 'rgba(96, 165, 250, 0.14)',
    },
    icon: Stethoscope,
  },
  {
    id: 'radiologist',
    title: 'Radiologist',
    description: 'Upload MRI/PET scans, review AI results, and generate technical reports.',
    route: '/radiologist-dashboard',
    accent: '#7b61ff',
    theme: {
      accent: '#7b61ff',
      accentTwo: '#a78bfa',
      deep: '#5b42d6',
      soft: '#f4f1ff',
      glow: 'rgba(123, 97, 255, 0.15)',
      cardGlow: 'rgba(167, 139, 250, 0.16)',
    },
    icon: ScanLine,
  },
  {
    id: 'patient',
    title: 'Patient',
    description: 'View diagnosis summaries, assigned doctor details, and personal reports.',
    route: '/patient-dashboard',
    accent: '#18a979',
    theme: {
      accent: '#18a979',
      accentTwo: '#64f579',
      deep: '#087443',
      soft: '#edfff5',
      glow: 'rgba(24, 169, 121, 0.15)',
      cardGlow: 'rgba(100, 245, 121, 0.16)',
    },
    icon: UserRound,
  },
];

export const serviceAccess = [
  { name: 'MRI Analysis', status: 'Active', active: true },
  { name: 'EEG Analysis', status: 'Active', active: true },
  { name: 'PET Analysis', status: 'Locked / Coming Soon', active: false },
];

const adminRows = [
  { user: 'Dr. Meera Sharma', action: 'Reviewed PT-102 report', module: 'MRI Analysis', time: '8 min ago', status: 'Completed' },
  { user: 'Admin Team', action: 'Added radiologist access', module: 'Settings', time: '24 min ago', status: 'Updated' },
  { user: 'AI Queue', action: 'Processed PET scan SC-771', module: 'PET Analysis', time: '42 min ago', status: 'Processing' },
  { user: 'Billing', action: 'Subscription usage synced', module: 'Billing', time: '1 hr ago', status: 'Active' },
];

const doctorPatients = [
  { user: 'PT-102', action: 'Aarav Mehta', module: 'MRI + EEG', time: 'High AD Risk', status: 'High Risk' },
  { user: 'PT-118', action: 'Nisha Rao', module: 'MRI', time: 'MCI indicators', status: 'Moderate Risk' },
  { user: 'PT-124', action: 'Kabir Sen', module: 'EEG', time: 'Normal cognition', status: 'Stable' },
  { user: 'PT-131', action: 'Ira Kapoor', module: 'PET', time: 'Review pending', status: 'Pending' },
];

const radiologistRows = [
  { user: 'SC-441', action: 'PT-102', module: 'MRI', time: 'Today, 10:30', status: 'Processing' },
  { user: 'SC-552', action: 'PT-118', module: 'PET', time: 'Today, 09:10', status: 'Uploaded' },
  { user: 'SC-608', action: 'PT-124', module: 'MRI', time: 'Yesterday', status: 'Completed' },
  { user: 'SC-771', action: 'PT-131', module: 'PET', time: 'Yesterday', status: 'Report Pending' },
];

const patientReports = [
  { user: 'MRI Report', action: 'Brain volume analysis', module: 'MRI Analysis', time: '29 Jun 2026', status: 'Ready' },
  { user: 'EEG Report', action: 'Signal rhythm summary', module: 'EEG Analysis', time: '24 Jun 2026', status: 'Ready' },
  { user: 'PET Report', action: 'Biomarker review', module: 'PET Analysis', time: '18 Jun 2026', status: 'Pending' },
];

const superAdminRows = [
  { user: 'NeuroCare Delhi', action: 'Renewed Enterprise plan', module: 'Sales', time: 'Today, 11:20', status: 'Active' },
  { user: 'Aster Brain Center', action: 'Added 4 hospital admins', module: 'Access', time: 'Today, 10:05', status: 'Updated' },
  { user: 'MedAxis Mumbai', action: 'Reached 78% disk usage', module: 'Storage', time: 'Yesterday', status: 'Processing' },
  { user: 'AI4Neuro Ops', action: 'PET module enabled for 2 hospitals', module: 'PET Analysis', time: 'Yesterday', status: 'Completed' },
];

export const dashboardContent = {
  super_admin: {
    title: 'Super Admin Dashboard',
    subtitle: 'Platform-wide control for hospitals, hospital admins, scan usage, disk storage, and sales.',
    roleLabel: 'Super Admin',
    hospital: 'AI4Neuro Platform',
    summary: [
      { label: 'Admin Hospitals', value: '28', trend: '+4 this quarter', icon: Hospital },
      { label: 'Hospital Admins', value: '96', trend: '+12 new admins', icon: Building2 },
      { label: 'Disk Storage Used', value: '14.8 TB', trend: '68% of capacity', icon: Database },
      { label: 'MRI Taken', value: '8,420', trend: '+11.4%', icon: BrainCircuit },
      { label: 'EEG Taken', value: '5,870', trend: '+8.2%', icon: Waves },
      { label: 'PET Taken', value: '1,940', trend: '+5.9%', icon: Activity },
      { label: 'Monthly Sales', value: '₹42.8L', trend: '+18.6%', icon: CircleDollarSign },
      { label: 'Active Plans', value: '24', trend: '4 upgrades pending', icon: CheckCircle2 },
    ],
    analytics: {
      title: 'Sales & Usage Graph',
      bars: [
        { label: 'Jan', mri: 42, eeg: 30, pet: 18 },
        { label: 'Feb', mri: 52, eeg: 38, pet: 22 },
        { label: 'Mar', mri: 61, eeg: 44, pet: 26 },
        { label: 'Apr', mri: 58, eeg: 50, pet: 28 },
        { label: 'May', mri: 72, eeg: 56, pet: 34 },
        { label: 'Jun', mri: 82, eeg: 64, pet: 38 },
      ],
      donut: [
        { label: 'MRI', value: 52, color: '#16a3b8' },
        { label: 'EEG', value: 36, color: '#2663ff' },
        { label: 'PET', value: 12, color: '#7b61ff' },
      ],
    },
    actions: ['Add Hospital', 'Manage Hospital Admins', 'Upgrade Plan', 'Audit Storage', 'View Sales Report'],
    tableTitle: 'Platform Activity',
    tableColumns: ['Hospital', 'Action', 'Module', 'Timestamp', 'Status'],
    rows: superAdminRows,
    alerts: [
      { title: 'Storage Watch', text: '3 hospitals are above 75% disk usage.', tone: 'pending' },
      { title: 'Sales Target', text: 'Monthly sales graph is tracking 18.6% above last month.', tone: 'info' },
      { title: 'PET Enablement', text: '2 hospitals requested PET access review.', tone: 'locked' },
    ],
    subscription: {
      plan: 'Platform Master Console',
      scans: '16,230 scans processed',
      storage: '7.2 TB remaining',
      renewal: 'Global billing cycle',
    },
  },
  hospital_admin: {
    title: 'Hospital Admin Dashboard',
    subtitle: 'Complete hospital ecosystem management for AI4Neuro services.',
    roleLabel: 'Hospital Admin',
    hospital: 'AI4Neuro Hospital',
    summary: [
      { label: 'Total Doctors', value: '42', trend: '+6 this month', icon: Stethoscope },
      { label: 'Radiologists', value: '18', trend: '+2 new users', icon: ScanLine },
      { label: 'Total Patients', value: '1,284', trend: '+14.8%', icon: UsersRound },
      { label: 'MRI Scans', value: '648', trend: '+38 weekly', icon: BrainCircuit },
      { label: 'EEG Sessions', value: '392', trend: '+21 weekly', icon: Waves },
      { label: 'PET Scans', value: '144', trend: 'Coming soon tier', icon: Activity },
      { label: 'Storage Used', value: '72%', trend: '1.8 TB used', icon: HardDrive },
      { label: 'Subscription', value: 'Active', trend: 'Renews 28 Jul', icon: CircleDollarSign },
    ],
    analytics: {
      title: 'Hospital Analytics',
      bars: [
        { label: 'Mon', mri: 38, eeg: 28, pet: 12 },
        { label: 'Tue', mri: 44, eeg: 32, pet: 16 },
        { label: 'Wed', mri: 31, eeg: 26, pet: 10 },
        { label: 'Thu', mri: 52, eeg: 36, pet: 18 },
        { label: 'Fri', mri: 46, eeg: 40, pet: 14 },
        { label: 'Sat', mri: 35, eeg: 24, pet: 9 },
      ],
      donut: [
        { label: 'CN', value: 46, color: '#16a3b8' },
        { label: 'MCI', value: 34, color: '#2663ff' },
        { label: 'AD', value: 20, color: '#7b61ff' },
      ],
    },
    actions: [
      'Add Doctor',
      'Add Radiologist',
      'Add Patient',
      'Assign Doctor to Patient',
      'Manage Access',
      'View All Reports',
      'Monitor Hospital Usage',
    ],
    tableTitle: 'Recent Activity',
    tableColumns: ['User', 'Action', 'Module', 'Timestamp', 'Status'],
    rows: adminRows,
    alerts: [
      { title: 'PT-102 High Alzheimer Risk', text: '94% confidence. Review required by doctor.', tone: 'critical' },
      { title: 'PET Access Locked', text: 'PET is visible but locked until hospital subscription upgrade.', tone: 'locked' },
      { title: 'Processing Analysis', text: '3 scans are currently in AI analysis queue.', tone: 'info' },
    ],
    subscription: {
      plan: 'Enterprise Neuro Suite',
      scans: '1,420 scans remaining',
      storage: '820 GB remaining',
      renewal: '28 Jul 2026',
    },
  },
  doctor: {
    title: 'Doctor Dashboard',
    subtitle: 'Patient monitoring, AI prediction review, and clinical report workflows.',
    roleLabel: 'Doctor',
    hospital: 'AI4Neuro Hospital',
    summary: [
      { label: 'Assigned Patients', value: '86', trend: '+9 this week', icon: UsersRound },
      { label: 'Critical Cases', value: '7', trend: 'Needs review', icon: AlertTriangle },
      { label: 'Pending Reviews', value: '14', trend: '4 due today', icon: CalendarClock },
      { label: 'Reports Generated', value: '238', trend: '+18 weekly', icon: FileText },
    ],
    analytics: {
      title: 'Diagnosis Analytics',
      bars: [
        { label: 'CN', mri: 46, eeg: 34, pet: 18 },
        { label: 'MCI', mri: 38, eeg: 30, pet: 14 },
        { label: 'AD', mri: 24, eeg: 18, pet: 12 },
      ],
      donut: [
        { label: 'CN', value: 41, color: '#16a3b8' },
        { label: 'MCI', value: 37, color: '#2663ff' },
        { label: 'AD', value: 22, color: '#7b61ff' },
      ],
    },
    actions: ['View Patient History', 'Review AI Predictions', 'Download Clinician Report'],
    tableTitle: 'Patient List',
    tableColumns: ['Patient ID', 'Name', 'Service Used', 'Risk Level', 'Status'],
    rows: doctorPatients,
    alerts: [
      { title: 'Patient PT-102', text: 'High AD Risk (94%). Review needed today.', tone: 'critical' },
      { title: 'No patients assigned state', text: 'Empty state ready when doctor has zero assigned patients.', tone: 'info' },
      { title: 'Report generation pending', text: 'Clinician PDF for PT-131 is queued.', tone: 'pending' },
    ],
  },
  radiologist: {
    title: 'Radiologist Dashboard',
    subtitle: 'Scan upload, imaging review, AI output validation, and technical reporting.',
    roleLabel: 'Radiologist',
    hospital: 'AI4Neuro Hospital',
    summary: [
      { label: 'Pending MRI Uploads', value: '11', trend: '5 urgent', icon: UploadCloud },
      { label: 'Pending PET Uploads', value: '4', trend: 'PET locked for some units', icon: ScanLine },
      { label: 'AI Analysis Queue', value: '9', trend: 'Processing', icon: BarChart3 },
      { label: 'Completed Reports', value: '156', trend: '+12 weekly', icon: CheckCircle2 },
    ],
    analytics: {
      title: 'Scan Throughput',
      bars: [
        { label: 'MRI', mri: 56, eeg: 14, pet: 12 },
        { label: 'PET', mri: 22, eeg: 10, pet: 30 },
        { label: 'Queue', mri: 38, eeg: 20, pet: 18 },
      ],
      donut: [
        { label: 'Uploaded', value: 32, color: '#16a3b8' },
        { label: 'Processing', value: 28, color: '#2663ff' },
        { label: 'Completed', value: 40, color: '#18a979' },
      ],
    },
    actions: ['Upload MRI Scan', 'Upload PET Scan', 'Add Technical Notes', 'Generate Technical Report'],
    tableTitle: 'Scan Review Table',
    tableColumns: ['Scan ID', 'Patient', 'Type', 'Upload Time', 'Status'],
    rows: radiologistRows,
    alerts: [
      { title: 'Upload failed state', text: 'Retry card available for failed DICOM upload.', tone: 'critical' },
      { title: 'Processing analysis', text: 'SC-441 is currently being processed by AI.', tone: 'pending' },
      { title: 'Technical report pending', text: 'SC-771 observations are ready for final report.', tone: 'info' },
    ],
  },
  patient: {
    title: 'Patient Dashboard',
    subtitle: 'Read-only view for personal diagnosis summaries and downloadable reports.',
    roleLabel: 'Patient',
    hospital: 'AI4Neuro Hospital',
    summary: [
      { label: 'Latest Diagnosis', value: 'MCI', trend: '87% confidence', icon: BrainCircuit },
      { label: 'Assigned Doctor', value: 'Dr. Sharma', trend: 'Neurology', icon: Stethoscope },
      { label: 'MRI Reports', value: '3', trend: '2 ready', icon: ScanLine },
      { label: 'EEG Reports', value: '2', trend: 'Ready', icon: Waves },
      { label: 'PET Reports', value: '1', trend: 'Pending', icon: Activity },
    ],
    analytics: {
      title: 'Latest Diagnosis Summary',
      bars: [
        { label: 'MRI', mri: 78, eeg: 28, pet: 18 },
        { label: 'EEG', mri: 34, eeg: 68, pet: 16 },
        { label: 'PET', mri: 24, eeg: 18, pet: 52 },
      ],
      donut: [
        { label: 'Confidence', value: 87, color: '#16a3b8' },
        { label: 'Review', value: 13, color: '#dbeafe' },
      ],
    },
    actions: ['View Report', 'Download PDF', 'Contact Doctor'],
    tableTitle: 'My Reports',
    tableColumns: ['Report', 'Summary', 'Module', 'Date', 'Status'],
    rows: patientReports,
    alerts: [
      { title: 'Read-only access', text: 'Scan upload and AI analysis tools are hidden for patients.', tone: 'locked' },
      { title: 'Hospital details', text: 'AI4Neuro Hospital, Neurology Unit, IIT Indore.', tone: 'info' },
      { title: 'No reports yet state', text: 'Empty-state card is ready for new patient accounts.', tone: 'pending' },
    ],
  },
};

export const emptyStates = [
  { title: 'No reports yet', description: 'Shown when a user has no completed reports.' },
  { title: 'No patients assigned', description: 'Shown when a doctor has no assigned patients.' },
  { title: 'Upload failed', description: 'Shown with retry action for failed scan uploads.' },
  { title: 'Processing analysis', description: 'Shown while AI analysis is running.' },
  { title: 'Report generation pending', description: 'Shown while PDF generation is queued.' },
];
