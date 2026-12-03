# CloudOps AI – AI-Powered Cloud Operations and Incident Management

## 1. Project Overview
CloudOps AI is a cloud-native platform designed to monitor cloud infrastructure,
detect operational anomalies, manage incidents and provide AI-assisted
root-cause analysis.

## 2. Technology Stack
- Cloud Platform: Google Cloud Platform
- Backend: Python, FastAPI
- Frontend: HTML, CSS, JavaScript
- Containerization: Docker
- CI/CD: Google Cloud Build
- Container Registry: Artifact Registry
- Deployment: Cloud Run
- Infrastructure as Code: Terraform
- Monitoring: Google Cloud Monitoring
- Scheduling: Cloud Scheduler
- Database: Firestore
- Analytics: BigQuery
- AI Analysis: Gemini through Vertex AI

## 3. Implemented Architecture
GitHub / Source Code
        |
        v
Google Cloud Build
        |
        v
Artifact Registry
        |
        v
Cloud Run – FastAPI Application
        |
        +---- Incident Management
        |
        +---- Gemini Root-Cause Analysis
        |
        +---- Firestore Persistence
        |
        +---- Monitoring Metrics API
        |
        +---- Dashboard

Cloud Scheduler
        |
        v
Automated Monitoring Endpoint
        |
        v
Cloud Monitoring Metrics
        |
        v
Anomaly Detection and Incident Creation

Firestore Incident Data
        |
        v
BigQuery Analytics Snapshot

Terraform manages:
- Artifact Registry
- Runtime Service Account
- Cloud Run
- Cloud Scheduler

## 4. Monitoring
- CPU utilization monitoring
- Configurable anomaly thresholds
- Automated monitoring endpoint
- Scheduled monitoring every five minutes
- Incident generation for detected anomalies

## 5. Incident Management
- Incident creation
- Severity classification
- Incident status tracking
- AI-assisted root-cause analysis
- Troubleshooting recommendations
- Prevention recommendations

## 6. Analytics
BigQuery dataset: cloudops_analytics
Table: incidents

Analytics queries include:
- Incidents by severity
- Incident status distribution
- Incidents by service
- Daily incident trends

Note: The existing BigQuery table contains an exported snapshot.
Continuous Firestore-to-BigQuery synchronization must be implemented
and verified separately.

## 7. Infrastructure as Code
Terraform configuration manages four imported resources:
- Artifact Registry repository
- Runtime service account
- Cloud Run service
- Cloud Scheduler job

Terraform validation and planning have been performed.

## 8. Deployment
Google Cloud Project: cloudops-ai-516419
Region: asia-south1
Cloud Run Service: cloudops-ai

## 9. Further Work
- Verify GitHub-triggered CI/CD automation
- Complete continuous BigQuery synchronization
- Verify Cloud Monitoring alert policy
- Review IAM and public endpoint security
- Perform end-to-end testing
- Finalize deployment documentation


GitHub CI/CD trigger configured.
