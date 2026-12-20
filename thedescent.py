"""The Descent: every turn, fire at the tallest mountain so the ship never crashes into it."""

import sys

MOUNTAINS = 8


def target_mountain(heights):
    """Index of the tallest mountain (the leftmost one on a tie)."""
    return max(range(len(heights)), key=lambda i: (heights[i], -i))


def main():
    while True:
        try:
            heights = [int(input()) for _ in range(MOUNTAINS)]
        except EOFError:  # the referee closed the input: game over
            return
        print(target_mountain(heights))


if __name__ == "__main__":
    sys.exit(main())
