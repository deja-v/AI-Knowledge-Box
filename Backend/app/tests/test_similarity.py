import math

import pytest

from app.utils.similarity import cosine_similarity


def test_identical_vectors():
    v = [1.0, 0.0, 0.0]
    assert cosine_similarity(v, v) == pytest.approx(1.0)


def test_orthogonal_vectors():
    a = [1.0, 0.0]
    b = [0.0, 1.0]
    assert cosine_similarity(a, b) == pytest.approx(0.0)


def test_opposite_vectors():
    a = [1.0, 0.0]
    b = [-1.0, 0.0]
    assert cosine_similarity(a, b) == pytest.approx(-1.0)


def test_zero_vector():
    a = [0.0, 0.0]
    b = [1.0, 0.0]
    assert cosine_similarity(a, b) == 0.0


def test_similar_vectors():
    a = [1.0, 1.0, 0.0]
    b = [1.0, 0.5, 0.0]
    score = cosine_similarity(a, b)
    assert 0.0 < score < 1.0


def test_normalized_vectors():
    a = [3.0, 4.0]
    b = [3.0, 4.0]
    assert cosine_similarity(a, b) == pytest.approx(1.0)
