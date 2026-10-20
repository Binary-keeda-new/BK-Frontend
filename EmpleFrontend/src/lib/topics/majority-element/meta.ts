import type { LearnInfo } from "@/lib/engine/types";

export const majorityElementLearnInfo: LearnInfo = {
  whatIsIt:
    "The majority element is the value that appears more than n/2 times in an array (if one exists). The Boyer-Moore Voting Algorithm finds it in one pass with O(1) extra space.",
  whyUseful:
    "A hash-map frequency count also finds it in O(n) time, but needs O(n) extra space. Boyer-Moore does it with just two variables.",
  howItWorks: [
    "Keep a current candidate and a vote count, starting with the first element and count 1.",
    "Each time the next element matches the candidate, increment the count; each time it doesn't, decrement it.",
    "If the count ever hits 0, discard the current candidate and start fresh with the next element.",
    "The survivor is the majority element — IF one actually exists, which is why a verification pass is worth doing afterward.",
  ],
  limitations: [
    "The algorithm always produces SOME candidate, even if no majority element exists — a verification pass (counting the candidate's actual occurrences) is required to confirm it's really a majority.",
  ],
};
