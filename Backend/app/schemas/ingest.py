from pydantic import BaseModel


class IngestNoteRequest(BaseModel):
    type: str = "note"
    text: str
    title: str | None = None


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
