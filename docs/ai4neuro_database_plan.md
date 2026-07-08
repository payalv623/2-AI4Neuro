# AI4Neuro Unified PostgreSQL Database Plan

This plan merges the useful database ideas from the Alzheimer/EEG project and the MRI platform into one PostgreSQL design for the new AI4Neuro product.

## Goal

AI4Neuro is a multi-hospital SaaS platform:

- One product owner/super admin controls the platform.
- The product is sold to many hospitals.
- Each hospital has one or more hospital admins.
- Hospital admins can create doctors, radiologists, and patients.
- Hospitals buy access to services such as MRI, EEG, PET.
- More services can be added later without redesigning the database.
- Radiologists upload scans, AI models process them, doctors review results, and reports are generated.

## Files Created

- SQL schema: [`database/ai4neuro_postgresql_schema.sql`](../database/ai4neuro_postgresql_schema.sql)
- This explanation: [`docs/ai4neuro_database_plan.md`](./ai4neuro_database_plan.md)

## Why This Schema

From the Alzheimer project, we keep:

- hospital-based users
- role profiles for admin, doctor, radiologist, patient
- app-user profile structure, role guardrails, and audit logs
- EEG sessions/results concepts
- reports and notifications

From the MRI project, we keep:

- user profile + role profile separation
- doctor-patient assignments
- MRI scan/session workflow
- model prediction fields such as probabilities, confidence, volumes, charts, slices, reports
- storage paths for source scans, slices, charts, and PDFs

The merged schema improves both by using generic scan and AI tables:

```text
scan_sessions
analysis_runs
model_registry
model_predictions
analysis_artifacts
reports
```

This means MRI, EEG, PET, and future services all use the same workflow.

## Main Database Modules

### 1. Tenant / Hospital Layer

```text
hospitals
subscription_plans
hospital_subscriptions
services
hospital_service_entitlements
```

Use this to sell services to hospitals.

Example:

- Hospital A has MRI + EEG active.
- PET is locked.
- Later you can add CT, blood biomarkers, speech analysis, etc. by adding rows in `services`.
- Hospitals are created by the one platform `super_admin`.

### 2. Auth and Users

```text
app_users
user_hospital_memberships
audit_logs
```

Roles:

```text
super_admin
hospital_admin
doctor
radiologist
patient
```

Important:

- `super_admin` does not need a hospital.
- The database is designed for one owner `super_admin`.
- hospital admins, doctors, radiologists, and patients belong to a hospital.
- `super_admin` can create hospitals and hospital admin accounts.
- `hospital_admin` can only create `doctor`, `radiologist`, and `patient` accounts.
- `hospital_admin` cannot create hospitals, other hospital admins, or super admins.
- `hospital_admin` can only create users inside their own hospital.
- Supabase Auth owns passwords, reset tokens, MFA, and login sessions.
- there is no `auth_credentials` table in this schema.
- when using Supabase, create the auth user first, then insert `app_users.id` with the same UUID as `auth.users.id`.
- all sensitive actions should be inserted into `audit_logs`.

Database guardrails included in the SQL:

```text
uniq_single_super_admin
enforce_hospital_created_by_super_admin()
enforce_app_user_creator_rules()
```

### 3. Role Profiles

```text
hospital_admin_profiles
doctor_profiles
radiologist_profiles
patient_profiles
doctor_patient_assignments
```

These tables store role-specific fields.

Examples:

- Doctor: license, qualification, specialization.
- Radiologist: license, imaging expertise, certifications.
- Patient: blood group, medical history, emergency contact.

### 4. Scan / Upload Workflow

```text
scan_sessions
```

This replaces separate `mri_sessions` and `eeg_sessions`.

Use `service_id` to know whether the session is MRI, EEG, PET, or another service.

For modality-specific details:

- MRI scanner fields are direct columns where common.
- EEG fields such as `sampling_rate`, `electrodes_used`, and `session_duration_seconds` are included.
- Extra modality-specific values can go into `scan_metadata`.

### 5. AI Model Workflow

```text
model_registry
analysis_runs
model_predictions
analysis_artifacts
```

