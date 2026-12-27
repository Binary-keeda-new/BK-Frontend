import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { twoSumCode, buildTwoSumTrace } from "@/features/visualizer/lib/hash-trace";

function quiz(lang: string) {
  return [
    {
      question: "nums = [2, 7, 11, 15], target = 9. Which pair of indices does this algorithm return?",
      options: ["[0, 1]", "[1, 2]", "[0, 3]", "[2, 3]"],
      answerIndex: 0,
      explanation: "nums[0] = 2 and nums[1] = 7 sum to 9. The algorithm finds this as soon as it processes index 1, since 2 (the complement of 7) is already in the map from index 0.",
    },
    {
      question: "Why does the algorithm check the map for the complement BEFORE inserting the current number into it?",
      options: [
        "To avoid matching a number with itself, if nums[i] were already in the map before the check, an element could pair with itself when target = 2 * nums[i]",
        "The order doesn't matter at all",
        "Inserting first would cause a crash",
        "It's required to keep the map sorted",
      ],
      answerIndex: 0,
      explanation: "If you inserted nums[i] first, then checked for its own complement, a single element could incorrectly \"pair\" with itself whenever target happens to equal 2 * nums[i].",
    },
    {
      question: "What is the time complexity of this hash-map approach, compared to the brute-force nested-loop approach?",
      options: [
        "O(n) here, versus O(n^2) for checking every pair with nested loops",
        "Both are O(n)",
        "The hash-map approach is actually slower, at O(n log n)",
        "Both are O(n^2)",
      ],
      answerIndex: 0,
      explanation: "A single pass with O(1) average-case map lookups and insertions gives O(n) total, versus comparing every pair of elements in a nested loop, which costs O(n^2).",
    },
    {
      question: "What does the map actually store as its keys and values in this algorithm?",
      options: [
        "Keys are the array values seen so far; values are the indices where they occurred",
        "Keys are indices; values are the complements",
        "Keys and values are both just the complements",
        "The map stores pairs of indices directly",
      ],
      answerIndex: 0,
      explanation: "Each entry maps a value from the array (nums[i]) to the index i where it was found, so a later element can look up \"have I seen my complement, and at what index?\"",
    },
    {
      question: "Would this algorithm still work correctly if nums contained duplicate values, e.g. nums = [3, 3], target = 6?",
      options: [
        "Yes, at i=0, 3 isn't in the map yet, so it's inserted; at i=1, complement 3 IS in the map (from index 0), giving the correct pair [0, 1]",
        "No, it would crash on duplicate values",
        "No, it would return the same index twice",
        "It would silently skip duplicate values",
      ],
      answerIndex: 0,
      explanation: "Since the complement check happens before insertion, by the time index 1 is processed, index 0's value is already safely stored in the map, duplicates are handled correctly.",
    },
  ];
}

function match() {
  return [
    { id: "complement", term: "Complement", definition: "The value (target - nums[i]) that would complete a pair summing to target" },
    { id: "seenmap", term: "\"Seen\" map", definition: "A hash map from value to index, recording every element visited so far" },
    { id: "onepass", term: "Single pass", definition: "Finding the answer by scanning the array just once, instead of comparing every pair" },
    { id: "checkbeforeinsert", term: "Check before insert", definition: "Looking up the complement before adding the current element, so an element never pairs with itself" },
    { id: "linear", term: "O(n) time", definition: "One O(1)-average lookup and one O(1)-average insert per element, for n elements total" },
    { id: "bruteforce", term: "Brute force (O(n²))", definition: "The naive alternative: compare every pair of elements with nested loops" },
  ];
}

export const twoSumContent: TopicContent = {
  fileName: { c: "two_sum.c", cpp: "two_sum.cpp", java: "Main.java", python: "two_sum.py" },
  code: twoSumCode,
  pipeline: {
    c: buildTwoSumTrace("c"),
    cpp: buildTwoSumTrace("cpp"),
    java: buildTwoSumTrace("java"),
    python: buildTwoSumTrace("python"),
  },

  problemStatement:
    "Given an array of integers and a target value, find the indices of the two numbers that add up to the target, using only a single pass over the array. For each element, compute the complement it would need (target minus the current value) and check a hash map of values already seen; if the complement is there, its stored index plus the current index is the answer, otherwise store the current value and index for a later element to find.",

  quiz: { c: quiz("c"), cpp: quiz("cpp"), java: quiz("java"), python: quiz("python") },
  match: { c: match(), cpp: match(), java: match(), python: match() },

  complexity: {
    time: "O(n)",
    space: "O(n)",
    explanation:
      "A single pass through the array does two O(1)-average hash-map operations per element, checking whether the complement has been seen, and recording the current value, so the total work is proportional to n. This is a significant improvement over the brute-force approach of checking every pair of elements, which costs O(n^2). The map can hold up to n entries in the worst case (no pair found until the very end), so space is O(n) as well.",
    proof:
      "Let n be the length of nums.\n\n" +
      "The loop runs at most n times (it returns early the moment a pair is found). Each iteration does one map lookup (checking for the complement) and, if no match, one map insertion, both O(1) on average for a hash map. So T(n) = O(n) * O(1) = O(n).\n\n" +
      "Compare this to the brute-force approach: for each element, scanning every other element to find a complementary pair costs O(n) per element, or O(n^2) total, the hash map trades that repeated scanning for O(1)-average lookups.\n\n" +
      "Space: in the worst case (the matching pair is the very last two elements processed, or no pair exists), the map grows to hold up to n - 1 entries before the loop ends, giving O(n) space.",
  },
};
