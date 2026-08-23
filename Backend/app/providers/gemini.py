from collections.abc import Iterator

from google import genai

from app.core.config import settings
from app.providers.base import ChatProvider, EmbeddingProvider

EMBEDDING_MODEL = "gemini-embedding-001"
CHAT_MODEL = "gemini-3.6-flash"


class GeminiEmbeddingProvider(EmbeddingProvider):
    def __init__(self):
        self.client = genai.Client(api_key=settings.gemini_api_key)

    def embed(self, text: str) -> list[float]:
        result = self.client.models.embed_content(
            model=EMBEDDING_MODEL,
            contents=text,
        )
        return result.embeddings[0].values

    def embed_batch(self, texts: list[str]) -> list[list[float]]:
        result = self.client.models.embed_content(
            model=EMBEDDING_MODEL,
            contents=texts,
        )
        return [e.values for e in result.embeddings]


class GeminiChatProvider(ChatProvider):
    def __init__(self):
        self.client = genai.Client(api_key=settings.gemini_api_key)

    def chat(self, messages: list[dict[str, str]]) -> str:
        contents = []
        for msg in messages:
            contents.append(msg["content"])

        response = self.client.models.generate_content(
            model=CHAT_MODEL,
            contents=contents,
        )
        return response.text

    def chat_stream(self, messages: list[dict[str, str]]) -> Iterator[str]:
        contents = [msg["content"] for msg in messages]
        for chunk in self.client.models.generate_content_stream(
            model=CHAT_MODEL, contents=contents
        ):
            if chunk.text:
                yield chunk.text
