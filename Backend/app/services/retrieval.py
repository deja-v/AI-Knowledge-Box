import json

from sqlalchemy.orm import Session

from app.models import Chunk
from app.utils.similarity import cosine_similarity


def search_similar_chunks(db: Session, query_embedding: list[float] | None, top_k: int = 5) -> list[dict]:
    chunks = (
        db.query(Chunk)
        .filter(Chunk.embedding.isnot(None))
        .all()
    )

    if not chunks:
        return []

    if query_embedding is None:
        top = chunks[:top_k]
        return [
            {
                "chunk_text": c.chunk_text,
                "item_id": c.item_id,
                "item_title": c.item.title if c.item else None,
                "source_url": c.item.source_url if c.item else None,
                "similarity": 0.0,
            }
            for c in top
        ]

    scored: list[tuple[Chunk, float]] = []
    for chunk in chunks:
        chunk_embedding = json.loads(chunk.embedding)
        score = cosine_similarity(query_embedding, chunk_embedding)
        scored.append((chunk, score))

    scored.sort(key=lambda x: x[1], reverse=True)
    top = scored[:top_k]

    results = []
    for chunk, score in top:
        item = chunk.item
        results.append({
            "chunk_text": chunk.chunk_text,
            "item_id": chunk.item_id,
            "item_title": item.title if item else None,
            "source_url": item.source_url if item else None,
            "similarity": round(score, 4),
        })

    return results
