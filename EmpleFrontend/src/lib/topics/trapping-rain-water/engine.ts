import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { TrappingRainWaterState, TrappingRainWaterInput } from "./types";

function step(
  heights: number[],
  tag: string,
  explanation: string,
  fields: Partial<Omit<TrappingRainWaterState, "heights">>,
  isFinal = false
): ExecutionStep<TrappingRainWaterState> {
  return {
    state: {
      heights: [...heights],
      left: fields.left ?? 0,
      right: fields.right ?? heights.length - 1,
      leftMax: fields.leftMax ?? 0,
      rightMax: fields.rightMax ?? 0,
      trappedAt: fields.trappedAt ?? new Array(heights.length).fill(0),
      totalTrapped: fields.totalTrapped ?? 0,
    },
    tag,
    explanation,
    isFinal,
  };
}

export function runTrappingRainWater(input: TrappingRainWaterInput): ExecutionTrace<TrappingRainWaterState> {
  const heights = input.heights;
  const steps: ExecutionStep<TrappingRainWaterState>[] = [];

  if (heights.length === 0) {
    steps.push(step(heights, "done", "Empty terrain — no water can be trapped.", { totalTrapped: 0 }, true));
    return { operationLabel: "Trapping Rain Water", steps };
  }

  let left = 0;
  let right = heights.length - 1;
  let leftMax = 0;
  let rightMax = 0;
  let total = 0;
  const trappedAt = new Array(heights.length).fill(0);

  steps.push(step(heights, "start", "Two pointers start at both ends. Move whichever side has the smaller max inward — that side's trapped water is fully determined.", { left, right, leftMax, rightMax, trappedAt: [...trappedAt], totalTrapped: total }));

  while (left < right) {
    if (heights[left] < heights[right]) {
      if (heights[left] >= leftMax) {
        leftMax = heights[left];
        steps.push(step(heights, "move-left", `height[${left}]=${heights[left]} is a new left wall — no water trapped here. leftMax=${leftMax}.`, { left, right, leftMax, rightMax, trappedAt: [...trappedAt], totalTrapped: total }));
      } else {
        const water = leftMax - heights[left];
        total += water;
        trappedAt[left] = water;
        steps.push(step(heights, "move-left", `leftMax=${leftMax} > height[${left}]=${heights[left]} — traps ${water} units of water here. Total=${total}.`, { left, right, leftMax, rightMax, trappedAt: [...trappedAt], totalTrapped: total }));
      }
      left++;
    } else {
      if (heights[right] >= rightMax) {
        rightMax = heights[right];
        steps.push(step(heights, "move-right", `height[${right}]=${heights[right]} is a new right wall — no water trapped here. rightMax=${rightMax}.`, { left, right, leftMax, rightMax, trappedAt: [...trappedAt], totalTrapped: total }));
      } else {
        const water = rightMax - heights[right];
        total += water;
        trappedAt[right] = water;
        steps.push(step(heights, "move-right", `rightMax=${rightMax} > height[${right}]=${heights[right]} — traps ${water} units of water here. Total=${total}.`, { left, right, leftMax, rightMax, trappedAt: [...trappedAt], totalTrapped: total }));
      }
      right--;
    }
  }

  steps.push(
    step(heights, "done", `Pointers met. Total water trapped: ${total}.`, { left, right, leftMax, rightMax, trappedAt: [...trappedAt], totalTrapped: total }, true)
  );

  return { operationLabel: "Trapping Rain Water", steps };
}

export const trappingRainWaterOperation: OperationDef<TrappingRainWaterInput, TrappingRainWaterState> = {
  id: "find",
  label: "Trapped Water",
  description: "Two pointers close in from both ends, tracking the tallest wall seen on each side. Water above any bar is bounded by the shorter of the two surrounding walls.",
  run: runTrappingRainWater,
  complexity: { time: { single: "O(n)" }, space: "O(1)" },
  sourceByLanguage: {
    cpp: {
      code: `int trap(vector<int>& height) {
    int left = 0, right = (int)height.size() - 1;
    int leftMax = 0, rightMax = 0, total = 0;
    while (left < right) {
        if (height[left] < height[right]) {
            if (height[left] >= leftMax) leftMax = height[left];
            else total += leftMax - height[left];
            left++;
        } else {
            if (height[right] >= rightMax) rightMax = height[right];
            else total += rightMax - height[right];
            right--;
        }
    }
    return total;
}`,
      lineMap: { start: 4, "move-left": 7, "move-right": 11, done: 15 },
    },
    python: {
      code: `def trap(height):
    left, right = 0, len(height) - 1
    left_max = right_max = total = 0
    while left < right:
        if height[left] < height[right]:
            if height[left] >= left_max:
                left_max = height[left]
            else:
                total += left_max - height[left]
            left += 1
        else:
            if height[right] >= right_max:
                right_max = height[right]
            else:
                total += right_max - height[right]
            right -= 1
    return total`,
      lineMap: { start: 4, "move-left": 7, "move-right": 13, done: 17 },
    },
    java: {
      code: `int trap(int[] height) {
    int left = 0, right = height.length - 1;
    int leftMax = 0, rightMax = 0, total = 0;
    while (left < right) {
        if (height[left] < height[right]) {
            if (height[left] >= leftMax) leftMax = height[left];
            else total += leftMax - height[left];
            left++;
        } else {
            if (height[right] >= rightMax) rightMax = height[right];
            else total += rightMax - height[right];
            right--;
        }
    }
    return total;
}`,
      lineMap: { start: 4, "move-left": 7, "move-right": 11, done: 15 },
    },
    c: {
      code: `int trap(int height[], int n) {
    int left = 0, right = n - 1;
    int leftMax = 0, rightMax = 0, total = 0;
    while (left < right) {
        if (height[left] < height[right]) {
            if (height[left] >= leftMax) leftMax = height[left];
            else total += leftMax - height[left];
            left++;
        } else {
            if (height[right] >= rightMax) rightMax = height[right];
            else total += rightMax - height[right];
            right--;
        }
    }
    return total;
}`,
      lineMap: { start: 4, "move-left": 7, "move-right": 11, done: 15 },
    },
  },
};
