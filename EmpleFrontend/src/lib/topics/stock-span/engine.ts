import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { StockSpanState, SpanStackItem, StockSpanInput } from "./types";

function step(
  prices: number[],
  index: number | null,
  stack: SpanStackItem[],
  spans: (number | null)[],
  highlightId: number | null,
  kind: StockSpanState["kind"],
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<StockSpanState> {
  return {
    state: { prices: [...prices], index, stack: [...stack], spans: [...spans], highlightId, kind },
    tag,
    explanation,
    isFinal,
  };
}

export function runStockSpan(input: StockSpanInput): ExecutionTrace<StockSpanState> {
  const prices = input.prices;
  const steps: ExecutionStep<StockSpanState>[] = [];
  const stack: SpanStackItem[] = [];
  const spans: (number | null)[] = prices.map(() => null);
  let nextId = 1;

  steps.push(step(prices, null, stack, spans, null, "none", "start", "Scanning prices left to right with a monotonically decreasing stack of day indices."));

  for (let i = 0; i < prices.length; i++) {
    while (stack.length > 0 && stack[stack.length - 1].price <= prices[i]) {
      const popped = stack.pop()!;
      steps.push(
        step(prices, i, stack, spans, popped.id, "removed", "pop", `Day ${popped.index} (price ${popped.price}) is ≤ today's price (${prices[i]}) — pop it, it's dominated.`)
      );
    }
    const prevIndex = stack.length > 0 ? stack[stack.length - 1].index : -1;
    const span = i - prevIndex;
    spans[i] = span;
    const item: SpanStackItem = { id: nextId++, index: i, price: prices[i] };
    stack.push(item);
    steps.push(
      step(prices, i, stack, spans, item.id, "new", "compute", `Span for day ${i} = ${i} - ${prevIndex} = ${span}. Push day ${i}.`)
    );
  }

  steps.push(step(prices, null, stack, spans, null, "none", "done", `All spans computed: [${spans.join(", ")}].`, true));
  return { operationLabel: "Compute Spans", steps };
}

export const stockSpanOperation: OperationDef<StockSpanInput, StockSpanState> = {
  id: "compute-spans",
  label: "Compute Spans",
  description: "For each day, find how many consecutive days (including today) the price stayed ≤ today's price, using a stack of indices with decreasing prices.",
  run: runStockSpan,
  complexity: {
    time: { single: "O(n) amortized — every index is pushed and popped at most once" },
    space: "O(n) worst case (strictly increasing prices)",
  },
  sourceByLanguage: {
    cpp: {
      code: `vector<int> stockSpan(vector<int>& prices) {
    int n = prices.size();
    vector<int> span(n);
    stack<int> st;
    for (int i = 0; i < n; i++) {
        while (!st.empty() && prices[st.top()] <= prices[i]) {
            st.pop();
        }
        span[i] = st.empty() ? i + 1 : i - st.top();
        st.push(i);
    }
    return span;
}`,
      lineMap: { start: 1, pop: 7, compute: 9, done: 12 },
    },
    python: {
      code: `def stock_span(prices):
    n = len(prices)
    span = [0] * n
    stack = []
    for i in range(n):
        while stack and prices[stack[-1]] <= prices[i]:
            stack.pop()
        span[i] = i + 1 if not stack else i - stack[-1]
        stack.append(i)
    return span`,
      lineMap: { start: 1, pop: 7, compute: 8, done: 10 },
    },
    java: {
      code: `int[] stockSpan(int[] prices) {
    int n = prices.length;
    int[] span = new int[n];
    Deque<Integer> stack = new ArrayDeque<>();
    for (int i = 0; i < n; i++) {
        while (!stack.isEmpty() && prices[stack.peek()] <= prices[i]) {
            stack.pop();
        }
        span[i] = stack.isEmpty() ? i + 1 : i - stack.peek();
        stack.push(i);
    }
    return span;
}`,
      lineMap: { start: 1, pop: 7, compute: 9, done: 12 },
    },
    c: {
      code: `void stockSpan(int prices[], int n, int span[]) {
    int stack[1000];
    int top = -1;
    for (int i = 0; i < n; i++) {
        while (top >= 0 && prices[stack[top]] <= prices[i]) {
            top--;
        }
        span[i] = (top == -1) ? i + 1 : i - stack[top];
        stack[++top] = i;
    }
}`,
      lineMap: { start: 1, pop: 6, compute: 8, done: 11 },
    },
  },
};
