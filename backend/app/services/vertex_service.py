import logging

from google import genai
from google.genai import types

from backend.app.config import settings

logger = logging.getLogger(__name__)


class VertexAIService:

    def __init__(self):
        self.client = genai.Client(
            vertexai=True,
            project=settings.gcp_project_id,
            location=settings.vertex_ai_location
        )

        self.model = settings.vertex_ai_model

    def generate_analysis(self, prompt: str) -> str:
        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.1,
                    max_output_tokens=1200,
                    response_mime_type="application/json"
                )
            )

            if not response.text:
                raise RuntimeError(
                    "Gemini returned an empty response"
                )

            return response.text

        except Exception:
            logger.exception(
                "Vertex AI incident analysis failed"
            )
            raise

    def close(self):
        self.client.close()


vertex_ai_service = VertexAIService()
