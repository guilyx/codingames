# Learning notes: codingames

Five easy [CodinGame](https://www.codingame.com) puzzles solved in January 2019 (plus a C port in April), as warm-ups for competitive programming. Each one is a classic idea in disguise: sort-then-scan, a min with a tie-break, greedy choices, and a simple controller. After reading this you'll recognise those ideas in LeetCode-style problems and know their cost.

## Concept map

| Puzzle | Idea | Cost | Code |
| :--- | :--- | :--- | :--- |
| Horse-racing Duals | sort, then only neighbours can be closest | O(n log n) | [`horseracingduals.py`](../horseracingduals.py#L10-L13), [`.c`](../horseracingduals.c#L15-L25) |
| Temperatures | one-pass min with a tie-break key | O(n) | [`temperature_ep1.py`](../temperature_ep1.py#L6-L10) |
| The Descent | greedy: always shoot the tallest | O(8) per turn | [`thedescent.py`](../thedescent.py#L8-L10) |
| Power of Thor 1 | greedy on a grid, Chebyshev distance | O(1) per turn | [`powerofthor_ep1.py`](../powerofthor_ep1.py#L10-L21) |
| Mars Lander 1 | bang-bang (on/off) control | O(1) per turn | [`marslanding_ep1.py`](../marslanding_ep1.py#L11-L13) |

```mermaid
flowchart LR
  IO[stdin game loop] --> PURE[pure function per puzzle]
  PURE --> T[pytest: statement example + edge cases]
  PURE --> S[sort + adjacent scan]
  PURE --> G[greedy choice]
  PURE --> C[threshold controller]
```

Every script splits the puzzle's I/O loop (`main()`) from its logic (a pure function), so the logic is testable without a game referee. Tests: [`tests/test_puzzles.py`](../tests/test_puzzles.py).

## Flashcards

<details>
<summary><b>Q:</b> Horse-racing Duals: why does sorting make "closest pair" easy?</summary>

**A:** After sorting, for any `a < b < c`, `c - a = (c - b) + (b - a)`, which is at least either gap. So the closest pair is always two neighbours: one O(n) scan with `pairwise(ordered)`. Sort dominates: O(n log n), versus O(n²) for checking every pair.
</details>

<details>
<summary><b>Q:</b> Spot the bug (the 2019 version): <code>former = 0; for p in sorted(pi): diff.append(abs(p - former)); former = p</code></summary>

**A:** The first "gap" is between the weakest horse and an imaginary horse of strength 0. For strengths `[1, 10, 20]` it answered 1 instead of 9. It only goes unnoticed when the weakest horse's strength happens to be at least the true answer. Fix: only compare real neighbours. Test: `test_closest_strengths`, case `[1, 10, 20]`.
</details>

<details>
<summary><b>Q:</b> In C, what's wrong with the classic comparator <code>return *(int*)a - *(int*)b;</code>?</summary>

**A:** The subtraction can overflow for large values of opposite signs (e.g. `INT_MIN - 1`), which is undefined behaviour and can flip the sign. `cmp_int` in `horseracingduals.c` uses `(x > y) - (x < y)` instead. Here strengths are small, so it was latent, but it's a favourite review question.
</details>

<details>
<summary><b>Q:</b> The old C file called <code>fabs</code> without <code>#include &lt;math.h&gt;</code>. Why did that ever compile, and why not now?</summary>

**A:** Old C allowed implicit function declarations (assumed to return `int`), so `fabs` was called with the wrong return type: undefined behaviour. C99 removed the rule; GCC warns, and fails with `-Werror` (as in CI now). It also wasn't needed: after sorting, `b - a` is never negative.
</details>

<details>
<summary><b>Q:</b> The old C version sorted the diffs to get the smallest. What's the cost, and the cheaper way?</summary>

**A:** A second `qsort`: O(n log n) to find one minimum. A running `min` in the same loop is O(n) and needs no second array. Same answer, less work and memory.
</details>

<details>
<summary><b>Q:</b> Temperatures: how does <code>min(temps, key=lambda t: (abs(t), -t))</code> pick +5 over −5?</summary>

**A:** Tuples compare left to right. Both have `abs = 5`, so it compares `-t`: `-5` (for +5) is less than `5` (for −5), so +5 wins. One pass, O(n), no special case. The 2019 version did the same with a second lookup (`-closest in list_temp`), which is O(n) again.
</details>

<details>
<summary><b>Q:</b> LeetCode-style: which problem is Temperatures, almost word for word?</summary>

**A:** LeetCode 2239, "Find Closest Number to Zero": return the number closest to 0, and the larger one on a tie. Same tie-break key works.
</details>

<details>
<summary><b>Q:</b> LeetCode-style: which problem is Horse-racing Duals?</summary>

**A:** LeetCode 1200, "Minimum Absolute Difference": sort, then the minimum gap is between neighbours (that one also asks for every pair at that gap). LeetCode 530/783 are the same idea on a BST, where an in-order walk gives you the sorted order for free.
</details>

<details>
<summary><b>Q:</b> The Descent: why is "shoot the tallest mountain" enough?</summary>

**A:** The ship flies lower every pass, so the mountain that will hit it first is the tallest one. Removing the biggest threat each turn is a greedy choice, and here it's safe because a shot never makes any other mountain taller. `target_mountain` breaks ties to the leftmost, but any tallest one works.
</details>

<details>
<summary><b>Q:</b> Power of Thor: why is the number of moves <code>max(|dx|, |dy|)</code>?</summary>

**A:** A diagonal move fixes one unit of x and one of y at once. So you go diagonally until one axis matches, then straight: `max(|dx|, |dy|)` moves, the Chebyshev distance. `test_thor_reaches_the_light_in_the_fewest_moves` checks exactly that count. Same as LeetCode 1266 "Minimum Time Visiting All Points".
</details>

<details>
<summary><b>Q:</b> Power of Thor: why does the solution track Thor's position itself?</summary>

**A:** Each turn the game only gives the remaining turns, not Thor's position. So `main()` keeps `thor_x, thor_y` and updates them with each move (`next_move` returns the new position). Forget to update and Thor walks past the light forever.
</details>

<details>
<summary><b>Q:</b> In this puzzle's grid, why does "S" mean <code>y + 1</code>?</summary>

**A:** Screen coordinates: (0, 0) is the top-left corner and y grows downwards. Mixing this up with maths coordinates (y up) is the most common bug in grid puzzles.
</details>

<details>
<summary><b>Q:</b> Mars Lander 1: what kind of controller is <code>4 if v_speed &lt;= -40 else 0</code>?</summary>

**A:** Bang-bang (on/off) control, like a basic thermostat: full power past a threshold, nothing below it. Simple and fuel-cheap, but it oscillates around the threshold instead of settling. Episode 2+ needs a smoother one (e.g. a PID controller).
</details>

<details>
<summary><b>Q:</b> Why move each puzzle's logic out of the <code>while True</code> loop into a function?</summary>

**A:** So you can test it. CodinGame scripts read stdin forever; a pure function like `next_move(light_x, light_y, thor_x, thor_y)` can be called with any input and checked by pytest. `main()` stays a thin I/O shell, and returns on `EOFError` so it can also be driven from a test.
</details>

<details>
<summary><b>Q:</b> How do you test a solution without the official test cases?</summary>

**A:** Three layers, all in `tests/test_puzzles.py`: the statement's own example (e.g. horses `5 8 9` → 1), hand-made edge cases (ties, empty input, a far-away weakest horse), and a brute-force oracle on random inputs (`test_closest_strengths_matches_brute_force` compares with checking every pair).
</details>

## Try it yourself

1. **Make Horse-racing O(n) when strengths are small.** Strengths are bounded integers.
   <details><summary>Hint</summary>Counting sort or a boolean array over the value range. If a value appears twice, the answer is 0 immediately.</details>

2. **Return the pair, not just the gap.** Change `closest_strengths` to also return which two strengths are closest.
   <details><summary>Hint</summary>`min(pairwise(ordered), key=lambda p: p[1] - p[0])`.</details>

3. **Temperatures with a heap.** Return the k readings closest to zero.
   <details><summary>Hint</summary>`heapq.nsmallest(k, temps, key=lambda t: (abs(t), -t))`: O(n log k).</details>

4. **Mars Lander with less fuel.** Write a small simulation (gravity ≈ 3.711 m/s² on Mars) and try thresholds other than −40 m/s. Does landing still stay under 40 m/s?
   <details><summary>Hint</summary>Thrust power in the game can't jump from 0 to 4 in one turn, so model the ramp. Check the puzzle statement for the exact rules before trusting your sim.</details>

5. **Port another one to C.** Temperatures is a good candidate: the tie-break is a nice exercise without tuples.
   <details><summary>Hint</summary>Track `best`; replace it when `abs(t) < abs(best)` or `abs(t) == abs(best) && t > best`.</details>

## Go deeper

- Cormen, Leiserson, Rivest, Stein, *Introduction to Algorithms* (CLRS): ch. 8 "Sorting in Linear Time" (for exercise 1) and ch. 16 "Greedy Algorithms".
- Python docs: [`itertools.pairwise`](https://docs.python.org/3/library/itertools.html#itertools.pairwise), [`min` with `key`](https://docs.python.org/3/library/functions.html#min), [`heapq`](https://docs.python.org/3/library/heapq.html).
- Kernighan & Ritchie, *The C Programming Language*, 2nd ed.: §5.11 "Pointers to Functions" (a sort that takes a comparator, like `qsort`).
- Steven Halim & Felix Halim, *Competitive Programming*: the standard book for this kind of puzzle.
- Åström & Murray, *Feedback Systems*: on/off versus PID control, free from the authors.
