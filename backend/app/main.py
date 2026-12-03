
import logging
from datetime import datetime, timezone
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.app.config import settings
from backend.app.routes.incidents import router as incident_router
from fastapi import HTTPException
from backend.app.services.monitoring_service import cloud_monitoring_service
from backend.app.monitoring.anomaly_detector import AnomalyDetector
from backend.app.services.auto_monitor import auto_monitor

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s"
)

logger = logging.getLogger("cloudops")

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Intelligent Cloud Operations and Incident Management Platform"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(incident_router)

# Frontend static files
FRONTEND_DIR = Path(__file__).resolve().parents[2] / "frontend"

app.mount(
    "/static",
    StaticFiles(directory=FRONTEND_DIR),
    name="static"
)


@app.get("/", include_in_schema=False)
def frontend():
    return FileResponse(FRONTEND_DIR / "index.html")


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


@app.get("/api/dashboard/summary")
def dashboard_summary():
    from backend.app.services.incident_store import list_incidents

    incidents = list_incidents()

    return {
        "application": settings.app_name,
        "total_incidents": len(incidents),
        "open_incidents": sum(
            item.status.value == "OPEN" for item in incidents
        ),
        "critical_incidents": sum(
            item.severity.value == "CRITICAL" for item in incidents
        )
    }


@app.get("/api/monitoring/metrics")
def monitoring_metrics():
    metric_type = "compute.googleapis.com/instance/cpu/utilization"
    instance_id = "8158659602957885782"

    try:
        metrics = cloud_monitoring_service.get_metric(
            metric_type=metric_type,
            resource_type="gce_instance",
            minutes=60,
            instance_id=instance_id
        )

        thresholds = {
            "warning": 70,
            "critical": 85
        }

        if not metrics:
            return {
                "available": False,
                "latest_value": None,
                "anomaly_status": None,
                "thresholds": thresholds,
                "resource": "gce_instance",
                "instance_id": instance_id,
                "metric": metric_type,
                "last_updated": None,
                "message": "No CPU readings were returned for the selected instance."
            }

        latest = max(metrics, key=lambda item: item["timestamp"])
        cpu_fraction = float(latest["value"])
        anomaly = AnomalyDetector.detect_cpu_anomaly(cpu_fraction)

        status = anomaly["severity"]
        if status == "HIGH":
            status = "WARNING"

        return {
            "available": True,
            "latest_value": round(cpu_fraction * 100, 2),
            "anomaly_status": status,
            "anomaly_detected": anomaly["anomaly_detected"],
            "thresholds": thresholds,
            "resource": "gce_instance",
            "instance_id": instance_id,
            "metric": metric_type,
            "last_updated": latest["timestamp"],
            "message": anomaly["message"]
        }

    except Exception as exc:
        logger.exception("Monitoring metrics endpoint failed")
        raise HTTPException(
            status_code=503,
            detail=f"Google Cloud Monitoring could not return metrics: {exc}"
        )


@app.post("/api/monitoring/run")
def run_automated_monitoring():
    try:
        return auto_monitor.run_once(minutes=5)
    except Exception as exc:
        logger.exception("Automated monitoring failed")
        raise HTTPException(status_code=500, detail=str(exc))
