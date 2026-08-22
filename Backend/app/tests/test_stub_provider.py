from app.providers.stub import StubEmbeddingProvider, EMBEDDING_DIM


def test_same_text_same_embedding():
    p = StubEmbeddingProvider()
    a = p.embed("hello world")
    b = p.embed("hello world")
    assert a == b


def test_different_text_different_embedding():
    p = StubEmbeddingProvider()
    a = p.embed("hello world")
    b = p.embed("goodbye world")
    assert a != b


def test_embedding_dimension():
    p = StubEmbeddingProvider()
    emb = p.embed("test")
    assert len(emb) == EMBEDDING_DIM


def test_embedding_normalized():
    p = StubEmbeddingProvider()
    emb = p.embed("test text here")
    norm = sum(v**2 for v in emb) ** 0.5
    assert abs(norm - 1.0) < 1e-6


def test_no_nan_values():
    p = StubEmbeddingProvider()
    for text in ["hello", "world", "test", "a" * 1000]:
        emb = p.embed(text)
        assert not any(v != v for v in emb)


def test_embed_batch():
    p = StubEmbeddingProvider()
    texts = ["hello", "world", "test"]
    result = p.embed_batch(texts)
    assert len(result) == 3
    assert all(len(e) == EMBEDDING_DIM for e in result)
    assert result[0] == p.embed("hello")
    assert result[1] == p.embed("world")
