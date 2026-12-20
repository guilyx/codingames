"""The Descent: every turn, fire at the tallest mountain so the ship never crashes into it."""

from collections.abc import Sequence

MOUNTAINS = 8


def target_mountain(heights: Sequence[int]) -> int:
    """Index of the tallest mountain (the leftmost one on a tie)."""
    if not heights:
        raise ValueError("no mountains")
    return max(range(len(heights)), key=lambda i: (heights[i], -i))


def main() -> None:
    while True:
        try:
            heights = [int(input()) for _ in range(MOUNTAINS)]
        except EOFError:  # the referee closed the input: game over
            return
        print(target_mountain(heights))


if __name__ == "__main__":
    main()
