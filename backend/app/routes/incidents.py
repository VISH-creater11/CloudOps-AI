import logging

from fastapi import APIRouter, HTTPException

from backend.app.models.incident import (
    IncidentCreate,
    IncidentStatus
)
from backend.app.services.incident_store import (
    create_incident,
    list_incidents,
    update_incident_status
)

router = APIRouter(prefix="/api/incidents", tags=["Incidents"])

logger = logging.getLogger("cloudops.incidents")


@router.post("/")
def report_incident(data: IncidentCreate):
    incident = create_incident(data)

    logger.warning(
        "Incident created: %s | Severity: %s",
        incident.incident_id,
        incident.severity.value
    )

    return incident


@router.get("/")
def get_incidents():
    incidents = list_incidents()

    return {
        "total": len(incidents),
        "incidents": incidents
    }


@router.patch("/{incident_id}/status")
def change_status(incident_id: str, status: IncidentStatus):
    incident = update_incident_status(incident_id, status)

    if incident is None:
        raise HTTPException(status_code=404, detail="Incident not found")

    return incident
