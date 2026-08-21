import json

from sqlalchemy.orm import Session

from app.models import Chunk, Item, ItemStatus, SourceType
from app.utils.chunking import chunk_text
from app.utils.text_extraction import fetch_url_content


async def ingest_item(db: Session, source_type: SourceType, text: str | None = None, url: str | None = None, title: str | None = None) -> Item:
    item = Item(
        source_type=source_type,
        title=title or (url if source_type == SourceType.url else None),
        source_url=url,
        raw_content=text if source_type == SourceType.note else None,
        status=ItemStatus.pending,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


async def process_item(db: Session, item_id: int, embedding_provider):
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        return

    item.status = ItemStatus.processing
    db.commit()

    try:
        if item.source_type == SourceType.url and item.source_url:
            title, content = await fetch_url_content(item.source_url)
            item.title = title
            item.raw_content = content
        else:
            content = item.raw_content or ""

        if not content or not content.strip():
            item.status = ItemStatus.failed
            item.error_message = "No content extracted"
            db.commit()
            return

        chunks = chunk_text(content)
        if not chunks:
            item.status = ItemStatus.failed
            item.error_message = "No chunks generated from content"
            db.commit()
            return

        embeddings = embedding_provider.embed_batch(chunks)

        for i, (chunk_text_content, embedding) in enumerate(zip(chunks, embeddings)):
            chunk = Chunk(
                item_id=item.id,
                chunk_index=i,
                chunk_text=chunk_text_content,
                embedding=json.dumps(embedding),
                char_count=len(chunk_text_content),
            )
            db.add(chunk)

        item.status = ItemStatus.ready
        db.commit()

    except Exception as e:
        item.status = ItemStatus.failed
        item.error_message = str(e)
        db.commit()
