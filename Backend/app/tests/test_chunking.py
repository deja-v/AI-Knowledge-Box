from app.utils.chunking import chunk_text, CHUNK_SIZE


def test_empty_text():
    assert chunk_text("") == []
    assert chunk_text("   ") == []


def test_short_text():
    result = chunk_text("Hello world")
    assert len(result) == 1
    assert result[0] == "Hello world"


def test_single_paragraph():
    text = "This is a single paragraph with some content."
    result = chunk_text(text)
    assert len(result) == 1
    assert result[0] == text


def test_multiple_paragraphs_fit():
    text = "First paragraph.\n\nSecond paragraph."
    result = chunk_text(text)
    assert len(result) == 1
    assert "First paragraph" in result[0]
    assert "Second paragraph" in result[0]


def test_multiple_paragraphs_split():
    long_para = "word " * 100
    text = f"Short.\n\n{long_para}"
    result = chunk_text(text)
    assert len(result) >= 2


def test_very_long_paragraph():
    text = " ".join(["word"] * 200)
    result = chunk_text(text)
    assert len(result) > 1
    for chunk in result:
        assert len(chunk) <= CHUNK_SIZE + 100


def test_chunk_size_respected():
    paragraphs = ["Sentence one. " * 10, "Sentence two. " * 10, "Sentence three. " * 10]
    text = "\n\n".join(paragraphs)
    result = chunk_text(text)
    for chunk in result:
        assert len(chunk) <= CHUNK_SIZE + 200


def test_preserves_content():
    text = "Important information here."
    result = chunk_text(text)
    assert any("Important information" in c for c in result)
