
output "artifact_registry_repository" {
  value = google_artifact_registry_repository.cloudops_repo.name
}

output "runtime_service_account_email" {
  value = google_service_account.cloudops_runtime.email
}

output "cloud_run_service_name" {
  value = google_cloud_run_v2_service.cloudops.name
}

output "cloud_scheduler_job_name" {
  value = google_cloud_scheduler_job.monitor.name
}
