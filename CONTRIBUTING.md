# Contributing

Small study project, light process.

- Python 3.12+ with [uv](https://docs.astral.sh/uv/), gcc for the C file, Node 22 (`.nvmrc`) for `web/`.
- Keep each `src/codingames/*.py` file standard-library only: it must still paste into CodinGame.
- A logic change goes in the Python and in its port in `web/src/puzzles/`. Add the case to
  `tests/cases.json` and both test suites check it.
- Before pushing:

  ```bash
  uv run ruff check . && uv run ruff format --check . && uv run mypy && uv run pytest
  clang-format --dry-run --Werror c/*.c
  cd web && npm run check && npm run build
  ```

- If a change makes `docs/LEARNING.md` wrong (a line link, a flashcard answer), fix it in the same PR.
- Commit messages: [Conventional Commits](https://www.conventionalcommits.org/).

Security issues go through [SECURITY.md](SECURITY.md), not public issues.
