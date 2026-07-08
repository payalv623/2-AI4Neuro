-- AI4Neuro unified PostgreSQL schema
-- Target: Supabase PostgreSQL / PostgreSQL 14+

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS citext;

-- ---------- Utility ----------

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ---------- Core enums ----------

DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('super_admin', 'hospital_admin', 'doctor', 'radiologist', 'patient');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE account_status AS ENUM ('pending', 'active', 'suspended', 'inactive');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE scan_status AS ENUM ('draft', 'uploaded', 'queued', 'processing', 'completed', 'failed', 'reviewed', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE analysis_status AS ENUM ('queued', 'running', 'completed', 'failed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE report_type AS ENUM ('patient', 'clinician', 'technical');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE artifact_type AS ENUM (
    'source_scan',
    'preprocessed_file',
    'slice',
    'heatmap',
    'chart',
    'timeseries_plot',
    'psd_plot',
    'similarity_plot',
    'report',
    'other'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ---------- Product owner / tenant layer ----------

CREATE TABLE IF NOT EXISTS hospitals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_code varchar(40) NOT NULL UNIQUE,
  name varchar(180) NOT NULL,
  legal_name varchar(220),
  license_number varchar(120),
  email citext,
  phone varchar(40),
  address text,
  city varchar(100),
  state varchar(100),
  country varchar(100) DEFAULT 'India',
  pincode varchar(20),
  status account_status NOT NULL DEFAULT 'active',
  established_date date,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_hospitals_updated_at ON hospitals;
CREATE TRIGGER trg_hospitals_updated_at
BEFORE UPDATE ON hospitals
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS app_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  primary_hospital_id uuid REFERENCES hospitals(id) ON DELETE SET NULL,
  unique_identifier varchar(80) UNIQUE,
  full_name varchar(180) NOT NULL,
  email citext NOT NULL UNIQUE,
  phone varchar(40),
  date_of_birth date,
  gender varchar(30),
  address text,
  role user_role NOT NULL,
  account_status account_status NOT NULL DEFAULT 'pending',
  email_verified boolean NOT NULL DEFAULT false,
  phone_verified boolean NOT NULL DEFAULT false,
  first_login_required boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT super_admin_hospital_nullable CHECK (
    role <> 'super_admin' OR primary_hospital_id IS NULL
  )
);

CREATE INDEX IF NOT EXISTS idx_app_users_role ON app_users(role);
CREATE INDEX IF NOT EXISTS idx_app_users_primary_hospital ON app_users(primary_hospital_id);
CREATE INDEX IF NOT EXISTS idx_app_users_status ON app_users(account_status);
CREATE UNIQUE INDEX IF NOT EXISTS uniq_single_super_admin
ON app_users (role)
WHERE role = 'super_admin';

DROP TRIGGER IF EXISTS trg_app_users_updated_at ON app_users;
CREATE TRIGGER trg_app_users_updated_at
BEFORE UPDATE ON app_users
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

ALTER TABLE hospitals
ADD COLUMN IF NOT EXISTS created_by_super_admin_id uuid;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'hospitals_created_by_super_admin_fkey'
  ) THEN
    ALTER TABLE hospitals
    ADD CONSTRAINT hospitals_created_by_super_admin_fkey
    FOREIGN KEY (created_by_super_admin_id) REFERENCES app_users(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION enforce_hospital_created_by_super_admin()
RETURNS trigger AS $$
DECLARE
  creator_role user_role;
BEGIN
  -- NULL is allowed for bootstrap/import scripts. Normal app inserts should set this.
  IF NEW.created_by_super_admin_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT role INTO creator_role
  FROM app_users
  WHERE id = NEW.created_by_super_admin_id;

  IF creator_role IS DISTINCT FROM 'super_admin' THEN
    RAISE EXCEPTION 'Only a super_admin can create hospitals';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_hospital_created_by_super_admin ON hospitals;
CREATE TRIGGER trg_hospital_created_by_super_admin
BEFORE INSERT OR UPDATE OF created_by_super_admin_id ON hospitals
FOR EACH ROW EXECUTE FUNCTION enforce_hospital_created_by_super_admin();

CREATE OR REPLACE FUNCTION enforce_app_user_creator_rules()
RETURNS trigger AS $$
DECLARE
  creator_role user_role;
  creator_hospital_id uuid;
BEGIN
  -- NULL is allowed for the first super admin and controlled migration scripts.
  IF NEW.created_by IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT role, primary_hospital_id
  INTO creator_role, creator_hospital_id
  FROM app_users
  WHERE id = NEW.created_by;

  IF creator_role IS NULL THEN
    RAISE EXCEPTION 'created_by user does not exist';
  END IF;

  IF creator_role = 'super_admin' THEN
    RETURN NEW;
  END IF;

  IF creator_role = 'hospital_admin' THEN
    IF NEW.role NOT IN ('doctor', 'radiologist', 'patient') THEN
      RAISE EXCEPTION 'Hospital admins can only create doctors, radiologists, and patients';
    END IF;

    IF NEW.primary_hospital_id IS DISTINCT FROM creator_hospital_id THEN
      RAISE EXCEPTION 'Hospital admins can only create users inside their own hospital';
    END IF;

    RETURN NEW;
  END IF;

  RAISE EXCEPTION 'Only super_admin and hospital_admin users can create users';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_app_user_creator_rules ON app_users;
CREATE TRIGGER trg_app_user_creator_rules
BEFORE INSERT OR UPDATE OF role, primary_hospital_id, created_by ON app_users
FOR EACH ROW EXECUTE FUNCTION enforce_app_user_creator_rules();

CREATE TABLE IF NOT EXISTS user_hospital_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  role user_role NOT NULL,
  is_primary boolean NOT NULL DEFAULT true,
  status account_status NOT NULL DEFAULT 'active',
  created_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (hospital_id, user_id, role)
);

CREATE INDEX IF NOT EXISTS idx_memberships_hospital_role ON user_hospital_memberships(hospital_id, role);
CREATE INDEX IF NOT EXISTS idx_memberships_user ON user_hospital_memberships(user_id);

-- ---------- Reference tables ----------

CREATE TABLE IF NOT EXISTS qualifications (
  id bigserial PRIMARY KEY,
  qualification_name varchar(160) NOT NULL UNIQUE,
  specialization varchar(160)
);

