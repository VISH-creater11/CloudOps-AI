# CloudOps AI – Intelligent Cloud Incident Detection and Analysis

## 1. Project Overview

CloudOps AI is an AI-powered cloud operations and incident management platform designed to detect infrastructure anomalies, classify incident severity, generate AI-assisted root cause analysis, and maintain persistent incident records.

The platform integrates Google Cloud Monitoring, Vertex AI Gemini, Cloud Firestore, FastAPI and Google Cloud Run.

## 2. Architecture

**Technology stack**

- Programming Language: Python 3.12
- Backend Framework: FastAPI
- AI: Google Vertex AI – Gemini
- Database: Google Cloud Firestore
- Infrastructure Monitoring: Google Cloud Monitoring
- Containerization: Docker
- Deployment: Google Cloud Run
- Cloud Platform: Google Cloud Platform

## 3. Core Features

### 3.1 Incident Management
- Create incidents through REST APIs.
- Generate unique incident IDs.
- Classify incidents based on HTTP status and error type.
- Maintain incident lifecycle status.
- Retrieve and update incidents.

### 3.2 AI-Based Root Cause Analysis

Gemini analyzes incident information and generates structured JSON containing:

- Root cause
- Confidence score
- Business impact
- Probable causes
- Troubleshooting steps
- Recommended actions
- Prevention recommendations
- Evidence gaps

The application distinguishes confirmed information from probable causes and avoids inventing infrastructure metrics.

### 3.3 CPU Anomaly Detection

The anomaly detection engine evaluates CPU utilization.

| CPU utilization | Severity |
|---|---|
| Below 70% | LOW |
| 70%–84.99% | HIGH |
| 85% and above | CRITICAL |

### 3.4 Automated Monitoring Logic

The AutoMonitor module:

1. Retrieves CPU metrics from Google Cloud Monitoring.
2. Identifies the highest CPU reading in the monitoring window.
3. Evaluates CPU utilization.
4. Checks for an existing matching open incident.
5. Creates an incident when necessary.
6. Invokes Gemini for AI analysis.
7. Saves the incident and AI analysis in Firestore.

### 3.5 Persistent Incident Storage

Cloud Firestore stores incident information, severity, status, timestamps and AI-generated analysis.

The implementation uses an `incidents` collection.

## 4. Google Cloud Services

| Service | Purpose |
|---|---|
| Cloud Run | Hosts the FastAPI application |
| Cloud Firestore | Stores incidents |
| Vertex AI | Provides Gemini AI analysis |
| Cloud Monitoring | Retrieves infrastructure metrics |
| Compute Engine | Provides monitored VM infrastructure |
| Artifact Registry | Stores deployment container images |
| Cloud Build | Builds the Cloud Run deployment image |

## 5. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Application information |
| GET | `/health` | Health check |
| GET | `/api/dashboard/summary` | Incident statistics |
| POST | `/api/incidents/` | Create an incident |
| GET | `/api/incidents/` | Retrieve incidents |
| PATCH | `/api/incidents/{incident_id}/status` | Update incident status |

Interactive API documentation:

`/docs`

## 6. Deployment

The application uses a Dockerfile based on Python 3.12 slim.

Deployment platform: Google Cloud Run

Region: asia-south1

Project: cloudops-ai-516419

Deployed service:

https://cloudops-ai-741166850364.asia-south1.run.app

## 7. Testing and Validation

The following tests were performed:

- Python module compilation.
- Firestore persistence verification.
- Gemini AI analysis generation.
- CPU anomaly detection using normal, warning and critical test values.
- Real Cloud Monitoring metric retrieval.
- Automated incident creation.
- Duplicate open incident prevention.
- Cloud Run deployment verification.
- REST API health check.
- Dashboard summary verification.

Example observed CPU metric values included 28.08% and 98.84%.

Example AI-generated incident analysis was successfully persisted in Firestore.

## 8. Project Structure

```text
cloudops-ai/
│
├── backend/
│   ├── app/
│   │   ├── incident_engine/
│   │   ├── models/
│   │   ├── monitoring/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── config.py
│   │   └── main.py
│   └── requirements.txt
│
├── docker/
├── frontend/
├── terraform/
├── Dockerfile
└── .dockerignore
```

## 9. Future Enhancements

- React-based monitoring dashboard.
- Terraform-based infrastructure provisioning.
- Cloud Scheduler integration for periodic monitoring.
- Email and notification-based incident alerts.
- Multi-resource anomaly detection.
- Historical metric analysis and trend visualization.
- Automated remediation workflows.
- IAM-based access control.

## 10. Conclusion

CloudOps AI demonstrates the integration of cloud infrastructure monitoring, AI-assisted incident diagnosis, persistent incident management and containerized cloud deployment.

The project establishes a foundation for intelligent cloud operations and automated incident response using Google Cloud technologies.
