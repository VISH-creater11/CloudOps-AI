
import logging
from uuid import uuid4
from datetime import datetime, timezone

from backend.app.services.monitoring_service import (
    cloud_monitoring_service
)

from backend.app.monitoring.anomaly_detector import (
    AnomalyDetector
)

from backend.app.services.incident_store import (
    analyze_incident
)

from backend.app.services.firestore_service import (
    firestore_service
)

from backend.app.models.incident import (
    Incident,
    IncidentSeverity,
    IncidentStatus
)

logger = logging.getLogger(__name__)


class AutoMonitor:

    SERVICE_NAME = "Compute Engine"

    ERROR_TYPE = "CPUUtilizationAnomaly"

    SEVERITY_RANK = {
        "LOW": 1,
        "MEDIUM": 2,
        "HIGH": 3,
        "CRITICAL": 4
    }

    def process_cpu_metrics(self, metrics):

        if not metrics:
            return {
                "metrics_checked": 0,
                "incidents_created": 0,
                "message": "No CPU metrics available"
            }

        # Evaluate the highest CPU reading
        # within the monitoring window.
        latest_peak = max(
            metrics,
            key=lambda item: float(item["value"])
        )

        cpu_value = float(latest_peak["value"])

        anomaly = AnomalyDetector.detect_cpu_anomaly(
            cpu_value
        )

        print("CPU UTILIZATION:", cpu_value * 100, "%")
        print("SEVERITY:", anomaly["severity"])

        if not anomaly["anomaly_detected"]:
            return {
                "metrics_checked": len(metrics),
                "incidents_created": 0,
                "message": "CPU utilization is normal"
            }

        # Check existing OPEN incidents to avoid
        # repeatedly creating the same severity.
        existing = firestore_service.get_all_incidents()

        for record in existing:

            if (
                record.get("service_name") == self.SERVICE_NAME
                and record.get("error_type") == self.ERROR_TYPE
                and record.get("severity") == anomaly["severity"]
                and record.get("status") == "OPEN"
            ):
                return {
                    "metrics_checked": len(metrics),
                    "incidents_created": 0,
                    "message": "Matching open incident already exists",
                    "incident_id": record.get("incident_id")
                }

        # Create incident with the detector's actual severity.
        incident = Incident(
            incident_id=f"INC-{uuid4().hex[:8].upper()}",
            service_name=self.SERVICE_NAME,
            error_type=self.ERROR_TYPE,
            message=anomaly["message"],
            http_status=500,
            severity=IncidentSeverity[anomaly["severity"]],
            status=IncidentStatus.OPEN,
            created_at=datetime.now(timezone.utc)
        )

        # First persist the incident.
        firestore_service.save_incident(incident)

        print("INCIDENT CREATED:", incident.incident_id)

        # Generate Gemini AI analysis.
        try:
            analysis = analyze_incident(incident)

            incident.ai_analysis = analysis

            firestore_service.save_incident(incident)

            print("GEMINI AI ANALYSIS SAVED")

        except Exception:
            logger.exception(
                "AI analysis failed for incident %s",
                incident.incident_id
            )

        return {
            "metrics_checked": len(metrics),
            "incidents_created": 1,
            "incident_id": incident.incident_id,
            "severity": incident.severity.value,
            "ai_analysis_available": incident.ai_analysis is not None
        }

    def run_once(self, minutes=5):

        print("STARTING AUTOMATED MONITORING")

        metrics = cloud_monitoring_service.get_metric(
            metric_type=(
                "compute.googleapis.com/instance/cpu/utilization"
            ),
            resource_type="gce_instance",
            minutes=minutes,
            instance_id="8158659602957885782"
        )

        result = self.process_cpu_metrics(metrics)

        print("MONITORING RESULT:", result)

        return result


auto_monitor = AutoMonitor()