This is the most important merge improvement.

Instead of storing everything in `mri_predictions` or `eeg_analysis_results`, every AI output becomes a `model_predictions` row.

This supports:

- one model per scan
- many models per scan
- MRI Alzheimer model
- EEG Alzheimer model
- PET biomarker model
- future models

Example output:

```json
{
  "prediction": "AD",
  "confidence_score": 0.96,
  "probabilities": {
    "CN": 0.05,
    "MCI": 0.18,
    "AD": 0.77
  },
  "measurements": {
    "hippocampal_volume": 2.8,
    "cortical_thickness": 2.1
  }
}
```

### 6. Reports

```text
reports
```

Report types:

```text
patient
clinician
technical
```

Each report can point to an artifact PDF in `analysis_artifacts`.

### 7. Soft Deletes and RLS

Most business tables include:

```text
deleted_at
```

Use this for reversible deletes instead of physically deleting medical, user, and scan records. Query filters and RLS policies treat rows with `deleted_at` as hidden. `audit_logs` intentionally remains append-only.

The schema also includes Supabase Row Level Security policies after table creation. The RLS block runs only when `auth.uid()` is available, so:

- Supabase: policies are created automatically.
- Plain local PostgreSQL: the schema still runs, but the RLS block is skipped.

High-level access rules:

- `super_admin` can manage hospitals, subscriptions, services, models, and tenant-wide data.
- `hospital_admin` can manage doctors, radiologists, patients, assignments, and scans only inside their own hospital.
- doctors, radiologists, and patients can see scan/report data connected to their own assignments or sessions.
- physical deletes are not opened through RLS; use `deleted_at` for soft delete flows.

If an older database already has `auth_credentials`, migrate those users into Supabase Auth before dropping that legacy table manually.

## Recommended Storage Paths

Use one storage bucket or object store prefix for medical files.

```text
medical-imaging/hospitals/{hospital_id}/patients/{patient_id}/sessions/{session_id}/source/scan.nii.gz
medical-imaging/hospitals/{hospital_id}/patients/{patient_id}/sessions/{session_id}/derived/slices/axial/slice_000.png
medical-imaging/hospitals/{hospital_id}/patients/{patient_id}/sessions/{session_id}/derived/charts/confidence_chart.png
medical-imaging/hospitals/{hospital_id}/patients/{patient_id}/sessions/{session_id}/reports/technical_report.pdf
```

Store those paths in:

```text
analysis_artifacts.storage_bucket
analysis_artifacts.storage_path
analysis_artifacts.public_url
```

## Install / Run Commands

Target database:

```text
Supabase PostgreSQL / PostgreSQL 14+
```

### 1. Create local PostgreSQL DB

```bash
createdb ai4neuro
```

### 2. Run schema

```bash
psql -d ai4neuro -f database/ai4neuro_postgresql_schema.sql
```

### 3. Verify tables

```bash
psql -d ai4neuro -c "\dt"
```

### 4. Verify seed services

```bash
psql -d ai4neuro -c "select service_key, display_name, is_active from services order by service_key;"
```

## Supabase Option

If you deploy on Supabase:

1. Open Supabase SQL editor.
2. Run `database/ai4neuro_postgresql_schema.sql`.
3. Use Supabase Storage buckets for scan files and report PDFs.
4. Use Supabase Auth for login, password reset, MFA, and sessions.
5. Insert each application profile into `app_users` with `id = auth.users.id`.
6. Use the service role or SQL editor only for bootstrap actions such as creating the first `super_admin`.

The RLS policies are already included in the schema. They are based on `auth.uid()`, role, hospital ownership, scan assignment, and soft deletes.

Suggested buckets:

```text
medical-imaging
report-assets
```

## Example Workflow

### Hospital onboarding

```sql
insert into hospitals (
  hospital_code,
  name,
  email,
  city,
  state,
  created_by_super_admin_id
)
values (
  'HOSP-IIT-001',
  'AI4Neuro Hospital',
  'admin@ai4neuro.com',
  'Indore',
  'Madhya Pradesh',
  '<super_admin_user_id>'
);
```