CREATE TABLE IF NOT EXISTS blood_groups (
  id bigserial PRIMARY KEY,
  blood_group varchar(10) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_key varchar(40) NOT NULL UNIQUE,
  display_name varchar(120) NOT NULL,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  metadata_schema jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subscription_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_code varchar(50) NOT NULL UNIQUE,
  name varchar(120) NOT NULL,
  description text,
  monthly_price numeric(12, 2),
  yearly_price numeric(12, 2),
  included_storage_gb integer,
  included_scans_per_month integer,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS hospital_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
  plan_id uuid REFERENCES subscription_plans(id) ON DELETE SET NULL,
  status varchar(30) NOT NULL DEFAULT 'active' CHECK (status IN ('trial', 'active', 'past_due', 'cancelled', 'expired')),
  starts_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz,
  storage_limit_gb integer,
  scan_limit_per_month integer,
  billing_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_hospital_subscriptions_hospital ON hospital_subscriptions(hospital_id);

DROP TRIGGER IF EXISTS trg_hospital_subscriptions_updated_at ON hospital_subscriptions;
CREATE TRIGGER trg_hospital_subscriptions_updated_at
BEFORE UPDATE ON hospital_subscriptions
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS hospital_service_entitlements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
  service_id uuid NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  subscription_id uuid REFERENCES hospital_subscriptions(id) ON DELETE SET NULL,
  status varchar(30) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'locked', 'trial', 'disabled')),
  monthly_scan_limit integer,
  storage_limit_gb integer,
  enabled_at timestamptz,
  expires_at timestamptz,
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (hospital_id, service_id)
);

CREATE INDEX IF NOT EXISTS idx_entitlements_hospital ON hospital_service_entitlements(hospital_id);
CREATE INDEX IF NOT EXISTS idx_entitlements_service ON hospital_service_entitlements(service_id);

-- ---------- Role-specific profiles ----------

