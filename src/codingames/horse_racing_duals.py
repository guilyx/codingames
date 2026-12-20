"""Horse-racing Duals: the smallest strength difference between any two horses.

Sort, then the closest pair is always two neighbours: O(n log n).
Self-contained (standard library only) so it pastes straight into CodinGame.
"""

from collections.abc import Iterable
from itertools import pairwise


def closest_strengths(strengths: Iterable[int]) -> int:
    """Smallest |a - b| over all pairs. Needs at least two horses."""
    ordered = sorted(strengths)
    if len(ordered) < 2:
        raise ValueError("need at least two horses")
    return min(b - a for a, b in pairwise(ordered))


def main() -> None:
    n = int(input())
    print(closest_strengths(int(input()) for _ in range(n)))


if __name__ == "__main__":
    main()
