-- Total incidents by severity
SELECT
  severity,
  COUNT(*) AS incident_count
FROM `cloudops-ai-516419.cloudops_analytics.incidents`
GROUP BY severity
ORDER BY incident_count DESC;

-- Incident status distribution
SELECT
  status,
  COUNT(*) AS incident_count
FROM `cloudops-ai-516419.cloudops_analytics.incidents`
GROUP BY status;

-- Incidents by service
SELECT
  service_name,
  COUNT(*) AS total_incidents,
  COUNTIF(severity = 'CRITICAL') AS critical_incidents
FROM `cloudops-ai-516419.cloudops_analytics.incidents`
GROUP BY service_name
ORDER BY total_incidents DESC;

-- Daily incident trend
SELECT
  DATE(created_at) AS incident_date,
  COUNT(*) AS total_incidents
FROM `cloudops-ai-516419.cloudops_analytics.incidents`
GROUP BY incident_date
ORDER BY incident_date;
