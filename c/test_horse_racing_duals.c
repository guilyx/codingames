/* Unit test for closest_strengths(), built with ASan + UBSan in CI:
 *   gcc -std=c17 -Wall -Wextra -Werror -g -fsanitize=address,undefined \
 *       -DNO_MAIN -o test c/test_horse_racing_duals.c c/horse_racing_duals.c */
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>

int closest_strengths(int *strengths, int n);

static int failures = 0;

static void check(const char *name, int *values, int n, int expected) {
    int got = closest_strengths(values, n);
    if (got != expected) {
        fprintf(stderr, "FAIL %s: got %d, want %d\n", name, got, expected);
        failures++;
    }
}

int main(void) {
    check("statement example", (int[]){5, 8, 9}, 3, 1);
    check("weak horse far away", (int[]){1, 10, 20}, 3, 9);
    check("equal horses", (int[]){3, 3}, 2, 0);
    check("unsorted", (int[]){42, 7, 19, 30, 1}, 5, 6);
    /* The comparator must not overflow on extreme values (a - b would). */
    check("extremes", (int[]){INT_MAX, INT_MIN + 1, 0}, 3, INT_MAX);

    /* Random inputs against an O(n^2) brute force. */
    srand(1);
    for (int round = 0; round < 500; round++) {
        int n = 2 + rand() % 40;
        int values[42];
        for (int i = 0; i < n; i++) {
            values[i] = rand() % 1000;
        }
        int brute = INT_MAX;
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                int d = abs(values[i] - values[j]);
                if (d < brute) {
                    brute = d;
                }
            }
        }
        check("random", values, n, brute);
    }

    if (failures == 0) {
        puts("all horse-racing tests passed");
    }
    return failures == 0 ? EXIT_SUCCESS : EXIT_FAILURE;
}
