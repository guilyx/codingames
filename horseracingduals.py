"""Horse-racing Duals: the smallest strength difference between any two horses.

Sort, then the closest pair is always two neighbours: O(n log n).
"""

import sys
from itertools import pairwise


def closest_strengths(strengths):
    """Smallest |a - b| over all pairs. Needs at least two horses."""
    ordered = sorted(strengths)
    return min(b - a for a, b in pairwise(ordered))


def main():
    n = int(input())
    strengths = [int(input()) for _ in range(n)]
    print(closest_strengths(strengths))


if __name__ == "__main__":
    sys.exit(main())
