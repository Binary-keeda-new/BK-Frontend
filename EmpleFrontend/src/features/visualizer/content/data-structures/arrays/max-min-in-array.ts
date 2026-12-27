import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { maxMinCode, buildMaxMinTrace } from "@/features/visualizer/lib/array-trace";

function quiz(lang: string) {
  return [
    {
      question: "Why does this algorithm seed both maxVal and minVal with arr[0] instead of 0 or -infinity?",
      options: [
        "Because the true max/min must be one of the actual elements, and arr[0] is a safe, guaranteed-valid starting candidate, 0 could be wrong if every element is negative",
        "It makes the loop run twice as fast",
        `${lang === "python" ? "Python requires it" : "The compiler requires it"}`,
        "It guarantees the array is sorted afterward",
      ],
      answerIndex: 0,
      explanation: "If the array were, say, [-5, -2, -9], seeding minVal/maxVal with 0 would give the wrong answer since 0 isn't even in the array. Starting from arr[0] is always safe.",
    },
    {
      question: "Why does the loop start at i = 1 instead of i = 0?",
      options: [
        "arr[0] was already used to seed maxVal and minVal, so comparing it against itself again would be redundant",
        "Index 0 is reserved in this language",
        "It skips the first element on purpose to save time",
        "It has no effect on correctness either way",
      ],
      answerIndex: 0,
      explanation: "Starting the comparison loop at i = 1 avoids a pointless self-comparison of arr[0] against arr[0].",
    },
    {
      question: "Can max and min be found in a single pass over the array, as shown here?",
      options: [
        "Yes, both comparisons happen inside the same loop body, so the array is only traversed once",
        "No, it always requires two separate passes",
        "Only if the array is already sorted",
        "Only for arrays with an even number of elements",
      ],
      answerIndex: 0,
      explanation: "Both the max check and the min check run on the same arr[i] inside one loop, so a single O(n) pass finds both values.",
    },
    {
      question: "arr = [4, 2, 7, 1, 9]. What are the final maxVal and minVal?",
      options: ["max=9, min=1", "max=7, min=2", "max=9, min=2", "max=4, min=9"],
      answerIndex: 0,
      explanation: "Scanning the array, 9 is the largest value and 1 is the smallest, both appear while comparing each element against the running max/min.",
    },
    {
      question: "Why does the algorithm use two separate if statements (not if/else if) to check max and min?",
      options: [
        "A single element could never be both a new max and a new min at once (except in a single-element array), but using independent ifs makes that not even a concern, both checks always run safely regardless",
        "if/else if would cause a compiler error here",
        "It makes the algorithm run in O(n^2) instead of O(n)",
        "It's required because max and min must be checked in alphabetical order",
      ],
      answerIndex: 0,
      explanation: "Each element is independently compared to the current max and to the current min, there's no reason one check should block the other, so two plain ifs (not if/else if) are correct.",
    },
  ];
}

function match() {
  return [
    { id: "seed", term: "Seeding", definition: "Initializing maxVal and minVal with the array's first element before comparing the rest" },
    { id: "single", term: "Single pass", definition: "Finding both max and min by scanning the array only once, checking both conditions per element" },
    { id: "maxcheck", term: "arr[i] > maxVal", definition: "The comparison that updates maxVal whenever a bigger element is found" },
    { id: "mincheck", term: "arr[i] < minVal", definition: "The comparison that updates minVal whenever a smaller element is found" },
    { id: "linear", term: "O(n) time", definition: "Every element is compared against the current max and min exactly once" },
    { id: "constant", term: "O(1) space", definition: "Only maxVal and minVal are stored, regardless of array size" },
  ];
}

export const maxMinInArrayContent: TopicContent = {
  fileName: { c: "max_min.c", cpp: "max_min.cpp", java: "Main.java", python: "max_min.py" },
  code: maxMinCode,
  pipeline: {
    c: buildMaxMinTrace("c"),
    cpp: buildMaxMinTrace("cpp"),
    java: buildMaxMinTrace("java"),
    python: buildMaxMinTrace("python"),
  },

  problemStatement:
    "Given an array of integers, find both the largest and smallest values it contains in a single pass. Seed both maxVal and minVal with the first element, then compare every later element against each, updating whichever record it beats.",

  quiz: { c: quiz("c"), cpp: quiz("cpp"), java: quiz("java"), python: quiz("python") },
  match: { c: match(), cpp: match(), java: match(), python: match() },

  complexity: {
    time: "O(n)",
    space: "O(1)",
    explanation:
      "Finding both the maximum and minimum requires looking at every element at least once, an unseen element could always turn out to be the true max or min, so the algorithm makes a single O(n) pass, comparing each element against the running maxVal and minVal. Only two extra variables are used no matter how large the array is, giving O(1) space.",
    proof:
      "Let T(n) be the number of comparisons made.\n\n" +
      "The loop runs for i = 1 to n-1, which is n-1 iterations. Each iteration performs exactly 2 comparisons (arr[i] > maxVal and arr[i] < minVal), so T(n) = 2(n-1), which is O(n).\n\n" +
      "A lower bound argument: any correct max/min algorithm must examine every element, since skipping one leaves open the possibility that it was the true max or min. So at least n-1 comparisons are needed in the worst case (a known tight bound for combined max+min is actually ceil(3n/2) - 2 using a more clever pairwise strategy, but the straightforward two-comparisons-per-element approach shown here is already O(n) and simple to reason about).\n\n" +
      "Space: only maxVal and minVal (plus the loop counter i) are kept, three O(1) variables, independent of n.",
  },
};
