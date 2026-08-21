from pydantic import BaseModel


class Citation(BaseModel):
    chunk_text: str
    item_id: int
    item_title: str | None
    source_url: str | None
    similarity: float


class QueryRequest(BaseModel):
    question: str
    top_k: int = 5


class QueryResponse(BaseModel):
    answer: str
    citations: list[Citation]
