"""Mars Lander, episode 1: land on flat ground straight below, gently enough.

Rule from the puzzle's own hint: full thrust when falling at 40 m/s or faster, else none.
"""

import sys

MAX_SAFE_FALL = -40  # m/s, vertical speed


def thrust(v_speed):
    """Thrust power (0..4) for the current vertical speed (negative = falling)."""
    return 4 if v_speed <= MAX_SAFE_FALL else 0


def main():
    surface_n = int(input())
    for _ in range(surface_n):
        input()  # land_x land_y: the ground below is flat in episode 1, so unused
    while True:
        try:
            _x, _y, _h_speed, v_speed, _fuel, _rotate, _power = (int(i) for i in input().split())
        except EOFError:
            return
        print(0, thrust(v_speed))  # rotation stays 0 in episode 1


if __name__ == "__main__":
    sys.exit(main())
