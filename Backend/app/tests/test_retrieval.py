from app.models import Chunk, Item, ItemStatus, SourceType
from app.services.retrieval import search_similar_chunks
from app.providers.stub import StubEmbeddingProvider


def _create_test_item_with_chunks(db):
    item = Item(
        source_type=SourceType.note,
        title="Test Item",
        raw_content="Test content.",
        status=ItemStatus.ready,
    )
    db.add(item)
    db.commit()
    db.refresh(item)

    provider = StubEmbeddingProvider()
    embedding = provider.embed("Test content.")

    import json
    chunk = Chunk(
        item_id=item.id,
        chunk_index=0,
        chunk_text="Test content.",
        embedding=json.dumps(embedding),
        char_count=12,
    )
    db.add(chunk)
    db.commit()
    return item


def test_search_no_chunks(db_session):
    provider = StubEmbeddingProvider()
    query_emb = provider.embed("test")
    results = search_similar_chunks(db_session, query_emb, top_k=5)
    assert results == []


def test_search_returns_chunks(db_session):
    _create_test_item_with_chunks(db_session)
    provider = StubEmbeddingProvider()
    query_emb = provider.embed("test")
    results = search_similar_chunks(db_session, query_emb, top_k=5)
    assert len(results) == 1
    assert results[0]["chunk_text"] == "Test content."
    assert results[0]["item_title"] == "Test Item"


def test_search_top_k(db_session):
    provider = StubEmbeddingProvider()
    for i in range(5):
        item = Item(
            source_type=SourceType.note,
            title=f"Item {i}",
            raw_content=f"Content number {i}.",
            status=ItemStatus.ready,
        )
        db_session.add(item)
        db_session.commit()
        db_session.refresh(item)

        import json
        chunk = Chunk(
            item_id=item.id,
            chunk_index=0,
            chunk_text=f"Content number {i}.",
            embedding=json.dumps(provider.embed(f"Content number {i}.")),
            char_count=len(f"Content number {i}."),
        )
        db_session.add(chunk)
    db_session.commit()

    query_emb = provider.embed("Content number 0")
    results = search_similar_chunks(db_session, query_emb, top_k=2)
    assert len(results) == 2


def test_search_none_embedding(db_session):
    _create_test_item_with_chunks(db_session)
    results = search_similar_chunks(db_session, None, top_k=5)
    assert len(results) == 1
    assert results[0]["similarity"] == 0.0
