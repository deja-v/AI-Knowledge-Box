from abc import ABC, abstractmethod
from collections.abc import Iterator


class EmbeddingProvider(ABC):
    @abstractmethod
    def embed(self, text: str) -> list[float]:
        ...

    @abstractmethod
    def embed_batch(self, texts: list[str]) -> list[list[float]]:
        ...


class ChatProvider(ABC):
    @abstractmethod
    def chat(self, messages: list[dict[str, str]]) -> str:
        ...

    def chat_stream(self, messages: list[dict[str, str]]) -> Iterator[str]:
        yield self.chat(messages)
