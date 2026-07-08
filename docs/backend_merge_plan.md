# AI4Neuro Backend Merge Plan

This plan explains how to merge the two existing backends into this AI4Neuro project without mixing old database assumptions into the new unified schema.

## Source Backends

### Project 1: Alzheimer / EEG

Path:

```text
/Users/payalverma/Desktop/IIT Indore/AI4Neuro/Alzheimer-Detection/backend
```

Keep:

- `SIDDHI/`
- `ml_runner.py`
- `visualization.py`
- `similarity_analyzer.py`
- `feature_07.npy`
- `feature_35.npy`
- `representative/*.npy`
- EEG report generation logic from `pdf_generation/`
- Celery idea from `celery_utils.py` if long EEG processing should run in workers

Do not copy directly without changes:

- `database.py`
- `routes/predict_api.py`
- `supabase_client_setup.py`
- old `predictions` table writes
- old `user_profiles` table reads
- local `.env`
- `uploads/`
- `venv/`
- `__pycache__/`

### Project 2: MRI Platform

Path:

```text
/Users/payalverma/Desktop/IIT Indore/MRI/mri-platform/backend
```

Keep:

- MRI pipeline shape from `app.py`
- MRI route flow from `routes/predict_api.py`
- `ml_runner.py`
- `ml/`
- `cat12_manager.py`
- `volumetric_analyzer.py`
- `similarity_analyzer.py`
- MRI report generation logic from `pdf_generation/`
- `supabase_client.py`
- upload/report/storage helpers

Do not copy directly without changes:

- old `mri_sessions` table reads
- old `mri_predictions` table writes
- old `user_profiles` table reads
- Windows-only CAT12 paths in `config.py`
- local `.env`
- `uploads/`
- `venv/`
- `__pycache__/`

## Target Backend Structure

Create one backend in this project:

```text
backend/
  app.py
  config.py
  requirements.txt
  supabase_client.py
  database/
    __init__.py
    repositories.py
    storage.py
    reports.py
  routes/
    __init__.py
    health.py
    scans.py
    reports.py
  services/
    __init__.py
    eeg/
      __init__.py
      runner.py
      visualization.py
      similarity.py
      references/
    mri/
      __init__.py
      runner.py
      cat12_manager.py
      volumetric_analyzer.py
      ml/
    reports/
      __init__.py
      eeg/
      mri/
  uploads/
```

Do not keep two `app.py` files. Do not keep two `database.py` files. Do not keep two modules named `ml_runner.py` at the same level.

## API Shape

Use one generic upload endpoint:

```text
POST /api/scans/:service_key/upload
```

Examples:

```text
POST /api/scans/MRI/upload
POST /api/scans/EEG/upload
POST /api/scans/PET/upload
```

Expected form fields:

```text
file
hospital_id
patient_id
doctor_id
radiologist_id
uploaded_by
analysis_type
```

Response:

```json
{
  "scan_session_id": "...",
  "analysis_run_id": "...",
  "status": "processing"
}
```

Status endpoint:

```text
GET /api/scans/:scan_session_id/status
```

Reports endpoint:

```text
GET /api/scans/:scan_session_id/reports
```

## Database Mapping

The old backends must be adapted to the new schema.

### Old EEG Tables

```text
predictions -> scan_sessions + analysis_runs + model_predictions
eeg_sessions -> scan_sessions
user_profiles -> app_users
```

### Old MRI Tables

```text
mri_sessions -> scan_sessions
mri_predictions -> model_predictions
user_profiles -> app_users
```

### Unified Writes

When a scan is uploaded:

1. Insert row into `scan_sessions`.
2. Upload raw scan to Supabase Storage.
3. Insert row into `analysis_runs`.
4. Run service-specific pipeline.
5. Insert row into `model_predictions`.
6. Upload generated images/PDFs into storage.
7. Insert generated files into `analysis_artifacts`.
8. Insert PDF entries into `reports`.
9. Update `scan_sessions.status`.

## Service Adapter Pattern

Use a small interface so each service can plug in cleanly:

