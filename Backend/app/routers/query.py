from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.query import QueryRequest, QueryResponse
from app.services.query import answer_question, answer_question_stream

router = APIRouter(prefix="/api/v1", tags=["query"])


@router.post("/query", response_model=QueryResponse)
def query(body: QueryRequest, db: Session = Depends(get_db)):
    return answer_question(db, body.question, body.top_k)


@router.post("/query/stream")
def query_stream(body: QueryRequest, db: Session = Depends(get_db)):
    return StreamingResponse(
        answer_question_stream(db, body.question, body.top_k),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
