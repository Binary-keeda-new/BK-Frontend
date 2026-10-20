import type { SourceByLanguage } from "@/lib/engine/types";

export const naiveCode: SourceByLanguage = {
  cpp: {
    code: `int countSetBitsNaive(int n) {
    int count = 0;
    for (int i = 7; i >= 0; i--) {
        if ((n >> i) & 1) {
            count++;
        }
    }
    return count;
}`,
    lineMap: { start: 2, check: 4, done: 8 },
  },
  python: {
    code: `def count_set_bits_naive(n):
    count = 0
    for i in range(7, -1, -1):
        if (n >> i) & 1:
            count += 1
    return count`,
    lineMap: { start: 2, check: 4, done: 6 },
  },
  java: {
    code: `int countSetBitsNaive(int n) {
    int count = 0;
    for (int i = 7; i >= 0; i--) {
        if (((n >> i) & 1) == 1) {
            count++;
        }
    }
    return count;
}`,
    lineMap: { start: 2, check: 4, done: 8 },
  },
  c: {
    code: `int countSetBitsNaive(int n) {
    int count = 0;
    for (int i = 7; i >= 0; i--) {
        if ((n >> i) & 1) {
            count++;
        }
    }
    return count;
}`,
    lineMap: { start: 2, check: 4, done: 8 },
  },
};

export const kernighanCode: SourceByLanguage = {
  cpp: {
    code: `int countSetBitsKernighan(int n) {
    int count = 0;
    while (n != 0) {
        n = n & (n - 1);
        count++;
    }
    return count;
}`,
    lineMap: { start: 2, clear: 4, done: 7 },
  },
  python: {
    code: `def count_set_bits_kernighan(n):
    count = 0
    while n != 0:
        n = n & (n - 1)
        count += 1
    return count`,
    lineMap: { start: 2, clear: 4, done: 6 },
  },
  java: {
    code: `int countSetBitsKernighan(int n) {
    int count = 0;
    while (n != 0) {
        n = n & (n - 1);
        count++;
    }
    return count;
}`,
    lineMap: { start: 2, clear: 4, done: 7 },
  },
  c: {
    code: `int countSetBitsKernighan(int n) {
    int count = 0;
    while (n != 0) {
        n = n & (n - 1);
        count++;
    }
    return count;
}`,
    lineMap: { start: 2, clear: 4, done: 7 },
  },
};
