/* Horse-racing Duals: the smallest strength difference between any two horses.
 * Sort, then the closest pair is always two neighbours: O(n log n). */
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>

/* Compare without subtracting: a - b can overflow for large ints of opposite sign. */
static int cmp_int(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y);
}

/* Sorts `strengths` in place. Needs n >= 2. */
int closest_strengths(int *strengths, int n) {
    qsort(strengths, (size_t)n, sizeof(int), cmp_int);
    int best = INT_MAX;
    for (int i = 1; i < n; i++) {
        int d = strengths[i] - strengths[i - 1];
        if (d < best) {
            best = d;
        }
    }
    return best;
}

#ifndef NO_MAIN
int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n < 2) {
        return 1;
    }
    int *strengths = malloc((size_t)n * sizeof(int));
    if (strengths == NULL) {
        return 1;
    }
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &strengths[i]) != 1) {
            free(strengths);
            return 1;
        }
    }
    printf("%d\n", closest_strengths(strengths, n));
    free(strengths);
    return 0;
}
#endif
