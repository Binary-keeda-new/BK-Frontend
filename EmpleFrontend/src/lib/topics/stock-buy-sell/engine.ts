import type { ExecutionStep, ExecutionTrace, OperationDef } from "@/lib/engine/types";
import type { StockBuySellState, StockBuySellInput } from "./types";

function step(
  prices: number[],
  tag: string,
  explanation: string,
  fields: Partial<Omit<StockBuySellState, "prices">>,
  isFinal = false
): ExecutionStep<StockBuySellState> {
  return {
    state: {
      prices: [...prices],
      currentIndex: fields.currentIndex ?? null,
      minPrice: fields.minPrice ?? 0,
      minIndex: fields.minIndex ?? null,
      bestProfit: fields.bestProfit ?? 0,
      bestBuyIndex: fields.bestBuyIndex ?? null,
      bestSellIndex: fields.bestSellIndex ?? null,
    },
    tag,
    explanation,
    isFinal,
  };
}

export function runStockBuySell(input: StockBuySellInput): ExecutionTrace<StockBuySellState> {
  const { prices } = input;
  const steps: ExecutionStep<StockBuySellState>[] = [];

  if (prices.length < 2) {
    steps.push(step(prices, "error", "Need at least two days of prices to make a trade.", {}, true));
    return { operationLabel: "Best Time to Buy & Sell Stock", steps };
  }

  let minPrice = prices[0];
  let minIndex = 0;
  let bestProfit = 0;
  let bestBuyIndex: number | null = null;
  let bestSellIndex: number | null = null;

  steps.push(
    step(prices, "start", `Day 0: assume we buy at ${prices[0]} (the only price seen so far). No profit yet.`, {
      currentIndex: 0, minPrice, minIndex, bestProfit,
    })
  );

  for (let i = 1; i < prices.length; i++) {
    const profitIfSoldToday = prices[i] - minPrice;
    steps.push(
      step(prices, "check", `Day ${i}: price is ${prices[i]}. If we sell today (bought at ${minPrice} on day ${minIndex}), profit = ${profitIfSoldToday}.`, {
        currentIndex: i, minPrice, minIndex, bestProfit, bestBuyIndex, bestSellIndex,
      })
    );

    if (profitIfSoldToday > bestProfit) {
      bestProfit = profitIfSoldToday;
      bestBuyIndex = minIndex;
      bestSellIndex = i;
      steps.push(
        step(prices, "new-best", `New best profit: ${bestProfit} (buy day ${bestBuyIndex}, sell day ${bestSellIndex}).`, {
          currentIndex: i, minPrice, minIndex, bestProfit, bestBuyIndex, bestSellIndex,
        })
      );
    }

    if (prices[i] < minPrice) {
      minPrice = prices[i];
      minIndex = i;
      steps.push(
        step(prices, "new-min", `${prices[i]} is a new lowest price so far — update the buy candidate to day ${i}.`, {
          currentIndex: i, minPrice, minIndex, bestProfit, bestBuyIndex, bestSellIndex,
        })
      );
    }
  }

  steps.push(
    step(
      prices,
      "done",
      bestProfit > 0
        ? `Maximum profit is ${bestProfit}: buy on day ${bestBuyIndex} at ${prices[bestBuyIndex!]}, sell on day ${bestSellIndex} at ${prices[bestSellIndex!]}.`
        : "Prices only fall — no profitable trade exists, so the best move is to not trade at all (profit 0).",
      { currentIndex: null, minPrice, minIndex, bestProfit, bestBuyIndex, bestSellIndex },
      true
    )
  );

  return { operationLabel: "Best Time to Buy & Sell Stock", steps };
}

export const stockBuySellOperation: OperationDef<StockBuySellInput, StockBuySellState> = {
  id: "find",
  label: "Max Profit",
  description: "One pass: track the lowest price seen so far, and the best profit achievable by selling today.",
  run: runStockBuySell,
  complexity: { time: { single: "O(n)" }, space: "O(1)" },
  sourceByLanguage: {
    cpp: {
      code: `int maxProfit(vector<int>& prices) {
    int minPrice = prices[0];
    int bestProfit = 0;
    for (int i = 1; i < (int)prices.size(); i++) {
        int profit = prices[i] - minPrice;
        if (profit > bestProfit) {
            bestProfit = profit;
        }
        if (prices[i] < minPrice) {
            minPrice = prices[i];
        }
    }
    return bestProfit;
}`,
      lineMap: { start: 2, check: 5, "new-best": 7, "new-min": 10, done: 13 },
    },
    python: {
      code: `def max_profit(prices):
    min_price = prices[0]
    best_profit = 0
    for i in range(1, len(prices)):
        profit = prices[i] - min_price
        if profit > best_profit:
            best_profit = profit
        if prices[i] < min_price:
            min_price = prices[i]
    return best_profit`,
      lineMap: { start: 2, check: 5, "new-best": 7, "new-min": 9, done: 10 },
    },
    java: {
      code: `int maxProfit(int[] prices) {
    int minPrice = prices[0];
    int bestProfit = 0;
    for (int i = 1; i < prices.length; i++) {
        int profit = prices[i] - minPrice;
        if (profit > bestProfit) {
            bestProfit = profit;
        }
        if (prices[i] < minPrice) {
            minPrice = prices[i];
        }
    }
    return bestProfit;
}`,
      lineMap: { start: 2, check: 5, "new-best": 7, "new-min": 10, done: 13 },
    },
    c: {
      code: `int maxProfit(int prices[], int n) {
    int minPrice = prices[0];
    int bestProfit = 0;
    for (int i = 1; i < n; i++) {
        int profit = prices[i] - minPrice;
        if (profit > bestProfit) {
            bestProfit = profit;
        }
        if (prices[i] < minPrice) {
            minPrice = prices[i];
        }
    }
    return bestProfit;
}`,
      lineMap: { start: 2, check: 5, "new-best": 7, "new-min": 10, done: 13 },
    },
  },
};