```python
class ScanAnalysisService:
    service_key = "MRI"

    def run(self, scan_path: str, analysis_type: str) -> dict:
        raise NotImplementedError

    def generate_assets(self, scan_path: str, result: dict) -> dict:
        raise NotImplementedError

    def generate_reports(self, context: dict, result: dict, assets: dict) -> dict:
        raise NotImplementedError
```

Then implement:

```text
MRIAnalysisService
EEGAnalysisService
```

This keeps future CT/PET easy.

## Recommended Merge Order

### Step 1: Create backend shell

Create:

```text
backend/app.py
backend/config.py
backend/requirements.txt
backend/supabase_client.py
backend/routes/
backend/services/
backend/database/
```

Use Flask from the MRI backend as the base because it already has the complete upload-to-report pipeline.

### Step 2: Merge dependencies

Start from MRI `requirements.txt`, then add EEG requirements:

```text
celery
redis
scikit-learn
scipy
dtaidistance
reformer-pytorch
einops
natsort
```

Pin versions only after testing, because the two projects currently use different Flask, Supabase, NumPy, and pandas versions.

### Step 3: Merge config

Use one `config.py` with:

```text
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
FRONTEND_URL
UPLOAD_FOLDER
REPORT_ASSETS_BUCKET
MEDICAL_IMAGING_BUCKET
RAW_EEG_BUCKET
MRI_SCANS_BUCKET
REDIS_URL
CAT12_ROOT
MCR_ROOT
CONVIT_CHECKPOINT_PATH
EEG_REFERENCE_PATHS
```

Keep secrets out of Git. Add only `.env.example`.

### Step 4: Build new database repository layer

Create functions that write to the new schema:

```text
create_scan_session()
create_analysis_run()
create_model_prediction()
create_artifact()
create_report()
update_scan_status()
get_scan_context_for_reports()
```

This is the most important step. Do not reuse old `database.py` directly.

### Step 5: Port MRI pipeline

Move MRI files into:

```text
backend/services/mri/
```

Rename:

```text
ml_runner.py -> runner.py
similarity_analyzer.py -> similarity.py
```

Keep:

```text
ml/
cat12_manager.py
volumetric_analyzer.py
```

Update imports and DB calls to use the new repository layer.

### Step 6: Port EEG pipeline

Move EEG files into:

```text
backend/services/eeg/
```

Rename:

```text
ml_runner.py -> runner.py
similarity_analyzer.py -> similarity.py
visualization.py -> visualization.py
SIDDHI/ -> SIDDHI/
```

Move reference files into:

```text
backend/services/eeg/references/
```

Update imports and DB calls to use the new repository layer.

### Step 7: Split report templates by service

Because both projects have files named:

```text
pdf_generation/base_report.py
pdf_generation/patient_report.py
pdf_generation/clinician_report.py
pdf_generation/technical_report.py
```

Do not merge these by filename. Keep them separated:

```text
backend/services/reports/eeg/
backend/services/reports/mri/
```

Later, shared header/footer styling can be extracted into common report helpers.

### Step 8: Connect frontend dashboard

The radiologist upload button should call:

```text
POST /api/scans/MRI/upload
POST /api/scans/EEG/upload
POST /api/scans/PET/upload
```

Then poll:

```text
GET /api/scans/:scan_session_id/status
```

## Important Risks

- The old database code will not work with the new schema without rewriting table names and payload shapes.
- MRI pipeline has Windows-specific CAT12 paths. This needs environment-based config.
- EEG pipeline uses Celery/Redis, MRI currently uses background threads. Choose one background strategy before production.
- Both projects use different Supabase Python client versions. Use `supabase>=2.0.0` unless old code breaks.
- Do not commit `.env`, `venv`, `uploads`, model caches, or raw patient files.
- Large model checkpoints should be added only after the code structure works.

## Best Final Architecture

```text
React frontend
  -> Flask backend
    -> Supabase Auth
    -> Supabase PostgreSQL unified schema
    -> Supabase Storage
    -> MRI service adapter
    -> EEG service adapter
    -> Future PET/CT adapters
```

This gives one platform backend instead of two disconnected medical demo backends.
