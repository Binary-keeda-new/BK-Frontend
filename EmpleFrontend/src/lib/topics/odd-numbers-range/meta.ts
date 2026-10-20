import type { LearnInfo } from "@/lib/engine/types";

export const oddNumbersLearnInfo: LearnInfo = {
  whatIsIt:
    "A for loop over a range of numbers, combined with an if condition that filters which values get printed — the most common two-ingredient pattern in beginner programs.",
  whyUseful:
    "Loop + filter is the building block for countless real tasks: finding matching records, validating entries, or collecting items that satisfy some rule.",
  howItWorks: [
    "The loop variable n walks from start to end, inclusive, one step at a time.",
    "At each step, the condition n % 2 != 0 checks whether n is odd (division by 2 leaves a remainder).",
    "Only numbers that pass the check get printed — even numbers are skipped silently.",
  ],
  limitations: [
    "The range is kept small here (visualized in full) so every number stays visible on screen at once — the same loop-and-filter technique works for any range size in real code.",
  ],
};
