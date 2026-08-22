from app.core.config import settings


def get_embedding_provider():
    if settings.gemini_api_key:
        from app.providers.gemini import GeminiEmbeddingProvider
        return GeminiEmbeddingProvider()
    from app.providers.stub import StubEmbeddingProvider
    return StubEmbeddingProvider()
