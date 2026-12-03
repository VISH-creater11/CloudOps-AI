from datetime import datetime, timezone
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class IncidentSeverity(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class IncidentStatus(str, Enum):
    OPEN = "OPEN"
    ACKNOWLEDGED = "ACKNOWLEDGED"
    RESOLVED = "RESOLVED"


class IncidentCreate(BaseModel):
    service_name: str
    error_type: str
    message: str
    http_status: int = 500


class AIIncidentAnalysis(BaseModel):
    root_cause: str

    confidence: float = Field(
        ge=0.0,
        le=1.0
    )

    impact: str

    probable_causes: list[str]

    troubleshooting_steps: list[str]

    recommended_action: str

    prevention_recommendations: list[str]

    evidence_gaps: list[str] = Field(
        default_factory=list
    )


class Incident(BaseModel):
    incident_id: str
    service_name: str
    error_type: str
    message: str
    http_status: int

    severity: IncidentSeverity

    status: IncidentStatus = IncidentStatus.OPEN

    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    ai_analysis: Optional[AIIncidentAnalysis] = None
