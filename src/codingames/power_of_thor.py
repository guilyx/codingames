"""Power of Thor, episode 1: walk Thor to the light of power, diagonals allowed.

Thor can't read his own position back, so we track it ourselves.
The map is 40 x 18; (0, 0) is the top-left corner, so "S" means y + 1.
"""

from typing import NamedTuple

WIDTH, HEIGHT = 40, 18


class Move(NamedTuple):
    direction: str  # N NE E SE S SW W NW, or "" when already on the light
    x: int
    y: int


def next_move(light_x: int, light_y: int, thor_x: int, thor_y: int) -> Move:
    """One step towards the light, and where Thor ends up."""
    direction = ""
    if thor_y < light_y:
        direction, thor_y = "S", thor_y + 1
    elif thor_y > light_y:
        direction, thor_y = "N", thor_y - 1
    if thor_x < light_x:
        direction, thor_x = direction + "E", thor_x + 1
    elif thor_x > light_x:
        direction, thor_x = direction + "W", thor_x - 1
    return Move(direction, thor_x, thor_y)


def main() -> None:
    light_x, light_y, thor_x, thor_y = (int(i) for i in input().split())
    while True:
        try:
            input()  # remaining turns, unused
        except EOFError:
            return
        direction, thor_x, thor_y = next_move(light_x, light_y, thor_x, thor_y)
        print(direction)


if __name__ == "__main__":
    main()
