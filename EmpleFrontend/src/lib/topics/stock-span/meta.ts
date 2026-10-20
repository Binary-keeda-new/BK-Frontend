import type { LearnInfo } from "@/lib/engine/types";

export const stockSpanLearnInfo: LearnInfo = {
  whatIsIt:
    "For each day's stock price, the span is how many consecutive days up to and including today had a price less than or equal to today's — a measure of 'how long has the price been this good'.",
  whyUseful:
    "A brute-force solution re-scans backward for every day (O(n²)). A monotonic stack of day indices answers each day in amortized O(1), because every index is pushed and popped from the stack at most once across the whole run.",
  howItWorks: [
    "Keep a stack of day indices whose prices are, from bottom to top, decreasing.",
    "For today's price, pop every index whose price is ≤ today's — those days are 'dominated' and no longer block the span.",
    "The span is today's index minus the index now on top of the stack (or the full count so far, if the stack emptied).",
    "Push today's index and move on.",
  ],
  limitations: ["Assumes a single pass over known historical prices — doesn't handle streaming/real-time updates to past prices."],
};