### Enable MRI and EEG for a hospital

```sql
insert into hospital_service_entitlements (hospital_id, service_id, status, enabled_at)
select h.id, s.id, 'active', now()
from hospitals h
join services s on s.service_key in ('MRI', 'EEG')
where h.hospital_code = 'HOSP-IIT-001';
```

### Create a hospital admin user

```sql
insert into app_users (
  primary_hospital_id,
  unique_identifier,
  full_name,
  email,
  phone,
  role,
  account_status,
  created_by
)
select id, 'ADM-IIT-001', 'Hospital Admin', 'hospital.admin@ai4neuro.com', '+910000000000', 'hospital_admin', 'active', '<super_admin_user_id>'
from hospitals
where hospital_code = 'HOSP-IIT-001';
```

### Hospital admin creates doctor/radiologist/patient only

```sql
-- Allowed
insert into app_users (
  primary_hospital_id,
  unique_identifier,
  full_name,
  email,
  phone,
  role,
  account_status,
  created_by
)
values (
  '<hospital_id>',
  'DOC-IIT-001',
  'Dr. Meera Sharma',
  'meera.sharma@hospital.com',
  '+910000000001',
  'doctor',
  'active',
  '<hospital_admin_user_id>'
);

-- Blocked by trigger:
-- hospital_admin cannot create another hospital_admin
-- hospital_admin cannot create a super_admin
-- hospital_admin cannot create users for another hospital
```

### Create a scan session

```sql
insert into scan_sessions (
  session_code,
  hospital_id,
  service_id,
  patient_id,
  doctor_id,
  radiologist_id,
  uploaded_by,
  source_filename,
  source_storage_bucket,
  source_storage_path,
  status,
  analysis_type
)
values (
  'MRI-20260706-0001',
  '<hospital_id>',
  '<mri_service_id>',
  '<patient_user_id>',
  '<doctor_user_id>',
  '<radiologist_user_id>',
  '<radiologist_user_id>',
  'scan.nii.gz',
  'medical-imaging',
  'hospitals/<hospital_id>/patients/<patient_id>/sessions/<session_id>/source/scan.nii.gz',
  'uploaded',
  'ad-classification'
);
```

## Backend Query Patterns

### Radiologist dashboard

```sql
select
  ss.session_code,
  s.service_key,
  p.full_name as patient_name,
  ss.status,
  ss.created_at
from scan_sessions ss
join services s on s.id = ss.service_id
join app_users p on p.id = ss.patient_id
where ss.radiologist_id = $1
order by ss.created_at desc;
```

### Doctor patient reports

```sql
select
  r.report_type,
  r.report_url,
  ss.session_code,
  s.service_key,
  mp.prediction,
  mp.confidence_score,
  r.generated_at
from reports r
join scan_sessions ss on ss.id = r.scan_session_id
join services s on s.id = ss.service_id
left join model_predictions mp on mp.id = r.model_prediction_id
where ss.doctor_id = $1
order by r.generated_at desc;
```

### Hospital usage by service

```sql
select
  s.service_key,
  count(*) as total_scans,
  count(*) filter (where ss.status = 'completed') as completed_scans,
  count(*) filter (where ss.status = 'processing') as processing_scans
from scan_sessions ss
join services s on s.id = ss.service_id
where ss.hospital_id = $1
group by s.service_key
order by s.service_key;
```

## Future Services

To add a new service later:

`services.service_key` is a `varchar`, not an enum, so adding CT or a future biomarker service does not require a database type migration.

```sql
insert into services (service_key, display_name, description, metadata_schema)
values (
  'CT',
  'CT Brain Analysis',
  'Future CT brain scan analysis service.',
  '{"formats":["DICOM"],"outputs":["slices","heatmaps","report"]}'::jsonb
);
```

Then enable it per hospital using `hospital_service_entitlements`.

## Team Presentation Summary

The database is designed around this principle:

```text
Many hospitals
  -> many users
  -> many services
  -> many scan sessions
  -> many AI analysis runs
  -> many model predictions
  -> many artifacts and reports
```

This is scalable for MRI, EEG, PET, and future AI services.
