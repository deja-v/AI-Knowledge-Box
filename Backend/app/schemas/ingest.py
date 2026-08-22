from pydantic import BaseModel, field_validator


class IngestNoteRequest(BaseModel):
    type: str = "note"
    text: str
    title: str | None = None

    @field_validator("text")
    @classmethod
    def text_must_not_be_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Note text must not be blank or whitespace-only")
        return v.strip()


class IngestUrlRequest(BaseModel):
    type: str = "url"
    url: str
    title: str | None = None


class IngestResponse(BaseModel):
    id: int
    source_type: str
    status: str
    title: str | None
    source_url: str | None
    created_at: str
    updated_at: str
