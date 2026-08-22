from pydantic import BaseModel, Field, field_validator


class Citation(BaseModel):
    chunk_text: str
    item_id: int
    item_title: str | None
    source_url: str | None
    similarity: float


class QueryRequest(BaseModel):
    question: str
    top_k: int = Field(default=5, ge=1, le=50)

    @field_validator("question")
    @classmethod
    def question_must_not_be_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Question must not be blank")
        return v.strip()


class QueryResponse(BaseModel):
    answer: str
    citations: list[Citation]
