
terraform {
  required_version = ">= 1.5.0"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 6.0"
    }
  }
}

provider "google" {
  project = var.project_id
  region  = var.region
}

# 1. Artifact Registry
resource "google_artifact_registry_repository" "cloudops_repo" {
  project       = var.project_id
  location      = var.region
  repository_id = "cloud-run-source-deploy"
  description   = "Cloud Run Source Deployments"
  format        = "DOCKER"

  lifecycle {
    prevent_destroy = true
  }
}

# 2. Runtime Service Account
resource "google_service_account" "cloudops_runtime" {
  project      = var.project_id
  account_id   = "cloudops-runtime"
  display_name = "CloudOps AI Runtime Service Account"

  lifecycle {
    prevent_destroy = true
  }
}

# 3. Cloud Run Service
resource "google_cloud_run_v2_service" "cloudops" {
  name     = "cloudops-ai"
  location = var.region
  project  = var.project_id

  template {
    service_account = "741166850364-compute@developer.gserviceaccount.com"

    timeout = "300s"

    max_instance_request_concurrency = 80

    containers {
      image = "asia-south1-docker.pkg.dev/cloudops-ai-516419/cloud-run-source-deploy/cloudops-ai:4e8a47ab-1baa-4f6a-93d2-2f55a2738968"

      ports {
        container_port = 8080
      }

      resources {
        limits = {
          cpu    = "1000m"
          memory = "512Mi"
        }

        cpu_idle          = true
        startup_cpu_boost = true
      }
    }
  }

  lifecycle {
    prevent_destroy = true

    # Preserve settings managed by Cloud Run or gcloud.
    ignore_changes = [
      client,
      client_version,
      build_config,
      scaling
    ]
  }
}

# 4. Cloud Scheduler
resource "google_cloud_scheduler_job" "monitor" {
  name             = "cloudops-ai-monitor"
  project          = var.project_id
  region           = var.region
  schedule         = "*/5 * * * *"
  time_zone        = "Asia/Kolkata"
  attempt_deadline = "300s"

  retry_config {
    max_backoff_duration = "3600s"
    max_doublings        = 5
    max_retry_duration   = "0s"
    min_backoff_duration = "5s"
    retry_count          = 0
  }

  http_target {
    uri         = "https://cloudops-ai-7jm3esbolq-el.a.run.app/api/monitoring/run"
    http_method = "POST"

    oidc_token {
      service_account_email = "cloudops-scheduler-invoker@cloudops-ai-516419.iam.gserviceaccount.com"
      audience              = "https://cloudops-ai-7jm3esbolq-el.a.run.app"
    }
  }

  lifecycle {
    prevent_destroy = true

    ignore_changes = [
      http_target[0].headers
    ]
  }
}
