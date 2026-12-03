
from typing import Optional


class AnomalyDetector:

    CPU_WARNING_THRESHOLD = 0.70
    CPU_CRITICAL_THRESHOLD = 0.85

    @staticmethod
    def detect_cpu_anomaly(cpu_utilization: float):

        if not 0 <= cpu_utilization <= 1:
            raise ValueError(
                "CPU utilization must be between 0 and 1"
            )

        percentage = cpu_utilization * 100

        if cpu_utilization >= AnomalyDetector.CPU_CRITICAL_THRESHOLD:
            return {
                "anomaly_detected": True,
                "severity": "CRITICAL",
                "metric": "CPU_UTILIZATION",
                "value": round(percentage, 2),
                "message": (
                    "Critical CPU utilization detected"
                )
            }

        if cpu_utilization >= AnomalyDetector.CPU_WARNING_THRESHOLD:
            return {
                "anomaly_detected": True,
                "severity": "HIGH",
                "metric": "CPU_UTILIZATION",
                "value": round(percentage, 2),
                "message": (
                    "High CPU utilization detected"
                )
            }

        return {
            "anomaly_detected": False,
            "severity": "LOW",
            "metric": "CPU_UTILIZATION",
            "value": round(percentage, 2),
            "message": "CPU utilization is normal"
        }