CREATE TABLE IF NOT EXISTS hospital_admin_profiles (
  user_id uuid PRIMARY KEY REFERENCES app_users(id) ON DELETE CASCADE,
  hospital_id uuid NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
  admin_code varchar(80) UNIQUE,
  employee_id varchar(80),
  department varchar(120),
  permissions jsonb NOT NULL DEFAULT '{"manage_doctors": true, "manage_radiologists": true, "manage_patients": true, "view_all_reports": true}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_hospital_admin_profiles_updated_at ON hospital_admin_profiles;
CREATE TRIGGER trg_hospital_admin_profiles_updated_at
BEFORE UPDATE ON hospital_admin_profiles
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS doctor_profiles (
  user_id uuid PRIMARY KEY REFERENCES app_users(id) ON DELETE CASCADE,
  hospital_id uuid NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
  doctor_code varchar(80) UNIQUE,
  medical_license varchar(120) NOT NULL,
  qualification_id bigint REFERENCES qualifications(id) ON DELETE SET NULL,
  specialization varchar(160),
  experience_years integer CHECK (experience_years IS NULL OR experience_years >= 0),
  consultation_fee numeric(12, 2),
  verification_status verification_status NOT NULL DEFAULT 'pending',
  verified_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  verified_at timestamptz,
  rejection_reason text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_doctor_profiles_hospital ON doctor_profiles(hospital_id);

DROP TRIGGER IF EXISTS trg_doctor_profiles_updated_at ON doctor_profiles;
CREATE TRIGGER trg_doctor_profiles_updated_at
BEFORE UPDATE ON doctor_profiles
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS radiologist_profiles (
  user_id uuid PRIMARY KEY REFERENCES app_users(id) ON DELETE CASCADE,
  hospital_id uuid NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
  radiologist_code varchar(80) UNIQUE,
  radiologist_license varchar(120) NOT NULL,
  qualification_id bigint REFERENCES qualifications(id) ON DELETE SET NULL,
  imaging_expertise text,
  certifications text,
  experience_years integer CHECK (experience_years IS NULL OR experience_years >= 0),
  verification_status verification_status NOT NULL DEFAULT 'pending',
  verified_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  verified_at timestamptz,
  rejection_reason text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_radiologist_profiles_hospital ON radiologist_profiles(hospital_id);

DROP TRIGGER IF EXISTS trg_radiologist_profiles_updated_at ON radiologist_profiles;
CREATE TRIGGER trg_radiologist_profiles_updated_at
BEFORE UPDATE ON radiologist_profiles
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS patient_profiles (
  user_id uuid PRIMARY KEY REFERENCES app_users(id) ON DELETE CASCADE,
  hospital_id uuid NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
  patient_code varchar(80) UNIQUE,
  blood_group_id bigint REFERENCES blood_groups(id) ON DELETE SET NULL,
  age integer CHECK (age IS NULL OR age >= 0),
  emergency_contact_name varchar(180),
  emergency_contact_phone varchar(40),
  emergency_contact_relation varchar(80),
  medical_history text,
  current_medications text,
  allergies text,
  verification_status verification_status NOT NULL DEFAULT 'pending',
  verified_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  verified_at timestamptz,
  prescription_url text,
  prescription_uploaded_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_patient_profiles_hospital ON patient_profiles(hospital_id);

DROP TRIGGER IF EXISTS trg_patient_profiles_updated_at ON patient_profiles;
CREATE TRIGGER trg_patient_profiles_updated_at
BEFORE UPDATE ON patient_profiles
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS doctor_patient_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
  doctor_id uuid NOT NULL REFERENCES doctor_profiles(user_id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES patient_profiles(user_id) ON DELETE CASCADE,
  assigned_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  status varchar(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'terminated')),
  notes text,
  assigned_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (hospital_id, doctor_id, patient_id)
);

CREATE INDEX IF NOT EXISTS idx_assignments_doctor ON doctor_patient_assignments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_assignments_patient ON doctor_patient_assignments(patient_id);

DROP TRIGGER IF EXISTS trg_doctor_patient_assignments_updated_at ON doctor_patient_assignments;
CREATE TRIGGER trg_doctor_patient_assignments_updated_at
BEFORE UPDATE ON doctor_patient_assignments
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------- Scan/session layer ----------

CREATE TABLE IF NOT EXISTS scan_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_code varchar(80) NOT NULL UNIQUE,
  hospital_id uuid NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
  service_id uuid NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  patient_id uuid NOT NULL REFERENCES patient_profiles(user_id) ON DELETE RESTRICT,
  doctor_id uuid REFERENCES doctor_profiles(user_id) ON DELETE SET NULL,
  radiologist_id uuid REFERENCES radiologist_profiles(user_id) ON DELETE SET NULL,
  uploaded_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  status scan_status NOT NULL DEFAULT 'uploaded',
  analysis_type varchar(80),
  source_filename text,
  source_storage_bucket varchar(120),
  source_storage_path text,
  scan_date timestamptz NOT NULL DEFAULT now(),
  scanner_manufacturer varchar(160),
  scanner_model varchar(160),
  scanner_field_strength varchar(80),
  sequence_type varchar(120),
  session_duration_seconds integer,
  sampling_rate integer,
  electrodes_used jsonb,
  scan_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  notes text,
  failure_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_scan_sessions_hospital ON scan_sessions(hospital_id);
CREATE INDEX IF NOT EXISTS idx_scan_sessions_service ON scan_sessions(service_id);
CREATE INDEX IF NOT EXISTS idx_scan_sessions_patient ON scan_sessions(patient_id);
CREATE INDEX IF NOT EXISTS idx_scan_sessions_doctor ON scan_sessions(doctor_id);
CREATE INDEX IF NOT EXISTS idx_scan_sessions_radiologist ON scan_sessions(radiologist_id);
CREATE INDEX IF NOT EXISTS idx_scan_sessions_status ON scan_sessions(status);
CREATE INDEX IF NOT EXISTS idx_scan_sessions_scan_date ON scan_sessions(scan_date DESC);

DROP TRIGGER IF EXISTS trg_scan_sessions_updated_at ON scan_sessions;
CREATE TRIGGER trg_scan_sessions_updated_at
BEFORE UPDATE ON scan_sessions
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS model_registry (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid REFERENCES services(id) ON DELETE SET NULL,
  model_key varchar(120) NOT NULL,
  display_name varchar(180) NOT NULL,
  version varchar(80) NOT NULL,
  framework varchar(80),
  checkpoint_uri text,
  input_type varchar(80),
  class_labels jsonb NOT NULL DEFAULT '[]'::jsonb,
  preprocessing_version varchar(80),
  is_active boolean NOT NULL DEFAULT true,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (model_key, version)
);

CREATE INDEX IF NOT EXISTS idx_model_registry_service ON model_registry(service_id);

CREATE TABLE IF NOT EXISTS analysis_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_session_id uuid NOT NULL REFERENCES scan_sessions(id) ON DELETE CASCADE,
  requested_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
  status analysis_status NOT NULL DEFAULT 'queued',
  requested_model_ids uuid[] DEFAULT ARRAY[]::uuid[],
  pipeline_key varchar(120),
  started_at timestamptz,
  completed_at timestamptz,
  error_message text,
  runtime_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_analysis_runs_session ON analysis_runs(scan_session_id);
CREATE INDEX IF NOT EXISTS idx_analysis_runs_status ON analysis_runs(status);

DROP TRIGGER IF EXISTS trg_analysis_runs_updated_at ON analysis_runs;
CREATE TRIGGER trg_analysis_runs_updated_at
BEFORE UPDATE ON analysis_runs
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS model_predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_run_id uuid NOT NULL REFERENCES analysis_runs(id) ON DELETE CASCADE,
  scan_session_id uuid NOT NULL REFERENCES scan_sessions(id) ON DELETE CASCADE,
  model_id uuid REFERENCES model_registry(id) ON DELETE SET NULL,
  prediction varchar(120),
  confidence_score numeric(6, 5) CHECK (confidence_score IS NULL OR (confidence_score >= 0 AND confidence_score <= 1)),
  probabilities jsonb NOT NULL DEFAULT '{}'::jsonb,
  measurements jsonb NOT NULL DEFAULT '{}'::jsonb,
  raw_output jsonb NOT NULL DEFAULT '{}'::jsonb,
  processing_time_ms integer,
  status analysis_status NOT NULL DEFAULT 'completed',
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_model_predictions_run ON model_predictions(analysis_run_id);
CREATE INDEX IF NOT EXISTS idx_model_predictions_session ON model_predictions(scan_session_id);
CREATE INDEX IF NOT EXISTS idx_model_predictions_model ON model_predictions(model_id);

CREATE TABLE IF NOT EXISTS analysis_artifacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_session_id uuid NOT NULL REFERENCES scan_sessions(id) ON DELETE CASCADE,
  analysis_run_id uuid REFERENCES analysis_runs(id) ON DELETE CASCADE,
  model_prediction_id uuid REFERENCES model_predictions(id) ON DELETE CASCADE,
  artifact_type artifact_type NOT NULL,
  storage_bucket varchar(120) NOT NULL,
  storage_path text NOT NULL,
  public_url text,
  mime_type varchar(120),
  file_size_bytes bigint,
  plane varchar(40),
  slice_index integer,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (storage_bucket, storage_path)
);

CREATE INDEX IF NOT EXISTS idx_artifacts_session ON analysis_artifacts(scan_session_id);
CREATE INDEX IF NOT EXISTS idx_artifacts_run ON analysis_artifacts(analysis_run_id);
CREATE INDEX IF NOT EXISTS idx_artifacts_type ON analysis_artifacts(artifact_type);

CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_session_id uuid NOT NULL REFERENCES scan_sessions(id) ON DELETE CASCADE,
  analysis_run_id uuid REFERENCES analysis_runs(id) ON DELETE SET NULL,
  model_prediction_id uuid REFERENCES model_predictions(id) ON DELETE SET NULL,
  report_type report_type NOT NULL,
  title varchar(220),
  report_artifact_id uuid REFERENCES analysis_artifacts(id) ON DELETE SET NULL,
  report_url text,
  generated_for_user_id uuid REFERENCES app_users(id) ON DELETE SET NULL,
  generated_by_user_id uuid REFERENCES app_users(id) ON DELETE SET NULL,
  technical_notes text,
  is_accessible boolean NOT NULL DEFAULT true,
  access_expires_at timestamptz,
  generated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reports_session ON reports(scan_session_id);
CREATE INDEX IF NOT EXISTS idx_reports_type ON reports(report_type);
CREATE INDEX IF NOT EXISTS idx_reports_generated_for ON reports(generated_for_user_id);

-- ---------- Notifications and audit ----------

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  title varchar(180) NOT NULL,
  message text NOT NULL,
  type varchar(60) NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  related_resource_type varchar(80),
  related_resource_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, is_read);

CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid REFERENCES app_users(id) ON DELETE SET NULL,
  target_user_id uuid REFERENCES app_users(id) ON DELETE SET NULL,
  hospital_id uuid REFERENCES hospitals(id) ON DELETE SET NULL,
  action varchar(120) NOT NULL,
  resource_type varchar(80),
  resource_id uuid,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  ip_address inet,
  user_agent text,
  success boolean NOT NULL DEFAULT true,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_actor ON audit_logs(actor_user_id);
CREATE INDEX IF NOT EXISTS idx_audit_hospital ON audit_logs(hospital_id);
CREATE INDEX IF NOT EXISTS idx_audit_resource ON audit_logs(resource_type, resource_id);

-- ---------- Soft deletes ----------

-- Use deleted_at for reversible deletes and tenant-safe filtering.
-- Audit logs are intentionally append-only and do not get deleted_at.
ALTER TABLE hospitals ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE app_users ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE user_hospital_memberships ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE qualifications ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE blood_groups ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE services ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE subscription_plans ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE hospital_subscriptions ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE hospital_service_entitlements ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE hospital_admin_profiles ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE doctor_profiles ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE radiologist_profiles ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE patient_profiles ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE doctor_patient_assignments ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE scan_sessions ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE model_registry ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE analysis_runs ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE model_predictions ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE analysis_artifacts ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

CREATE INDEX IF NOT EXISTS idx_hospitals_deleted_at ON hospitals(deleted_at);
CREATE INDEX IF NOT EXISTS idx_app_users_deleted_at ON app_users(deleted_at);
CREATE INDEX IF NOT EXISTS idx_memberships_deleted_at ON user_hospital_memberships(deleted_at);
CREATE INDEX IF NOT EXISTS idx_services_deleted_at ON services(deleted_at);
CREATE INDEX IF NOT EXISTS idx_hospital_subscriptions_deleted_at ON hospital_subscriptions(deleted_at);
CREATE INDEX IF NOT EXISTS idx_entitlements_deleted_at ON hospital_service_entitlements(deleted_at);
CREATE INDEX IF NOT EXISTS idx_doctor_profiles_deleted_at ON doctor_profiles(deleted_at);
CREATE INDEX IF NOT EXISTS idx_radiologist_profiles_deleted_at ON radiologist_profiles(deleted_at);
CREATE INDEX IF NOT EXISTS idx_patient_profiles_deleted_at ON patient_profiles(deleted_at);
CREATE INDEX IF NOT EXISTS idx_assignments_deleted_at ON doctor_patient_assignments(deleted_at);
CREATE INDEX IF NOT EXISTS idx_scan_sessions_deleted_at ON scan_sessions(deleted_at);
CREATE INDEX IF NOT EXISTS idx_analysis_runs_deleted_at ON analysis_runs(deleted_at);
CREATE INDEX IF NOT EXISTS idx_model_predictions_deleted_at ON model_predictions(deleted_at);
CREATE INDEX IF NOT EXISTS idx_artifacts_deleted_at ON analysis_artifacts(deleted_at);
CREATE INDEX IF NOT EXISTS idx_reports_deleted_at ON reports(deleted_at);
CREATE INDEX IF NOT EXISTS idx_notifications_deleted_at ON notifications(deleted_at);

-- ---------- Supabase RLS policies ----------

-- This block is conditional. It creates RLS policies when Supabase Auth is present.
-- In plain PostgreSQL, auth.uid() does not exist, so the block is skipped.
DO $$
BEGIN
  IF to_regprocedure('auth.uid()') IS NULL THEN
    RAISE NOTICE 'Skipping Supabase RLS policies because auth.uid() is not available.';
    RETURN;
  END IF;

  EXECUTE $fn$
    CREATE OR REPLACE FUNCTION public.current_app_user_role()
    RETURNS user_role
    LANGUAGE sql
    STABLE
    SECURITY DEFINER
    SET search_path = public, auth
    AS $body$
      SELECT role
      FROM public.app_users
      WHERE id = auth.uid()
        AND deleted_at IS NULL
      LIMIT 1
    $body$;
  $fn$;

  EXECUTE $fn$
    CREATE OR REPLACE FUNCTION public.current_app_user_hospital_id()
    RETURNS uuid
    LANGUAGE sql
    STABLE
    SECURITY DEFINER
    SET search_path = public, auth
    AS $body$
      SELECT primary_hospital_id
      FROM public.app_users
      WHERE id = auth.uid()
        AND deleted_at IS NULL
      LIMIT 1
    $body$;
  $fn$;

  EXECUTE $fn$
    CREATE OR REPLACE FUNCTION public.current_app_user_can_access_hospital(_hospital_id uuid)
    RETURNS boolean
    LANGUAGE sql
    STABLE
    SECURITY DEFINER
    SET search_path = public, auth
    AS $body$
      SELECT COALESCE(
        EXISTS (
          SELECT 1
          FROM public.app_users u
          WHERE u.id = auth.uid()
            AND u.deleted_at IS NULL
            AND u.account_status = 'active'
            AND (
              u.role = 'super_admin'
              OR u.primary_hospital_id = _hospital_id
            )
        )
        OR EXISTS (
          SELECT 1
          FROM public.user_hospital_memberships m
          WHERE m.user_id = auth.uid()
            AND m.hospital_id = _hospital_id
            AND m.status = 'active'
            AND m.deleted_at IS NULL
        ),
        false
      )
    $body$;
  $fn$;

  EXECUTE $fn$
    CREATE OR REPLACE FUNCTION public.current_app_user_can_access_scan(_scan_session_id uuid)
    RETURNS boolean
    LANGUAGE sql
    STABLE
    SECURITY DEFINER
    SET search_path = public, auth
    AS $body$
      SELECT COALESCE(
        EXISTS (
          SELECT 1
          FROM public.scan_sessions ss
          LEFT JOIN public.doctor_patient_assignments dpa
            ON dpa.hospital_id = ss.hospital_id
           AND dpa.patient_id = ss.patient_id
           AND dpa.doctor_id = auth.uid()
           AND dpa.status = 'active'
           AND dpa.deleted_at IS NULL
          WHERE ss.id = _scan_session_id
            AND ss.deleted_at IS NULL
            AND (
              public.current_app_user_role() = 'super_admin'
              OR (
                public.current_app_user_role() = 'hospital_admin'
                AND public.current_app_user_can_access_hospital(ss.hospital_id)
              )
              OR ss.patient_id = auth.uid()
              OR ss.doctor_id = auth.uid()
              OR ss.radiologist_id = auth.uid()
              OR ss.uploaded_by = auth.uid()
              OR dpa.id IS NOT NULL
            )
        ),
        false
      )
    $body$;
  $fn$;

  EXECUTE 'ALTER TABLE hospitals ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE app_users ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE user_hospital_memberships ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE qualifications ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE blood_groups ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE services ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE hospital_subscriptions ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE hospital_service_entitlements ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE hospital_admin_profiles ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE doctor_profiles ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE radiologist_profiles ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE patient_profiles ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE doctor_patient_assignments ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE scan_sessions ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE model_registry ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE analysis_runs ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE model_predictions ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE analysis_artifacts ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE reports ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE notifications ENABLE ROW LEVEL SECURITY';
  EXECUTE 'ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY';

  EXECUTE 'DROP POLICY IF EXISTS hospitals_select_policy ON hospitals';
  EXECUTE $policy$
    CREATE POLICY hospitals_select_policy ON hospitals
    FOR SELECT USING (
      deleted_at IS NULL
      AND public.current_app_user_can_access_hospital(id)
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS hospitals_insert_policy ON hospitals';
  EXECUTE $policy$
    CREATE POLICY hospitals_insert_policy ON hospitals
    FOR INSERT WITH CHECK (public.current_app_user_role() = 'super_admin')
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS hospitals_update_policy ON hospitals';
  EXECUTE $policy$
    CREATE POLICY hospitals_update_policy ON hospitals
    FOR UPDATE USING (public.current_app_user_role() = 'super_admin')
    WITH CHECK (public.current_app_user_role() = 'super_admin')
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS app_users_select_policy ON app_users';
  EXECUTE $policy$
    CREATE POLICY app_users_select_policy ON app_users
    FOR SELECT USING (
      deleted_at IS NULL
      AND (
        id = auth.uid()
        OR public.current_app_user_role() = 'super_admin'
        OR (
          public.current_app_user_role() = 'hospital_admin'
          AND primary_hospital_id = public.current_app_user_hospital_id()
        )
      )
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS app_users_insert_policy ON app_users';
  EXECUTE $policy$
    CREATE POLICY app_users_insert_policy ON app_users
    FOR INSERT WITH CHECK (
      public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND role IN ('doctor', 'radiologist', 'patient')
        AND primary_hospital_id = public.current_app_user_hospital_id()
      )
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS app_users_update_policy ON app_users';
  EXECUTE $policy$
    CREATE POLICY app_users_update_policy ON app_users
    FOR UPDATE USING (
      id = auth.uid()
      OR public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND role IN ('doctor', 'radiologist', 'patient')
        AND primary_hospital_id = public.current_app_user_hospital_id()
      )
    )
    WITH CHECK (
      id = auth.uid()
      OR public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND role IN ('doctor', 'radiologist', 'patient')
        AND primary_hospital_id = public.current_app_user_hospital_id()
      )
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS memberships_select_policy ON user_hospital_memberships';
  EXECUTE $policy$
    CREATE POLICY memberships_select_policy ON user_hospital_memberships
    FOR SELECT USING (
      deleted_at IS NULL
      AND (user_id = auth.uid() OR public.current_app_user_can_access_hospital(hospital_id))
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS memberships_write_policy ON user_hospital_memberships';
  EXECUTE 'DROP POLICY IF EXISTS memberships_insert_policy ON user_hospital_memberships';
  EXECUTE 'DROP POLICY IF EXISTS memberships_update_policy ON user_hospital_memberships';
  EXECUTE $policy$
    CREATE POLICY memberships_insert_policy ON user_hospital_memberships
    FOR INSERT WITH CHECK (
      public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND hospital_id = public.current_app_user_hospital_id()
      )
    )
  $policy$;
  EXECUTE $policy$
    CREATE POLICY memberships_update_policy ON user_hospital_memberships
    FOR UPDATE USING (
      public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND hospital_id = public.current_app_user_hospital_id()
      )
    )
    WITH CHECK (
      public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND hospital_id = public.current_app_user_hospital_id()
      )
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS qualifications_read_policy ON qualifications';
  EXECUTE 'CREATE POLICY qualifications_read_policy ON qualifications FOR SELECT USING (deleted_at IS NULL)';
  EXECUTE 'DROP POLICY IF EXISTS blood_groups_read_policy ON blood_groups';
  EXECUTE 'CREATE POLICY blood_groups_read_policy ON blood_groups FOR SELECT USING (deleted_at IS NULL)';
  EXECUTE 'DROP POLICY IF EXISTS services_read_policy ON services';
  EXECUTE 'CREATE POLICY services_read_policy ON services FOR SELECT USING (deleted_at IS NULL AND is_active = true)';
  EXECUTE 'DROP POLICY IF EXISTS subscription_plans_read_policy ON subscription_plans';
  EXECUTE 'CREATE POLICY subscription_plans_read_policy ON subscription_plans FOR SELECT USING (deleted_at IS NULL AND is_active = true)';

  EXECUTE 'DROP POLICY IF EXISTS platform_reference_write_policy ON services';
  EXECUTE 'DROP POLICY IF EXISTS services_insert_policy ON services';
  EXECUTE 'DROP POLICY IF EXISTS services_update_policy ON services';
  EXECUTE 'CREATE POLICY services_insert_policy ON services FOR INSERT WITH CHECK (public.current_app_user_role() = ''super_admin'')';
  EXECUTE 'CREATE POLICY services_update_policy ON services FOR UPDATE USING (public.current_app_user_role() = ''super_admin'') WITH CHECK (public.current_app_user_role() = ''super_admin'')';
  EXECUTE 'DROP POLICY IF EXISTS subscription_plans_write_policy ON subscription_plans';
  EXECUTE 'DROP POLICY IF EXISTS subscription_plans_insert_policy ON subscription_plans';
  EXECUTE 'DROP POLICY IF EXISTS subscription_plans_update_policy ON subscription_plans';
  EXECUTE 'CREATE POLICY subscription_plans_insert_policy ON subscription_plans FOR INSERT WITH CHECK (public.current_app_user_role() = ''super_admin'')';
  EXECUTE 'CREATE POLICY subscription_plans_update_policy ON subscription_plans FOR UPDATE USING (public.current_app_user_role() = ''super_admin'') WITH CHECK (public.current_app_user_role() = ''super_admin'')';

  EXECUTE 'DROP POLICY IF EXISTS hospital_subscriptions_select_policy ON hospital_subscriptions';
  EXECUTE 'CREATE POLICY hospital_subscriptions_select_policy ON hospital_subscriptions FOR SELECT USING (deleted_at IS NULL AND public.current_app_user_can_access_hospital(hospital_id))';
  EXECUTE 'DROP POLICY IF EXISTS hospital_subscriptions_write_policy ON hospital_subscriptions';
  EXECUTE 'DROP POLICY IF EXISTS hospital_subscriptions_insert_policy ON hospital_subscriptions';
  EXECUTE 'DROP POLICY IF EXISTS hospital_subscriptions_update_policy ON hospital_subscriptions';
  EXECUTE 'CREATE POLICY hospital_subscriptions_insert_policy ON hospital_subscriptions FOR INSERT WITH CHECK (public.current_app_user_role() = ''super_admin'')';
  EXECUTE 'CREATE POLICY hospital_subscriptions_update_policy ON hospital_subscriptions FOR UPDATE USING (public.current_app_user_role() = ''super_admin'') WITH CHECK (public.current_app_user_role() = ''super_admin'')';

  EXECUTE 'DROP POLICY IF EXISTS entitlements_select_policy ON hospital_service_entitlements';
  EXECUTE 'CREATE POLICY entitlements_select_policy ON hospital_service_entitlements FOR SELECT USING (deleted_at IS NULL AND public.current_app_user_can_access_hospital(hospital_id))';
  EXECUTE 'DROP POLICY IF EXISTS entitlements_write_policy ON hospital_service_entitlements';
  EXECUTE 'DROP POLICY IF EXISTS entitlements_insert_policy ON hospital_service_entitlements';
  EXECUTE 'DROP POLICY IF EXISTS entitlements_update_policy ON hospital_service_entitlements';
  EXECUTE 'CREATE POLICY entitlements_insert_policy ON hospital_service_entitlements FOR INSERT WITH CHECK (public.current_app_user_role() = ''super_admin'')';
  EXECUTE 'CREATE POLICY entitlements_update_policy ON hospital_service_entitlements FOR UPDATE USING (public.current_app_user_role() = ''super_admin'') WITH CHECK (public.current_app_user_role() = ''super_admin'')';

  EXECUTE 'DROP POLICY IF EXISTS hospital_admin_profiles_select_policy ON hospital_admin_profiles';
  EXECUTE $policy$
    CREATE POLICY hospital_admin_profiles_select_policy ON hospital_admin_profiles
    FOR SELECT USING (
      deleted_at IS NULL
      AND (
        user_id = auth.uid()
        OR public.current_app_user_role() = 'super_admin'
        OR (
          public.current_app_user_role() = 'hospital_admin'
          AND hospital_id = public.current_app_user_hospital_id()
        )
      )
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS hospital_admin_profiles_write_policy ON hospital_admin_profiles';
  EXECUTE 'DROP POLICY IF EXISTS hospital_admin_profiles_insert_policy ON hospital_admin_profiles';
  EXECUTE 'DROP POLICY IF EXISTS hospital_admin_profiles_update_policy ON hospital_admin_profiles';
  EXECUTE $policy$
    CREATE POLICY hospital_admin_profiles_insert_policy ON hospital_admin_profiles
    FOR INSERT WITH CHECK (public.current_app_user_role() = 'super_admin')
  $policy$;
  EXECUTE $policy$
    CREATE POLICY hospital_admin_profiles_update_policy ON hospital_admin_profiles
    FOR UPDATE USING (
      user_id = auth.uid()
      OR public.current_app_user_role() = 'super_admin'
    )
    WITH CHECK (
      user_id = auth.uid()
      OR public.current_app_user_role() = 'super_admin'
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS doctor_profiles_select_policy ON doctor_profiles';
  EXECUTE $policy$
    CREATE POLICY doctor_profiles_select_policy ON doctor_profiles
    FOR SELECT USING (
      deleted_at IS NULL
      AND (
        user_id = auth.uid()
        OR public.current_app_user_role() = 'super_admin'
        OR (
          public.current_app_user_role() = 'hospital_admin'
          AND hospital_id = public.current_app_user_hospital_id()
        )
      )
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS doctor_profiles_write_policy ON doctor_profiles';
  EXECUTE 'DROP POLICY IF EXISTS doctor_profiles_insert_policy ON doctor_profiles';
  EXECUTE 'DROP POLICY IF EXISTS doctor_profiles_update_policy ON doctor_profiles';
  EXECUTE $policy$
    CREATE POLICY doctor_profiles_insert_policy ON doctor_profiles
    FOR INSERT WITH CHECK (
      public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND hospital_id = public.current_app_user_hospital_id()
      )
    )
  $policy$;
  EXECUTE $policy$
    CREATE POLICY doctor_profiles_update_policy ON doctor_profiles
    FOR UPDATE USING (
      user_id = auth.uid()
      OR public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND hospital_id = public.current_app_user_hospital_id()
      )
    )
    WITH CHECK (
      user_id = auth.uid()
      OR public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND hospital_id = public.current_app_user_hospital_id()
      )
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS radiologist_profiles_select_policy ON radiologist_profiles';
  EXECUTE $policy$
    CREATE POLICY radiologist_profiles_select_policy ON radiologist_profiles
    FOR SELECT USING (
      deleted_at IS NULL
      AND (
        user_id = auth.uid()
        OR public.current_app_user_role() = 'super_admin'
        OR (
          public.current_app_user_role() = 'hospital_admin'
          AND hospital_id = public.current_app_user_hospital_id()
        )
      )
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS radiologist_profiles_write_policy ON radiologist_profiles';
  EXECUTE 'DROP POLICY IF EXISTS radiologist_profiles_insert_policy ON radiologist_profiles';
  EXECUTE 'DROP POLICY IF EXISTS radiologist_profiles_update_policy ON radiologist_profiles';
  EXECUTE $policy$
    CREATE POLICY radiologist_profiles_insert_policy ON radiologist_profiles
    FOR INSERT WITH CHECK (
      public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND hospital_id = public.current_app_user_hospital_id()
      )
    )
  $policy$;
  EXECUTE $policy$
    CREATE POLICY radiologist_profiles_update_policy ON radiologist_profiles
    FOR UPDATE USING (
      user_id = auth.uid()
      OR public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND hospital_id = public.current_app_user_hospital_id()
      )
    )
    WITH CHECK (
      user_id = auth.uid()
      OR public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND hospital_id = public.current_app_user_hospital_id()
      )
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS patient_profiles_select_policy ON patient_profiles';
  EXECUTE $policy$
    CREATE POLICY patient_profiles_select_policy ON patient_profiles
    FOR SELECT USING (
      deleted_at IS NULL
      AND (
        user_id = auth.uid()
        OR public.current_app_user_role() = 'super_admin'
        OR (
          public.current_app_user_role() = 'hospital_admin'
          AND hospital_id = public.current_app_user_hospital_id()
        )
        OR EXISTS (
          SELECT 1
          FROM doctor_patient_assignments dpa
          WHERE dpa.patient_id = patient_profiles.user_id
            AND dpa.doctor_id = auth.uid()
            AND dpa.status = 'active'
            AND dpa.deleted_at IS NULL
        )
        OR EXISTS (
          SELECT 1
          FROM scan_sessions ss
          WHERE ss.patient_id = patient_profiles.user_id
            AND ss.deleted_at IS NULL
            AND (ss.radiologist_id = auth.uid() OR ss.uploaded_by = auth.uid())
        )
      )
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS patient_profiles_write_policy ON patient_profiles';
  EXECUTE 'DROP POLICY IF EXISTS patient_profiles_insert_policy ON patient_profiles';
  EXECUTE 'DROP POLICY IF EXISTS patient_profiles_update_policy ON patient_profiles';
  EXECUTE $policy$
    CREATE POLICY patient_profiles_insert_policy ON patient_profiles
    FOR INSERT WITH CHECK (
      public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND hospital_id = public.current_app_user_hospital_id()
      )
    )
  $policy$;
  EXECUTE $policy$
    CREATE POLICY patient_profiles_update_policy ON patient_profiles
    FOR UPDATE USING (
      user_id = auth.uid()
      OR public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND hospital_id = public.current_app_user_hospital_id()
      )
    )
    WITH CHECK (
      user_id = auth.uid()
      OR public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND hospital_id = public.current_app_user_hospital_id()
      )
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS assignments_select_policy ON doctor_patient_assignments';
  EXECUTE $policy$
    CREATE POLICY assignments_select_policy ON doctor_patient_assignments
    FOR SELECT USING (
      deleted_at IS NULL
      AND (
        doctor_id = auth.uid()
        OR patient_id = auth.uid()
        OR public.current_app_user_role() = 'super_admin'
        OR (
          public.current_app_user_role() = 'hospital_admin'
          AND hospital_id = public.current_app_user_hospital_id()
        )
      )
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS assignments_write_policy ON doctor_patient_assignments';
  EXECUTE 'DROP POLICY IF EXISTS assignments_insert_policy ON doctor_patient_assignments';
  EXECUTE 'DROP POLICY IF EXISTS assignments_update_policy ON doctor_patient_assignments';
  EXECUTE $policy$
    CREATE POLICY assignments_insert_policy ON doctor_patient_assignments
    FOR INSERT WITH CHECK (
      public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND hospital_id = public.current_app_user_hospital_id()
      )
    )
  $policy$;
  EXECUTE $policy$
    CREATE POLICY assignments_update_policy ON doctor_patient_assignments
    FOR UPDATE USING (
      public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND hospital_id = public.current_app_user_hospital_id()
      )
    )
    WITH CHECK (
      public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND hospital_id = public.current_app_user_hospital_id()
      )
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS scan_sessions_select_policy ON scan_sessions';
  EXECUTE 'CREATE POLICY scan_sessions_select_policy ON scan_sessions FOR SELECT USING (deleted_at IS NULL AND public.current_app_user_can_access_scan(id))';
  EXECUTE 'DROP POLICY IF EXISTS scan_sessions_write_policy ON scan_sessions';
  EXECUTE 'DROP POLICY IF EXISTS scan_sessions_insert_policy ON scan_sessions';
  EXECUTE 'DROP POLICY IF EXISTS scan_sessions_update_policy ON scan_sessions';
  EXECUTE $policy$
    CREATE POLICY scan_sessions_insert_policy ON scan_sessions
    FOR INSERT WITH CHECK (
      public.current_app_user_role() IN ('super_admin', 'hospital_admin', 'doctor', 'radiologist')
      AND public.current_app_user_can_access_hospital(hospital_id)
    )
  $policy$;
  EXECUTE $policy$
    CREATE POLICY scan_sessions_update_policy ON scan_sessions
    FOR UPDATE USING (
      public.current_app_user_role() IN ('super_admin', 'hospital_admin', 'doctor', 'radiologist')
      AND public.current_app_user_can_access_hospital(hospital_id)
    )
    WITH CHECK (
      public.current_app_user_role() IN ('super_admin', 'hospital_admin', 'doctor', 'radiologist')
      AND public.current_app_user_can_access_hospital(hospital_id)
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS model_registry_select_policy ON model_registry';
  EXECUTE 'CREATE POLICY model_registry_select_policy ON model_registry FOR SELECT USING (deleted_at IS NULL AND is_active = true)';
  EXECUTE 'DROP POLICY IF EXISTS model_registry_write_policy ON model_registry';
  EXECUTE 'DROP POLICY IF EXISTS model_registry_insert_policy ON model_registry';
  EXECUTE 'DROP POLICY IF EXISTS model_registry_update_policy ON model_registry';
  EXECUTE 'CREATE POLICY model_registry_insert_policy ON model_registry FOR INSERT WITH CHECK (public.current_app_user_role() = ''super_admin'')';
  EXECUTE 'CREATE POLICY model_registry_update_policy ON model_registry FOR UPDATE USING (public.current_app_user_role() = ''super_admin'') WITH CHECK (public.current_app_user_role() = ''super_admin'')';

  EXECUTE 'DROP POLICY IF EXISTS analysis_runs_select_policy ON analysis_runs';
  EXECUTE 'CREATE POLICY analysis_runs_select_policy ON analysis_runs FOR SELECT USING (deleted_at IS NULL AND public.current_app_user_can_access_scan(scan_session_id))';
  EXECUTE 'DROP POLICY IF EXISTS analysis_runs_write_policy ON analysis_runs';
  EXECUTE 'DROP POLICY IF EXISTS analysis_runs_insert_policy ON analysis_runs';
  EXECUTE 'DROP POLICY IF EXISTS analysis_runs_update_policy ON analysis_runs';
  EXECUTE $policy$
    CREATE POLICY analysis_runs_insert_policy ON analysis_runs
    FOR INSERT WITH CHECK (
      public.current_app_user_role() IN ('super_admin', 'hospital_admin', 'doctor', 'radiologist')
      AND public.current_app_user_can_access_scan(scan_session_id)
    )
  $policy$;
  EXECUTE $policy$
    CREATE POLICY analysis_runs_update_policy ON analysis_runs
    FOR UPDATE USING (
      public.current_app_user_role() IN ('super_admin', 'hospital_admin', 'doctor', 'radiologist')
      AND public.current_app_user_can_access_scan(scan_session_id)
    )
    WITH CHECK (
      public.current_app_user_role() IN ('super_admin', 'hospital_admin', 'doctor', 'radiologist')
      AND public.current_app_user_can_access_scan(scan_session_id)
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS model_predictions_select_policy ON model_predictions';
  EXECUTE 'CREATE POLICY model_predictions_select_policy ON model_predictions FOR SELECT USING (deleted_at IS NULL AND public.current_app_user_can_access_scan(scan_session_id))';
  EXECUTE 'DROP POLICY IF EXISTS model_predictions_write_policy ON model_predictions';
  EXECUTE 'DROP POLICY IF EXISTS model_predictions_insert_policy ON model_predictions';
  EXECUTE 'DROP POLICY IF EXISTS model_predictions_update_policy ON model_predictions';
  EXECUTE 'CREATE POLICY model_predictions_insert_policy ON model_predictions FOR INSERT WITH CHECK (public.current_app_user_role() IN (''super_admin'', ''hospital_admin'', ''doctor'', ''radiologist'') AND public.current_app_user_can_access_scan(scan_session_id))';
  EXECUTE 'CREATE POLICY model_predictions_update_policy ON model_predictions FOR UPDATE USING (public.current_app_user_role() IN (''super_admin'', ''hospital_admin'', ''doctor'', ''radiologist'') AND public.current_app_user_can_access_scan(scan_session_id)) WITH CHECK (public.current_app_user_role() IN (''super_admin'', ''hospital_admin'', ''doctor'', ''radiologist'') AND public.current_app_user_can_access_scan(scan_session_id))';

  EXECUTE 'DROP POLICY IF EXISTS analysis_artifacts_select_policy ON analysis_artifacts';
  EXECUTE 'CREATE POLICY analysis_artifacts_select_policy ON analysis_artifacts FOR SELECT USING (deleted_at IS NULL AND public.current_app_user_can_access_scan(scan_session_id))';
  EXECUTE 'DROP POLICY IF EXISTS analysis_artifacts_write_policy ON analysis_artifacts';
  EXECUTE 'DROP POLICY IF EXISTS analysis_artifacts_insert_policy ON analysis_artifacts';
  EXECUTE 'DROP POLICY IF EXISTS analysis_artifacts_update_policy ON analysis_artifacts';
  EXECUTE 'CREATE POLICY analysis_artifacts_insert_policy ON analysis_artifacts FOR INSERT WITH CHECK (public.current_app_user_role() IN (''super_admin'', ''hospital_admin'', ''doctor'', ''radiologist'') AND public.current_app_user_can_access_scan(scan_session_id))';
  EXECUTE 'CREATE POLICY analysis_artifacts_update_policy ON analysis_artifacts FOR UPDATE USING (public.current_app_user_role() IN (''super_admin'', ''hospital_admin'', ''doctor'', ''radiologist'') AND public.current_app_user_can_access_scan(scan_session_id)) WITH CHECK (public.current_app_user_role() IN (''super_admin'', ''hospital_admin'', ''doctor'', ''radiologist'') AND public.current_app_user_can_access_scan(scan_session_id))';

  EXECUTE 'DROP POLICY IF EXISTS reports_select_policy ON reports';
  EXECUTE $policy$
    CREATE POLICY reports_select_policy ON reports
    FOR SELECT USING (
      deleted_at IS NULL
      AND (
        generated_for_user_id = auth.uid()
        OR public.current_app_user_can_access_scan(scan_session_id)
      )
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS reports_write_policy ON reports';
  EXECUTE 'DROP POLICY IF EXISTS reports_insert_policy ON reports';
  EXECUTE 'DROP POLICY IF EXISTS reports_update_policy ON reports';
  EXECUTE 'CREATE POLICY reports_insert_policy ON reports FOR INSERT WITH CHECK (public.current_app_user_role() IN (''super_admin'', ''hospital_admin'', ''doctor'', ''radiologist'') AND public.current_app_user_can_access_scan(scan_session_id))';
  EXECUTE 'CREATE POLICY reports_update_policy ON reports FOR UPDATE USING (public.current_app_user_role() IN (''super_admin'', ''hospital_admin'', ''doctor'', ''radiologist'') AND public.current_app_user_can_access_scan(scan_session_id)) WITH CHECK (public.current_app_user_role() IN (''super_admin'', ''hospital_admin'', ''doctor'', ''radiologist'') AND public.current_app_user_can_access_scan(scan_session_id))';

  EXECUTE 'DROP POLICY IF EXISTS notifications_select_policy ON notifications';
  EXECUTE 'CREATE POLICY notifications_select_policy ON notifications FOR SELECT USING (deleted_at IS NULL AND user_id = auth.uid())';
  EXECUTE 'DROP POLICY IF EXISTS notifications_update_policy ON notifications';
  EXECUTE 'CREATE POLICY notifications_update_policy ON notifications FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid())';
  EXECUTE 'DROP POLICY IF EXISTS notifications_insert_policy ON notifications';
  EXECUTE 'CREATE POLICY notifications_insert_policy ON notifications FOR INSERT WITH CHECK (public.current_app_user_role() IN (''super_admin'', ''hospital_admin'', ''doctor'', ''radiologist''))';

  EXECUTE 'DROP POLICY IF EXISTS audit_logs_select_policy ON audit_logs';
  EXECUTE $policy$
    CREATE POLICY audit_logs_select_policy ON audit_logs
    FOR SELECT USING (
      public.current_app_user_role() = 'super_admin'
      OR (
        public.current_app_user_role() = 'hospital_admin'
        AND hospital_id = public.current_app_user_hospital_id()
      )
    )
  $policy$;

  EXECUTE 'DROP POLICY IF EXISTS audit_logs_insert_policy ON audit_logs';
  EXECUTE 'CREATE POLICY audit_logs_insert_policy ON audit_logs FOR INSERT WITH CHECK (actor_user_id = auth.uid() OR public.current_app_user_role() = ''super_admin'')';
END $$;

-- ---------- Seeds ----------

INSERT INTO services (service_key, display_name, description, metadata_schema)
VALUES
  ('MRI', 'MRI Analysis', 'Structural MRI/NIfTI/DICOM brain scan analysis.', '{"formats":[".nii",".nii.gz","DICOM"],"modalities":["axial","sagittal","coronal"]}'::jsonb),
  ('EEG', 'EEG Analysis', 'EEG rhythm, slowing, connectivity, and Alzheimer-risk analysis.', '{"formats":[".edf",".bdf",".csv"],"outputs":["timeseries","psd","similarity"]}'::jsonb),
  ('PET', 'PET Analysis', 'PET metabolic/amyloid biomarker analysis.', '{"formats":["DICOM",".nii",".nii.gz"],"biomarkers":["amyloid","metabolism"]}'::jsonb)
ON CONFLICT (service_key) DO NOTHING;

INSERT INTO blood_groups (blood_group)
VALUES ('A+'), ('A-'), ('B+'), ('B-'), ('AB+'), ('AB-'), ('O+'), ('O-')
ON CONFLICT (blood_group) DO NOTHING;

INSERT INTO qualifications (qualification_name, specialization)
VALUES
  ('MBBS', 'General Medicine'),
  ('MD Radiology', 'Radiology'),
  ('DM Neurology', 'Neurology'),
  ('PhD Neuroimaging', 'Neuroimaging')
ON CONFLICT (qualification_name) DO NOTHING;

INSERT INTO subscription_plans (plan_code, name, description, monthly_price, yearly_price, included_storage_gb, included_scans_per_month)
VALUES
  ('STARTER_NEURO', 'Starter Neuro', 'MRI and EEG access for small clinics.', 25000, 250000, 250, 300),
  ('ENTERPRISE_NEURO', 'Enterprise Neuro Suite', 'MRI, EEG, PET, larger storage, and advanced reports.', 85000, 850000, 2000, 3000)
ON CONFLICT (plan_code) DO NOTHING;

INSERT INTO model_registry (service_id, model_key, display_name, version, framework, input_type, class_labels, preprocessing_version, is_active)
SELECT s.id, 'alzheimer_eeg_classifier', 'Alzheimer EEG Classifier', 'v1.0.0', 'python', 'edf/csv', '["CN","MCI","AD"]'::jsonb, 'eeg-pre-v1', true
FROM services s WHERE s.service_key = 'EEG'
ON CONFLICT (model_key, version) DO NOTHING;

INSERT INTO model_registry (service_id, model_key, display_name, version, framework, input_type, class_labels, preprocessing_version, is_active)
SELECT s.id, 'mri_ad_classifier', 'MRI Alzheimer Classifier', 'v1.0.0', 'python', 'nifti/dicom', '["CN","MCI","AD"]'::jsonb, 'mri-pre-v1', true
FROM services s WHERE s.service_key = 'MRI'
ON CONFLICT (model_key, version) DO NOTHING;
