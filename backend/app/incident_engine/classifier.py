from backend.app.models.incident import IncidentSeverity


def classify_severity(http_status: int, error_type: str) -> IncidentSeverity:
    error = error_type.lower()

    if http_status >= 500 and any(
        word in error for word in ["database", "security", "outage"]
    ):
        return IncidentSeverity.CRITICAL

    if http_status >= 500:
        return IncidentSeverity.HIGH

    if http_status >= 400:
        return IncidentSeverity.MEDIUM

    return IncidentSeverity.LOW
