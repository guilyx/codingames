"""Each puzzle's logic against shared cases (tests/cases.json, also used by the web port), plus properties."""

import itertools
import json
from pathlib import Path
from typing import Any

import pytest
from hypothesis import given
from hypothesis import strategies as st

from codingames.horse_racing_duals import closest_strengths
from codingames.mars_lander import thrust
from codingames.power_of_thor import HEIGHT, WIDTH, next_move
from codingames.temperatures import closest_to_zero
from codingames.the_descent import target_mountain

CASES: dict[str, list[dict[str, Any]]] = json.loads((Path(__file__).parent / "cases.json").read_text())


def ids(puzzle: str) -> list[str]:
    return [str(c.get("note", i)) for i, c in enumerate(CASES[puzzle])]


# --- Horse-racing Duals ------------------------------------------------------


@pytest.mark.parametrize("case", CASES["horseRacingDuals"], ids=ids("horseRacingDuals"))
def test_closest_strengths(case: dict[str, Any]) -> None:
    assert closest_strengths(case["strengths"]) == case["expected"]


@given(st.lists(st.integers(min_value=0, max_value=10_000_000), min_size=2, max_size=50))
def test_closest_strengths_matches_brute_force(strengths: list[int]) -> None:
    brute = min(abs(a - b) for a, b in itertools.combinations(strengths, 2))
    assert closest_strengths(strengths) == brute


def test_closest_strengths_needs_two_horses() -> None:
    with pytest.raises(ValueError, match="two"):
        closest_strengths([4])


# --- Temperatures ------------------------------------------------------------


@pytest.mark.parametrize("case", CASES["temperatures"], ids=ids("temperatures"))
def test_closest_to_zero(case: dict[str, Any]) -> None:
    assert closest_to_zero(case["temperatures"]) == case["expected"]


@given(st.lists(st.integers(min_value=-273, max_value=5526)))
def test_closest_to_zero_properties(temps: list[int]) -> None:
    best = closest_to_zero(temps)
    if not temps:
        assert best == 0
        return
    assert best in temps
    assert all(abs(best) <= abs(t) for t in temps)
    if -best in temps:
        assert best >= 0


# --- The Descent -------------------------------------------------------------


@pytest.mark.parametrize("case", CASES["theDescent"], ids=ids("theDescent"))
def test_target_mountain(case: dict[str, Any]) -> None:
    assert target_mountain(case["heights"]) == case["expected"]


@given(st.lists(st.integers(min_value=0, max_value=9), min_size=8, max_size=8))
def test_target_is_a_tallest_mountain(heights: list[int]) -> None:
    i = target_mountain(heights)
    assert heights[i] == max(heights)
    assert heights.index(max(heights)) == i


# --- Power of Thor -----------------------------------------------------------


def walk(light: tuple[int, int], thor: tuple[int, int]) -> list[str]:
    """Follow next_move until Thor stands on the light. Returns the moves."""
    moves: list[str] = []
    x, y = thor
    while (x, y) != light:
        direction, x, y = next_move(*light, x, y)
        moves.append(direction)
        assert 0 <= x < WIDTH, "Thor walked off the map"
        assert 0 <= y < HEIGHT, "Thor walked off the map"
        assert len(moves) <= WIDTH, "Thor is lost"
    return moves


def chebyshev(a: tuple[int, int], b: tuple[int, int]) -> int:
    return max(abs(a[0] - b[0]), abs(a[1] - b[1]))


@pytest.mark.parametrize("case", CASES["powerOfThor"], ids=ids("powerOfThor"))
def test_thor_reaches_the_light_in_the_fewest_moves(case: dict[str, Any]) -> None:
    light = (case["light"][0], case["light"][1])
    thor = (case["thor"][0], case["thor"][1])
    moves = walk(light, thor)
    assert len(moves) == chebyshev(light, thor)
    assert set(moves) <= {"N", "NE", "E", "SE", "S", "SW", "W", "NW"}


points = st.tuples(st.integers(0, WIDTH - 1), st.integers(0, HEIGHT - 1))


@given(points, points)
def test_thor_always_takes_the_shortest_path(light: tuple[int, int], thor: tuple[int, int]) -> None:
    assert len(walk(light, thor)) == chebyshev(light, thor)


def test_thor_directions() -> None:
    assert next_move(10, 10, 5, 5) == ("SE", 6, 6)
    assert next_move(0, 0, 5, 5) == ("NW", 4, 4)
    assert next_move(5, 0, 5, 5) == ("N", 5, 4)
    assert next_move(9, 5, 5, 5).direction == "E"


# --- Mars Lander -------------------------------------------------------------


@pytest.mark.parametrize("case", CASES["marsLander"], ids=lambda c: f"v={c['vSpeed']}")
def test_thrust(case: dict[str, Any]) -> None:
    assert thrust(case["vSpeed"]) == case["power"]
