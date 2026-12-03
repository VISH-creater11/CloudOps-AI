from google.cloud import firestore
from backend.app.config import settings


class FirestoreService:

    def __init__(self):
        self.db = firestore.Client(
            project=settings.gcp_project_id
        )

        self.collection = self.db.collection(
            settings.firestore_collection
        )

    def save_incident(self, incident):

        document = self.collection.document(
            incident.incident_id
        )

        data = incident.model_dump(mode="python")

        # Convert Enum values into Firestore-compatible strings
        data["severity"] = incident.severity.value
        data["status"] = incident.status.value

        document.set(data)

        return incident

    def get_incident(self, incident_id):

        document = self.collection.document(
            incident_id
        ).get()

        if not document.exists:
            return None

        return document.to_dict()

    def get_all_incidents(self):

        documents = self.collection.stream()

        return [
            document.to_dict()
            for document in documents
        ]

    def update_incident(self, incident_id, status):

        document = self.collection.document(incident_id)

        if not document.get().exists:
            return None

        document.update({
            "status": status.value
        })

        return document.get().to_dict()


firestore_service = FirestoreService()
