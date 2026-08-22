from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.query import QueryRequest, QueryResponse
from app.services.query import answer_question

router = APIRouter(prefix="/api/v1", tags=["query"])


@router.post("/query", response_model=QueryResponse)
def query(body: QueryRequest, db: Session = Depends(get_db)):
    return answer_question(db, body.question, body.top_k)
