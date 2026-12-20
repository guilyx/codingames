"""Each puzzle's logic as a pure function, plus one end-to-end run per script through stdin."""

import itertools
import random
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

from horseracingduals import closest_strengths
from marslanding_ep1 import thrust
from powerofthor_ep1 import next_move
from temperature_ep1 import closest_to_zero
from thedescent import target_mountain

ROOT = Path(__file__).resolve().parents[1]


def run(script, stdin):
    result = subprocess.run(
        [sys.executable, str(ROOT / script)], input=stdin, capture_output=True, text=True, check=True, timeout=10
    )
    return result.stdout.split("\n")[:-1]


# --- Horse-racing Duals ------------------------------------------------------


@pytest.mark.parametrize(
    ("strengths", "expected"),
    [
        ([5, 8, 9], 1),  # the example in the puzzle statement
        ([1, 10, 20], 9),  # the 2019 version answered 1 here: it compared the weakest horse with 0
        ([3, 3], 0),
        ([10_000_000, 0], 10_000_000),
        ([42, 7, 19, 30, 1], 6),
    ],
)
def test_closest_strengths(strengths, expected):
    assert closest_strengths(strengths) == expected


def test_closest_strengths_matches_brute_force():
    rng = random.Random(0)
    for _ in range(200):
        strengths = [rng.randint(0, 1000) for _ in range(rng.randint(2, 30))]
        brute = min(abs(a - b) for a, b in itertools.combinations(strengths, 2))
        assert closest_strengths(strengths) == brute


def test_horseracing_script():
    assert run("horseracingduals.py", "3\n5\n8\n9\n") == ["1"]


@pytest.mark.skipif(shutil.which("gcc") is None, reason="gcc not installed")
@pytest.mark.parametrize(("stdin", "expected"), [("3\n5\n8\n9\n", "1"), ("3\n1\n10\n20\n", "9"), ("2\n7\n7\n", "0")])
def test_horseracing_c(tmp_path, stdin, expected):
    binary = tmp_path / "horseracingduals"
    subprocess.run(
        ["gcc", "-std=c11", "-Wall", "-Wextra", "-Werror", "-O2", "-o", str(binary), str(ROOT / "horseracingduals.c")],
        check=True,
    )
    result = subprocess.run([str(binary)], input=stdin, capture_output=True, text=True, check=True, timeout=10)
    assert result.stdout.strip() == expected


# --- Temperatures ------------------------------------------------------------


@pytest.mark.parametrize(
    ("temperatures", "expected"),
    [
        ([1, -2, -8, 4, 5], 1),  # the example in the puzzle statement
        ([], 0),  # no readings
        ([-5, 5], 5),  # tie: the positive one wins
        ([5, -5], 5),  # whatever the order
        ([-12, -5, -137], -5),
        ([-273], -273),
    ],
)
def test_closest_to_zero(temperatures, expected):
    assert closest_to_zero(temperatures) == expected


def test_temperature_script():
    assert run("temperature_ep1.py", "5\n1 -2 -8 4 5\n") == ["1"]
    assert run("temperature_ep1.py", "0\n\n") == ["0"]
    assert run("temperature_ep1.py", "0\n") == ["0"]


# --- The Descent -------------------------------------------------------------


@pytest.mark.parametrize(
    ("heights", "expected"),
    [
        ([9, 8, 7, 6, 5, 4, 3, 2], 0),
        ([0, 0, 0, 0, 0, 0, 0, 7], 7),
        ([3, 7, 2, 7, 0, 0, 0, 0], 1),  # tie: leftmost
        ([0, 0, 0, 0, 0, 0, 0, 0], 0),
    ],
)
def test_target_mountain(heights, expected):
    assert target_mountain(heights) == expected


def test_descent_script_answers_every_turn():
    turns = [[1, 2, 3, 4, 5, 6, 7, 8], [1, 2, 3, 4, 5, 6, 7, 0], [9, 0, 0, 0, 0, 0, 0, 0]]
    stdin = "".join(f"{h}\n" for turn in turns for h in turn)
    assert run("thedescent.py", stdin) == ["7", "6", "0"]


# --- Power of Thor -----------------------------------------------------------


def walk(light, thor):
    """Follow next_move until Thor stands on the light. Returns the moves."""
    moves = []
    x, y = thor
    while (x, y) != light:
        direction, x, y = next_move(*light, x, y)
        moves.append(direction)
        assert 0 <= x < 40 and 0 <= y < 18, "Thor walked off the map"
        assert len(moves) <= 40, "Thor is lost"
    return moves


@pytest.mark.parametrize(
    ("light", "thor"),
    [((31, 4), (5, 4)), ((31, 4), (31, 17)), ((0, 17), (31, 4)), ((36, 17), (0, 0)), ((5, 5), (5, 5))],
)
def test_thor_reaches_the_light_in_the_fewest_moves(light, thor):
    moves = walk(light, thor)
    # With diagonals, the shortest path is the Chebyshev distance.
    assert len(moves) == max(abs(light[0] - thor[0]), abs(light[1] - thor[1]))
    assert all(m in {"N", "NE", "E", "SE", "S", "SW", "W", "NW"} for m in moves)


def test_thor_directions():
    assert next_move(10, 10, 5, 5) == ("SE", 6, 6)
    assert next_move(0, 0, 5, 5) == ("NW", 4, 4)
    assert next_move(5, 0, 5, 5) == ("N", 5, 4)
    assert next_move(9, 5, 5, 5) == ("E", 6, 5)


def test_thor_script():
    assert run("powerofthor_ep1.py", "3 1 0 0\n10\n9\n8\n") == ["SE", "E", "E"]


# --- Mars Lander -------------------------------------------------------------


@pytest.mark.parametrize(("v_speed", "power"), [(0, 0), (-39, 0), (-40, 4), (-41, 4), (-100, 4), (15, 0)])
def test_thrust(v_speed, power):
    assert thrust(v_speed) == power


def test_marslanding_script():
    stdin = "2\n0 100\n6999 100\n2500 2700 0 0 550 0 0\n2500 2000 0 -45 500 0 4\n"
    assert run("marslanding_ep1.py", stdin) == ["0 0", "0 4"]
