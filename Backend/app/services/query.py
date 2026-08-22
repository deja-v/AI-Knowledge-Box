from sqlalchemy.orm import Session

from app.core.config import settings
from app.providers import get_embedding_provider
from app.schemas.query import Citation, QueryResponse
from app.services.retrieval import search_similar_chunks


def _build_prompt(question: str, chunks: list[dict]) -> str:
    context_parts = []
    for i, chunk in enumerate(chunks, 1):
        source = chunk["item_title"] or f"Item #{chunk['item_id']}"
        context_parts.append(f"[Source {i}: {source}]\n{chunk['chunk_text']}")

    context = "\n\n".join(context_parts)

    return (
        "You are a helpful assistant that answers questions based on the provided context.\n"
        "If the context does not contain enough information to answer, say so.\n"
        "Always cite your sources when possible.\n\n"
        f"Context:\n{context}\n\n"
        f"Question: {question}\n\n"
        "Answer:"
    )


def answer_question(db: Session, question: str, top_k: int = 5) -> QueryResponse:
    embedding_provider = get_embedding_provider()
    query_embedding = embedding_provider.embed(question)
    chunks = search_similar_chunks(db, query_embedding, top_k=top_k)

    if not chunks:
        return QueryResponse(
            answer="No knowledge base items found. Please ingest some notes or URLs first.",
            citations=[],
        )

    citations = [
        Citation(
            chunk_text=c["chunk_text"],
            item_id=c["item_id"],
            item_title=c["item_title"],
            source_url=c["source_url"],
            similarity=c["similarity"],
        )
        for c in chunks
    ]

    if not settings.gemini_api_key:
        source_list = "\n".join(
            f"- {c.item_title or 'Untitled'} (similarity: {c.similarity})"
            for c in citations
        )
        return QueryResponse(
            answer=f"Found {len(citations)} relevant sources, but no LLM provider is configured (GEMINI_API_KEY is empty). Retrieved sources:\n{source_list}",
            citations=citations,
        )

    try:
        from app.providers.gemini import GeminiChatProvider

        prompt = _build_prompt(question, chunks)
        chat_provider = GeminiChatProvider()
        answer = chat_provider.chat([{"role": "user", "content": prompt}])

        return QueryResponse(answer=answer, citations=citations)

    except Exception as e:
        return QueryResponse(
            answer=f"Error calling LLM provider: {str(e)}",
            citations=citations,
        )
