"""Temperatures: the reading closest to zero; on a tie, the positive one wins. No readings: 0."""

from collections.abc import Sequence


def closest_to_zero(temperatures: Sequence[int]) -> int:
    if not temperatures:
        return 0
    # Sort key: distance to zero first, then prefer the positive value (-t is smaller for t > 0).
    return min(temperatures, key=lambda t: (abs(t), -t))


def main() -> None:
    int(input())  # n, implied by the next line
    try:
        line = input()
    except EOFError:  # n = 0 may come with no second line at all
        line = ""
    print(closest_to_zero([int(t) for t in line.split()]))


if __name__ == "__main__":
    main()
