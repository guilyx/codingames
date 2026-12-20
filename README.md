# codingames

Five easy [CodinGame](https://www.codingame.com) puzzles, solved in typed Python (and one in C), tested, and visualised step by step in the browser.

[![CI](https://github.com/guilyx/codingames/actions/workflows/ci.yml/badge.svg)](https://github.com/guilyx/codingames/actions/workflows/ci.yml)
[![Pages](https://github.com/guilyx/codingames/actions/workflows/pages.yml/badge.svg)](https://github.com/guilyx/codingames/actions/workflows/pages.yml)
[![Visualiser](https://img.shields.io/badge/visualiser-live-8b95f0?style=flat)](https://guilyx.github.io/codingames/)
[![Python](https://img.shields.io/badge/python-3.12%2B-8b95f0?style=flat)](pyproject.toml)

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/visualiser-light.png">
  <img alt="Visualiser on Power of Thor: Thor's path goes diagonally, then straight east towards the light, step 15 of 28" src="docs/visualiser.png">
</picture>

**Visualiser:** https://guilyx.github.io/codingames/

## Learn from this project

[**docs/LEARNING.md**](docs/LEARNING.md): the classic idea behind each puzzle (sort-then-scan, tie-break keys, greedy, on/off control), its cost, the LeetCode problems it maps to, and how the tests are built. 19 flashcards and 6 exercises.

## Puzzles

| Puzzle | Python | Idea |
| :--- | :--- | :--- |
| Horse-racing Duals | [`horse_racing_duals.py`](src/codingames/horse_racing_duals.py), [C](c/horse_racing_duals.c) | sort, smallest gap between neighbours |
| Temperatures | [`temperatures.py`](src/codingames/temperatures.py) | closest to zero, positive wins ties |
| The Descent | [`the_descent.py`](src/codingames/the_descent.py) | shoot the tallest mountain |
| Power of Thor 1 | [`power_of_thor.py`](src/codingames/power_of_thor.py) | step towards the light, diagonals first |
| Mars Lander 1 | [`mars_lander.py`](src/codingames/mars_lander.py) | full thrust past −40 m/s |

Each file uses only the standard library, so it still pastes straight into CodinGame. The logic is a pure, typed function; `main()` only reads stdin and prints.

## Run

```bash
printf '3\n5\n8\n9\n' | python src/codingames/horse_racing_duals.py   # 1
gcc -std=c17 -Wall -Wextra -Werror -o hrd c/horse_racing_duals.c
printf '3\n5\n8\n9\n' | ./hrd                                         # 1
cd web && npm ci && npm run dev                                       # the visualiser
```

## Develop

Needs [uv](https://docs.astral.sh/uv/) (Python 3.12+), gcc, and Node 22 for the web part.

```bash
uv sync
uv run ruff check . && uv run ruff format --check . && uv run mypy && uv run pytest
cd web && npm run check && npm run build
```

Test cases live in [`tests/cases.json`](tests/cases.json) and are shared by pytest and Vitest, so the Python and the web port must agree. CI also builds the C with sanitizers and runs cppcheck and clang-format. See [CONTRIBUTING.md](CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md).
