# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [2.0.0] - 2026-12-20

### Added

- Step-through visualiser for all five puzzles (Vite + TypeScript, `web/`), deployed to GitHub Pages.
- `tests/cases.json`, shared by the Python tests and the web port's Vitest suite.
- Hypothesis property tests; C unit test run under AddressSanitizer and UBSan; cppcheck and clang-format in CI.
- uv project (`pyproject.toml`, `uv.lock`), `mypy --strict`, ruff.
- Learning notes with flashcards (`docs/LEARNING.md`), Dependabot, editorconfig, contributing guide, security policy.

### Fixed

- Horse-racing Duals (Python and C) compared the weakest horse with an imaginary horse of strength 0:
  `[1, 10, 20]` gave 1 instead of 9.
- C: undeclared `fabs`, an overflow-prone comparator, a needless second sort, VLAs.

### Changed

- Solutions moved to `src/codingames/` with snake_case names; C moved to `c/` (C17).

## [1.0.0] - 2019

- Original solutions.
