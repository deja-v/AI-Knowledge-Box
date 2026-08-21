import json
import random

from app.providers.base import EmbeddingProvider


class StubEmbeddingProvider(EmbeddingProvider):
    def embed(self, text: str) -> list[float]:
        return [random.random() for _ in range(384)]

    def embed_batch(self, texts: list[str]) -> list[list[float]]:
        return [self.embed(t) for t in texts]
