import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { HistogramState, HistStackItem, HistogramInput } from "./types";

function step(
  heights: number[],
  index: number | null,
  stack: HistStackItem[],
  maxArea: number,
  bestRange: [number, number] | null,
  bestHeight: number | null,
  highlightId: number | null,
  kind: HistogramState["kind"],
  tag: string,
  explanation: string,
  isFinal = false
): ExecutionStep<HistogramState> {
  return {
    state: { heights: [...heights], index, stack: [...stack], maxArea, bestRange, bestHeight, highlightId, kind },
    tag,
    explanation,
    isFinal,
  };
}

export function runLargestHistogramArea(input: HistogramInput): ExecutionTrace<HistogramState> {
  const heights = input.heights;
  const n = heights.length;
  const steps: ExecutionStep<HistogramState>[] = [];
  const stack: HistStackItem[] = [];
  let nextId = 1;
  let maxArea = 0;
  let bestRange: [number, number] | null = null;
  let bestHeight: number | null = null;

  steps.push(step(heights, null, stack, maxArea, bestRange, bestHeight, null, "none", "start", "Using a monotonic stack of bar indices with increasing heights. A virtual bar of height 0 is appended at the end to flush the stack."));

  for (let i = 0; i <= n; i++) {
    const h = i < n ? heights[i] : 0;
    while (stack.length > 0 && stack[stack.length - 1].height >= h) {
      const popped = stack.pop()!;
      const left = stack.length > 0 ? stack[stack.length - 1].index + 1 : 0;
      const right = i - 1;
      const width = right - left + 1;
      const area = popped.height * width;
      steps.push(
        step(heights, i < n ? i : null, stack, maxArea, bestRange, bestHeight, popped.id, "removed", "pop",
          `Bar ${popped.index} (height ${popped.height}) is taller than or equal to the incoming bar — pop it. As the tallest in [${left}, ${right}], its rectangle is ${popped.height} × ${width} = ${area}.`)
      );
      if (area > maxArea) {
        maxArea = area;
        bestRange = [left, right];
        bestHeight = popped.height;
        steps.push(
          step(heights, i < n ? i : null, stack, maxArea, bestRange, bestHeight, popped.id, "new", "new-best",
            `New best area: ${area} (bars [${left}, ${right}] at height ${popped.height}).`)
        );
      }
    }
    if (i < n) {
      const item: HistStackItem = { id: nextId++, index: i, height: h };
      stack.push(item);
      steps.push(
        step(heights, i, stack, maxArea, bestRange, bestHeight, item.id, "active", "push", `Push bar ${i} (height ${h}) — the stack stays increasing in height.`)
      );
    }
  }

  steps.push(
    step(heights, null, stack, maxArea, bestRange, bestHeight, null, "none", "done", `Largest rectangle area: ${maxArea}${bestRange ? ` (bars [${bestRange[0]}, ${bestRange[1]}] at height ${bestHeight})` : ""}.`, true)
  );

  return { operationLabel: "Find Largest Rectangle", steps };
}

export const largestHistogramAreaOperation: OperationDef<HistogramInput, HistogramState> = {
  id: "find-largest-rectangle",
  label: "Find Largest Rectangle",
  description: "Find the largest rectangular area in a histogram using a monotonic stack of bar indices — when a shorter bar arrives, pop and price out every taller bar it just disqualified.",
  run: runLargestHistogramArea,
  complexity: {
    time: { single: "O(n) amortized — every bar is pushed and popped at most once" },
    space: "O(n) worst case (strictly increasing heights)",
  },
  sourceByLanguage: {
    cpp: {
      code: `int largestRectangleArea(vector<int>& heights) {
    stack<int> st;
    int maxArea = 0;
    int n = heights.size();
    for (int i = 0; i <= n; i++) {
        int h = (i < n) ? heights[i] : 0;
        while (!st.empty() && heights[st.top()] >= h) {
            int height = heights[st.top()];
            st.pop();
            int left = st.empty() ? 0 : st.top() + 1;
            int width = i - left;
            maxArea = max(maxArea, height * width);
        }
        st.push(i);
    }
    return maxArea;
}`,
      lineMap: { start: 1, pop: 9, "new-best": 12, push: 14, done: 16 },
    },
    python: {
      code: `def largest_rectangle_area(heights):
    stack = []
    max_area = 0
    n = len(heights)
    for i in range(n + 1):
        h = heights[i] if i < n else 0
        while stack and heights[stack[-1]] >= h:
            height = heights[stack.pop()]
            left = 0 if not stack else stack[-1] + 1
            width = i - left
            max_area = max(max_area, height * width)
        stack.append(i)
    return max_area`,
      lineMap: { start: 1, pop: 8, "new-best": 11, push: 12, done: 13 },
    },
    java: {
      code: `int largestRectangleArea(int[] heights) {
    Deque<Integer> stack = new ArrayDeque<>();
    int maxArea = 0;
    int n = heights.length;
    for (int i = 0; i <= n; i++) {
        int h = (i < n) ? heights[i] : 0;
        while (!stack.isEmpty() && heights[stack.peek()] >= h) {
            int height = heights[stack.pop()];
            int left = stack.isEmpty() ? 0 : stack.peek() + 1;
            int width = i - left;
            maxArea = Math.max(maxArea, height * width);
        }
        stack.push(i);
    }
    return maxArea;
}`,
      lineMap: { start: 1, pop: 8, "new-best": 11, push: 13, done: 15 },
    },
    c: {
      code: `int largestRectangleArea(int heights[], int n) {
    int stack[1000];
    int top = -1;
    int maxArea = 0;
    for (int i = 0; i <= n; i++) {
        int h = (i < n) ? heights[i] : 0;
        while (top >= 0 && heights[stack[top]] >= h) {
            int height = heights[stack[top]];
            top--;
            int left = (top == -1) ? 0 : stack[top] + 1;
            int width = i - left;
            if (height * width > maxArea) maxArea = height * width;
        }
        stack[++top] = i;
    }
    return maxArea;
}`,
      lineMap: { start: 1, pop: 9, "new-best": 12, push: 14, done: 16 },
    },
  },
};
