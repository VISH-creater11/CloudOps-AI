import logging
from datetime import datetime, timedelta, timezone

from google.cloud import monitoring_v3
from google.protobuf.timestamp_pb2 import Timestamp

from backend.app.config import settings

logger = logging.getLogger(__name__)


class CloudMonitoringService:

    def __init__(self):
        self.client = monitoring_v3.MetricServiceClient()
        self.project_name = f"projects/{settings.gcp_project_id}"

    def get_metric(
        self,
        metric_type: str,
        resource_type: str,
        minutes: int = 60,
        instance_id: str = None
    ):

        now = datetime.now(timezone.utc)
        start_time = now - timedelta(minutes=minutes)

        interval = monitoring_v3.TimeInterval(
            end_time=Timestamp(seconds=int(now.timestamp())),
            start_time=Timestamp(seconds=int(start_time.timestamp()))
        )

        metric_filter = (
            f'metric.type = "{metric_type}" '
            f'AND resource.type = "{resource_type}"'
        )

        if instance_id:
            metric_filter += (
                f' AND resource.labels.instance_id = "{instance_id}"'
            )

        request = monitoring_v3.ListTimeSeriesRequest(
            name=self.project_name,
            filter=metric_filter,
            interval=interval,
            view=monitoring_v3.ListTimeSeriesRequest.TimeSeriesView.FULL,
            aggregation=monitoring_v3.Aggregation(
                alignment_period={"seconds": 60},
                per_series_aligner=(
                    monitoring_v3.Aggregation.Aligner.ALIGN_MEAN
                )
            )
        )

        try:
            results = self.client.list_time_series(request=request)

            metrics = []

            for series in results:
                for point in series.points:
                    metrics.append({
                        "metric_type": metric_type,
                        "resource_type": resource_type,
                        "value": point.value.double_value,
                        "timestamp": point.interval.end_time.ToDatetime(tzinfo=timezone.utc).isoformat()
                    })

            return metrics

        except Exception:
            logger.exception("Cloud Monitoring retrieval failed")
            raise


cloud_monitoring_service = CloudMonitoringService()
