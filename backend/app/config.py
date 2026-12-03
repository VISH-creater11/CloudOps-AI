from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "CloudOps AI"
    app_version: str = "2.0.0"
    environment: str = "development"

    gcp_project_id: str = "cloudops-ai-516419"
    gcp_region: str = "asia-south1"

    firestore_collection: str = "incidents"

    vertex_ai_location: str = "asia-south1"
    vertex_ai_model: str = "gemini-3.5-flash-lite"

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )


settings = Settings()
