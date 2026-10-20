import type { LearnInfo } from "@/lib/engine/types";

export const heapLearnInfo: LearnInfo = {
  whatIsIt:
    "A heap is a binary tree stored compactly in an array, where every parent satisfies the heap property relative to its children: in a min-heap every parent is ≤ both children; in a max-heap every parent is ≥ both children. It is NOT sorted — only the root is guaranteed to be the minimum (or maximum).",
  whyUseful:
    "A heap gives O(1) access to the minimum (or maximum) element and O(log n) insert/extract, making it the standard engine behind priority queues, heap sort, and graph algorithms like Dijkstra's shortest path.",
  howItWorks: [
    "For a node at array index i, its children live at indices 2i+1 and 2i+2, and its parent at index ⌊(i-1)/2⌋ — no pointers needed.",
    "Insert: add the new value at the end, then 'bubble up', swapping with its parent while the heap property is violated.",
    "Extract: remove the root, move the last element into its place, then 'sift down', repeatedly swapping with the more extreme child until the property holds.",
    "Build Heap: starting from the last parent and working back to the root, sift each node down — this builds a valid heap from any array in O(n), faster than n individual inserts.",
  ],
  limitations: [
    "A heap is only partially ordered — you cannot read the 2nd-smallest element without extracting the root first.",
    "Searching for an arbitrary value is O(n); heaps are not designed for search.",
  ],
};
