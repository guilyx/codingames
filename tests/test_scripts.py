"""Each solution still runs as a standalone script fed through stdin, the way CodinGame runs it."""

import json
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

import pytest

ROOT = Path(__file__).resolve().parents[1]
PKG = ROOT / "src" / "codingames"
CASES: dict[str, list[dict[str, Any]]] = json.loads((Path(__file__).parent / "cases.json").read_text())


def run(script: str, stdin: str) -> list[str]:
    # -I: isolated mode, so the file can't lean on anything but the standard library (like on CodinGame).
    result = subprocess.run(
        [sys.executable, "-I", str(PKG / script)], input=stdin, capture_output=True, text=True, check=True, timeout=10
    )
    return result.stdout.splitlines()


def test_horse_racing_duals() -> None:
    assert run("horse_racing_duals.py", "3\n5\n8\n9\n") == ["1"]


def test_temperatures() -> None:
    assert run("temperatures.py", "5\n1 -2 -8 4 5\n") == ["1"]
    assert run("temperatures.py", "0\n\n") == ["0"]
    assert run("temperatures.py", "0\n") == ["0"]


def test_the_descent_answers_every_turn() -> None:
    turns = [[1, 2, 3, 4, 5, 6, 7, 8], [1, 2, 3, 4, 5, 6, 7, 0], [9, 0, 0, 0, 0, 0, 0, 0]]
    stdin = "".join(f"{h}\n" for turn in turns for h in turn)
    assert run("the_descent.py", stdin) == ["7", "6", "0"]


def test_power_of_thor() -> None:
    assert run("power_of_thor.py", "3 1 0 0\n10\n9\n8\n") == ["SE", "E", "E"]


def test_mars_lander() -> None:
    stdin = "2\n0 100\n6999 100\n2500 2700 0 0 550 0 0\n2500 2000 0 -45 500 0 4\n"
    assert run("mars_lander.py", stdin) == ["0 0", "0 4"]


@pytest.mark.skipif(shutil.which("gcc") is None, reason="gcc not installed")
@pytest.mark.parametrize("case", CASES["horseRacingDuals"], ids=lambda c: c["note"])
def test_horse_racing_duals_c(tmp_path: Path, case: dict[str, Any]) -> None:
    binary = tmp_path / "horse_racing_duals"
    source = ROOT / "c" / "horse_racing_duals.c"
    flags = ["-std=c17", "-Wall", "-Wextra", "-Werror", "-pedantic", "-O2"]
    subprocess.run(["gcc", *flags, "-o", str(binary), str(source)], check=True)
    stdin = f"{len(case['strengths'])}\n" + "".join(f"{s}\n" for s in case["strengths"])
    result = subprocess.run([str(binary)], input=stdin, capture_output=True, text=True, check=True, timeout=10)
    assert result.stdout.strip() == str(case["expected"])
