import hashlib
import math
import struct

from app.providers.base import EmbeddingProvider

EMBEDDING_DIM = 384


def _bytes_to_float(chunk: bytes) -> float:
    val = struct.unpack("<f", chunk[:4])[0]
    if not math.isfinite(val):
        val = 0.0
    return val


class StubEmbeddingProvider(EmbeddingProvider):
    def embed(self, text: str) -> list[float]:
        h = hashlib.sha256(text.encode()).digest()
        values = []
        for i in range(EMBEDDING_DIM):
            chunk = hashlib.sha256(h + struct.pack("<I", i)).digest()
            values.append(_bytes_to_float(chunk))
        norm = sum(v**2 for v in values) ** 0.5
        if norm > 0:
            values = [v / norm for v in values]
        return values

    def embed_batch(self, texts: list[str]) -> list[list[float]]:
        return [self.embed(t) for t in texts]
