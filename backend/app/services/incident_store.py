import json
import logging
from uuid import uuid4

from backend.app.models.incident import (
    Incident,
    IncidentCreate,
    IncidentStatus,
    AIIncidentAnalysis
)

from backend.app.incident_engine.classifier import classify_severity
from backend.app.services.firestore_service import firestore_service
from backend.app.services.vertex_service import vertex_ai_service

logger = logging.getLogger(__name__)


def analyze_incident(incident: Incident):

    prompt = f"""
You are an expert Cloud Operations AI assistant.

Analyze this incident:

Incident ID: {incident.incident_id}
Service: {incident.service_name}
Error: {incident.error_type}
Message: {incident.message}
HTTP Status: {incident.http_status}
Severity: {incident.severity.value}

Return valid JSON with these fields:
root_cause, confidence, impact, probable_causes,
troubleshooting_steps, recommended_action,
prevention_recommendations, evidence_gaps.

Do not invent infrastructure metrics.
Clearly distinguish probable causes from confirmed facts.
Confidence must be between 0 and 1.
"""

    response = vertex_ai_service.generate_analysis(prompt)

    result = json.loads(response)

    return AIIncidentAnalysis.model_validate(result)


def create_incident(data: IncidentCreate) -> Incident:

    incident = Incident(
        incident_id=f"INC-{uuid4().hex[:8].upper()}",
        service_name=data.service_name,
        error_type=data.error_type,
        message=data.message,
        http_status=data.http_status,
        severity=classify_severity(
            data.http_status,
            data.error_type
        )
    )

    # Save incident before AI analysis.
    firestore_service.save_incident(incident)

    try:
        analysis = analyze_incident(incident)

        incident.ai_analysis = analysis

        # Update the existing Firestore document.
        firestore_service.save_incident(incident)

        logger.info(
            "AI analysis completed: %s",
            incident.incident_id
        )

    except Exception:
        incident.ai_analysis = None

        logger.exception(
            "AI analysis failed for %s",
            incident.incident_id
        )

    return incident


def list_incidents():

    records = firestore_service.get_all_incidents()

    return [
        Incident(**record)
        for record in records
    ]


def update_incident_status(incident_id, status):

    record = firestore_service.update_incident(
        incident_id,
        status
    )

    if record is None:
        return None

    return Incident(**record)
