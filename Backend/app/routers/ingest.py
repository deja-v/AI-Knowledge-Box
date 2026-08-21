from fastapi import APIRouter, BackgroundTasks, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import SourceType
from app.schemas import IngestNoteRequest, IngestUrlRequest, IngestResponse
from app.services.ingestion import ingest_item, process_item

router = APIRouter(prefix="/api/v1", tags=["ingest"])


def get_embedding_provider():
    from app.providers.stub import StubEmbeddingProvider
    return StubEmbeddingProvider()


@router.post("/ingest", response_model=IngestResponse)
async def ingest(
    body: IngestNoteRequest | IngestUrlRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    if body.type == "note":
        item = await ingest_item(
            db,
            source_type=SourceType.note,
            text=body.text,
            title=body.title,
        )
    elif body.type == "url":
        item = await ingest_item(
            db,
            source_type=SourceType.url,
            url=body.url,
            title=body.title,
        )
    else:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="type must be 'note' or 'url'")

    provider = get_embedding_provider()
    background_tasks.add_task(process_item, db, item.id, provider)

    return IngestResponse(
        id=item.id,
        source_type=item.source_type.value,
        status=item.status.value,
        title=item.title,
        source_url=item.source_url,
        created_at=item.created_at.isoformat(),
        updated_at=item.updated_at.isoformat(),
    )
