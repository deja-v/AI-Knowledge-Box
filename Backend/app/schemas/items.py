from datetime import datetime

from pydantic import BaseModel


class ChunkResponse(BaseModel):
    id: int
    chunk_index: int
    chunk_text: str
    char_count: int

    model_config = {"from_attributes": True}


class ItemResponse(BaseModel):
    id: int
    source_type: str
    title: str | None
    source_url: str | None
    status: str
    error_message: str | None
    created_at: datetime
    updated_at: datetime
    chunks: list[ChunkResponse] = []

    model_config = {"from_attributes": True}


class ItemListResponse(BaseModel):
    items: list[ItemResponse]
