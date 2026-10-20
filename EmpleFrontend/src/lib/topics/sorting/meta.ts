import type { LearnInfo } from "@/lib/engine/types";

export const bubbleSortLearnInfo: LearnInfo = {
  whatIsIt:
    "Bubble Sort repeatedly walks through the array comparing each adjacent pair and swapping them if they're in the wrong order, so larger values 'bubble' toward the end.",
  whyUseful:
    "It's the simplest sorting algorithm to reason about and implement, making it a common first teaching example — though it is rarely used in production.",
  howItWorks: [
    "Walk left to right comparing each pair arr[j] and arr[j+1].",
    "Swap them if arr[j] > arr[j+1].",
    "After one full pass, the largest unsorted element is guaranteed to be at the end.",
    "Repeat for the remaining unsorted prefix; stop early if a pass makes no swaps.",
  ],
  limitations: ["O(n²) comparisons/swaps in the average and worst case makes it impractical for large inputs."],
};

export const insertionSortLearnInfo: LearnInfo = {
  whatIsIt:
    "Insertion Sort builds a sorted region one element at a time: it takes the next unsorted element (the 'key') and shifts it leftward past every already-sorted element that's larger than it.",
  whyUseful:
    "It's efficient for small arrays and nearly-sorted data, and it sorts in place without extra memory — many standard libraries use it for small sub-arrays inside hybrid sorts.",
  howItWorks: [
    "Treat the first element as a trivially sorted region of size 1.",
    "Take the next element as the key.",
    "Shift every sorted element larger than the key one slot to the right.",
    "Drop the key into the gap this leaves — the sorted region has grown by one.",
  ],
  limitations: ["O(n²) in the average and worst case for random or reverse-sorted data."],
};

export const selectionSortLearnInfo: LearnInfo = {
  whatIsIt:
    "Selection Sort repeatedly scans the remaining unsorted region to find its smallest element, then swaps it into the next position of the sorted region.",
  whyUseful:
    "Its number of swaps is minimal — at most n — which matters when writes are expensive (e.g. flash memory), even though comparisons are still O(n²).",
  howItWorks: [
    "Assume the first unsorted element is the minimum.",
    "Scan the rest of the unsorted region, updating the minimum whenever a smaller value is found.",
    "Swap the found minimum into the front of the unsorted region.",
    "Move the sorted/unsorted boundary one step right and repeat.",
  ],
  limitations: ["Always O(n²) comparisons, even on an already-sorted array — there is no early exit."],
};

export const mergeSortLearnInfo: LearnInfo = {
  whatIsIt:
    "Merge Sort is a divide-and-conquer algorithm: split the array in half recursively until each piece has one element, then merge sorted pieces back together in order.",
  whyUseful:
    "It guarantees O(n log n) time in every case — unlike Quick Sort, there's no unlucky input that degrades it to O(n²) — which makes it a safe default for large or unpredictable data.",
  howItWorks: [
    "If the range has one element or less, it's already sorted.",
    "Otherwise split it into two halves and recursively sort each half.",
    "Merge the two sorted halves by repeatedly taking the smaller of their front elements.",
  ],
  limitations: ["Needs O(n) extra space for the temporary left/right buffers, unlike in-place sorts such as Quick Sort or Heap Sort."],
};

export const quickSortLearnInfo: LearnInfo = {
  whatIsIt:
    "Quick Sort picks a pivot element, partitions the array so everything smaller than the pivot ends up to its left and everything larger to its right, then recursively sorts each side.",
  whyUseful:
    "It sorts in place (no extra buffer) and is typically the fastest general-purpose comparison sort in practice, which is why it backs many real-world sort implementations.",
  howItWorks: [
    "Choose a pivot (this implementation always uses the last element of the range).",
    "Walk through the range, moving every element smaller than the pivot to the front.",
    "Swap the pivot into the boundary between smaller and larger elements — it's now in its final position.",
    "Recursively repeat on the sub-range left of the pivot and the sub-range right of it.",
  ],
  limitations: ["Worst case O(n²) when the pivot choice is consistently bad (e.g. a sorted array with last-element pivoting) — randomized or median-of-three pivot selection avoids this in practice."],
};

export const radixSortLearnInfo: LearnInfo = {
  whatIsIt:
    "Radix Sort sorts non-negative integers digit by digit — ones place first, then tens, then hundreds — using 10 buckets at each pass instead of comparing elements to each other.",
  whyUseful:
    "Because it never compares two elements directly, it can beat the O(n log n) lower bound that applies to comparison sorts, running in effectively linear time for fixed-width integers.",
  howItWorks: [
    "Find the maximum value to know how many digit passes are needed.",
    "For each digit place (ones, tens, hundreds, ...), distribute every element into 10 buckets (0-9) by that digit.",
    "Collect the buckets back into the array in order 0 through 9 — this is a stable operation.",
    "Repeat for the next digit place until the pass covers the largest value's leading digit.",
  ],
  limitations: [
    "This implementation supports only non-negative integers; negative numbers and non-integers are rejected.",
    "Efficiency depends on the number of digits, not just n — a few huge outlier values force many passes over the whole array.",
  ],
};

export const heapSortLearnInfo: LearnInfo = {
  whatIsIt:
    "Heap Sort first arranges the array into a max-heap (so the largest value sits at index 0), then repeatedly moves that root to the end of the array and restores the heap property on the shrinking prefix.",
  whyUseful:
    "It guarantees O(n log n) time with O(1) extra space — no recursion buffer like Merge Sort needs — making it useful when memory is tight.",
  howItWorks: [
    "Build a max-heap in place by sifting down every non-leaf node, starting from the last one and working up to the root.",
    "Swap the root (the maximum) with the last element of the current heap — that position is now permanently sorted.",
    "Shrink the heap by one and sift down the new root to restore the max-heap property.",
    "Repeat until only one element remains.",
  ],
  limitations: ["Not a stable sort, and in practice tends to be slower than Quick Sort despite the same asymptotic complexity, due to less cache-friendly memory access."],
};
