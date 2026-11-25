import type { LearnInfo } from "@/lib/engine/types";

export const heapLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Implement Insert(value), Extract() (removes and returns the root), Peek() (reads the root without removing it), and BuildHeap(array), for a binary heap stored compactly in an array, toggling between min-heap and max-heap mode. Insert appends the value at the end and bubbles it up; Extract moves the last element to the root and sifts it down; both restore the heap property by swapping with a parent or child rather than re-sorting the whole array.",
    constraints: [
      "0 <= heap.size <= 20",
      "-1000 <= value, array[i] <= 1000",
      "Extract and Peek on an empty heap raise an error.",
      "BuildHeap replaces the current heap entirely with a fresh comma-separated array.",
    ],
    example: {
      input: "heap = [10, 20, 15, 30, 40] (min-heap); Insert(5)",
      output: "[5, 20, 10, 30, 40, 15]",
      explanation:
        "5 is appended at index 5, then bubbles up past its parent 15 (index 2) and then past the root 10 (index 0), ending up as the new root since 5 is the smallest value in the heap.",
    },
  },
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
  diagram:
    '<svg viewBox="0 0 560 230" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:560px"><defs><marker id="arrow-heap" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" /></marker></defs><text x="10" y="18" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Insert(5) into min-heap [10, 20, 15, 30, 40] — bubbles up to the root</text><line x1="280" y1="40" x2="170" y2="100" stroke="var(--accent-cyan)" stroke-width="2"/><line x1="280" y1="40" x2="390" y2="100" stroke="var(--border-subtle)" stroke-width="1.5"/><line x1="170" y1="100" x2="110" y2="160" stroke="var(--border-subtle)" stroke-width="1.5"/><line x1="170" y1="100" x2="230" y2="160" stroke="var(--border-subtle)" stroke-width="1.5"/><line x1="390" y1="100" x2="390" y2="160" stroke="var(--accent-cyan)" stroke-width="2"/><g font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="var(--text-primary)" text-anchor="middle"><circle cx="280" cy="40" r="22" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2"/><text x="280" y="45">5</text><text x="280" y="20" font-size="11" font-weight="400" fill="var(--text-muted)">idx 0 (new root)</text><circle cx="170" cy="100" r="22" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="170" y="105">20</text><text x="170" y="128" font-size="10" font-weight="400" fill="var(--text-muted)">idx 1</text><circle cx="390" cy="100" r="22" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2"/><text x="390" y="105">10</text><text x="390" y="128" font-size="10" font-weight="400" fill="var(--text-muted)">idx 2 (bumped down)</text><circle cx="110" cy="160" r="22" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="110" y="165">30</text><circle cx="230" cy="160" r="22" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5"/><text x="230" y="165">40</text><circle cx="390" cy="160" r="22" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2"/><text x="390" y="165">15</text><text x="390" y="188" font-size="10" font-weight="400" fill="var(--text-muted)">idx 5</text></g></svg>',
};
