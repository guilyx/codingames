# codingames

My solutions to five easy [CodinGame](https://www.codingame.com) puzzles, in Python (and one in C), each with tests.

[![CI](https://github.com/guilyx/codingames/actions/workflows/ci.yml/badge.svg)](https://github.com/guilyx/codingames/actions/workflows/ci.yml)
[![Python](https://img.shields.io/badge/python-3.12-8b95f0?style=flat)](.github/workflows/ci.yml)
[![C11](https://img.shields.io/badge/C-C11-8b95f0?style=flat)](horseracingduals.c)

## Learn from this project

[**docs/LEARNING.md**](docs/LEARNING.md): the classic idea behind each puzzle (sort-then-scan, tie-break keys, greedy, on/off control), its cost, and the LeetCode problems it maps to. 15 flashcards and 5 exercises.

## Puzzles

| Puzzle | File | Idea |
| :--- | :--- | :--- |
| Horse-racing Duals | [`horseracingduals.py`](horseracingduals.py), [`.c`](horseracingduals.c) | sort, smallest gap between neighbours |
| Temperatures | [`temperature_ep1.py`](temperature_ep1.py) | closest to zero, positive wins ties |
| The Descent | [`thedescent.py`](thedescent.py) | shoot the tallest mountain |
| Power of Thor 1 | [`powerofthor_ep1.py`](powerofthor_ep1.py) | step towards the light, diagonals first |
| Mars Lander 1 | [`marslanding_ep1.py`](marslanding_ep1.py) | full thrust past −40 m/s |

Each file still pastes straight into CodinGame. The logic lives in a pure function, and `main()` only reads stdin and prints.

## Run

```bash
printf '3\n5\n8\n9\n' | python horseracingduals.py          # 1
gcc -std=c11 -Wall -Werror -o horseracingduals horseracingduals.c
printf '3\n5\n8\n9\n' | ./horseracingduals                  # 1
```

## Test

```bash
pip install pytest ruff
ruff check . && ruff format --check .
pytest -q
```
