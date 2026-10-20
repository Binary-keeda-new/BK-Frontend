import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { PrimesInRangeState, PrimesInRangeInput } from "./types";

function step(
  limit: number,
  l: number,
  r: number,
  sieve: boolean[],
  tag: string,
  explanation: string,
  fields: Partial<Omit<PrimesInRangeState, "limit" | "l" | "r" | "sieve">>,
  isFinal = false
): ExecutionStep<PrimesInRangeState> {
  return {
    state: {
      limit, l, r,
      sieve: [...sieve],
      currentPrime: fields.currentPrime ?? null,
      markingMultiple: fields.markingMultiple ?? null,
      primesInRange: fields.primesInRange ?? [],
      phase: fields.phase ?? "sieve",
    },
    tag,
    explanation,
    isFinal,
  };
}

export function runPrimesInRange(input: PrimesInRangeInput): ExecutionTrace<PrimesInRangeState> {
  const { l, r } = input;
  const steps: ExecutionStep<PrimesInRangeState>[] = [];

  if (l < 2 || r < l || r > 100) {
    steps.push(step(0, l, r, [], "error", "Enter a range with 2 ≤ L ≤ R ≤ 100.", {}, true));
    return { operationLabel: "Primes in a Range", steps };
  }

  const limit = r;
  const sieve = new Array(limit + 1).fill(false);

  steps.push(step(limit, l, r, sieve, "start", `Building a sieve up to ${limit}, then reading off the primes in [${l}, ${r}].`, { phase: "sieve" }));

  for (let p = 2; p * p <= limit; p++) {
    if (!sieve[p]) {
      steps.push(step(limit, l, r, sieve, "select-prime", `${p} is still unmarked — it's prime. Mark all its multiples starting from ${p * p}.`, { phase: "sieve", currentPrime: p }));
      for (let m = p * p; m <= limit; m += p) {
        sieve[m] = true;
        steps.push(step(limit, l, r, sieve, "mark", `Marking ${m} = ${p} × ${m / p} as composite.`, { phase: "sieve", currentPrime: p, markingMultiple: m }));
      }
    }
  }

  const primesInRange: number[] = [];
  for (let i = l; i <= r; i++) {
    if (i >= 2 && !sieve[i]) {
      primesInRange.push(i);
      steps.push(step(limit, l, r, sieve, "extract", `${i} is unmarked — it's prime and in range. Adding it.`, { phase: "extract", primesInRange: [...primesInRange] }));
    }
  }

  steps.push(
    step(limit, l, r, sieve, "done", `Primes in [${l}, ${r}]: ${primesInRange.length > 0 ? primesInRange.join(", ") : "none"}.`, {
      phase: "done", primesInRange,
    }, true)
  );

  return { operationLabel: "Primes in a Range", steps };
}

export const primesInRangeOperation: OperationDef<PrimesInRangeInput, PrimesInRangeState> = {
  id: "find",
  label: "Primes in a Range",
  description: "Build a Sieve of Eratosthenes up to R, then read off every prime that falls within [L, R].",
  run: runPrimesInRange,
  complexity: { time: { single: "O(R log log R) to build the sieve, O(R) to extract" }, space: "O(R)" },
  sourceByLanguage: {
    cpp: {
      code: `vector<int> primesInRange(int l, int r) {
    vector<bool> sieve(r + 1, false);
    for (int p = 2; (long long)p * p <= r; p++) {
        if (!sieve[p]) {
            for (int m = p * p; m <= r; m += p) {
                sieve[m] = true;
            }
        }
    }
    vector<int> result;
    for (int i = l; i <= r; i++) {
        if (i >= 2 && !sieve[i]) result.push_back(i);
    }
    return result;
}`,
      lineMap: { start: 2, "select-prime": 4, mark: 6, extract: 12, done: 14 },
    },
    python: {
      code: `def primes_in_range(l, r):
    sieve = [False] * (r + 1)
    p = 2
    while p * p <= r:
        if not sieve[p]:
            for m in range(p * p, r + 1, p):
                sieve[m] = True
        p += 1
    result = []
    for i in range(l, r + 1):
        if i >= 2 and not sieve[i]:
            result.append(i)
    return result`,
      lineMap: { start: 2, "select-prime": 5, mark: 7, extract: 12, done: 13 },
    },
    java: {
      code: `List<Integer> primesInRange(int l, int r) {
    boolean[] sieve = new boolean[r + 1];
    for (int p = 2; (long)p * p <= r; p++) {
        if (!sieve[p]) {
            for (int m = p * p; m <= r; m += p) {
                sieve[m] = true;
            }
        }
    }
    List<Integer> result = new ArrayList<>();
    for (int i = l; i <= r; i++) {
        if (i >= 2 && !sieve[i]) result.add(i);
    }
    return result;
}`,
      lineMap: { start: 2, "select-prime": 4, mark: 6, extract: 12, done: 14 },
    },
    c: {
      code: `int primesInRange(int l, int r, int* out) {
    int* sieve = (int*)calloc(r + 1, sizeof(int));
    for (int p = 2; p * p <= r; p++) {
        if (!sieve[p]) {
            for (int m = p * p; m <= r; m += p) {
                sieve[m] = 1;
            }
        }
    }
    int count = 0;
    for (int i = l; i <= r; i++) {
        if (i >= 2 && !sieve[i]) out[count++] = i;
    }
    free(sieve);
    return count;
}`,
      lineMap: { start: 2, "select-prime": 4, mark: 6, extract: 12, done: 15 },
    },
  },
};
