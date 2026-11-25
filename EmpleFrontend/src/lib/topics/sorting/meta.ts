import type { LearnInfo } from "@/lib/engine/types";

export const bubbleSortLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of integers, sort it into ascending order using Bubble Sort: repeatedly scan the array, comparing each pair of adjacent elements and swapping them if they are out of order, until a full pass makes no swaps.",
    constraints: ["1 <= nums.length <= 14", "-1000 <= nums[i] <= 1000"],
    example: {
      input: "nums = [38, 27, 43, 3, 9, 82, 10]",
      output: "[3, 9, 10, 27, 38, 43, 82]",
      explanation: "Adjacent out-of-order pairs (like 38 and 27) are swapped on every pass until the whole array is in order.",
    },
  },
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
  diagram: `<svg viewBox="0 0 640 150" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-bubble-sort" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="20" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Pass 1, first comparison: arr[0]=38 &gt; arr[1]=27 — swap</text>
  <rect x="20" y="30" width="44" height="44" rx="6" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2.5" /><text x="42" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">38</text><text x="42" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">0</text>
  <rect x="70" y="30" width="44" height="44" rx="6" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2.5" /><text x="92" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">27</text><text x="92" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">1</text>
  <rect x="120" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="142" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">43</text><text x="142" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">2</text>
  <rect x="170" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="192" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text><text x="192" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">3</text>
  <rect x="220" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="242" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">9</text><text x="242" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">4</text>
  <rect x="270" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="292" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">82</text><text x="292" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">5</text>
  <rect x="320" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="342" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">10</text><text x="342" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">6</text>
  <path d="M 50 26 C 55 6, 79 6, 84 26" stroke="var(--accent-orange)" stroke-width="2" fill="none" marker-end="url(#arrow-bubble-sort)" />
  <text x="67" y="112" font-size="12" fill="var(--accent-orange)" text-anchor="middle" font-family="system-ui, sans-serif">swap → [27, 38, ...]</text>
  <text x="440" y="54" font-size="12" fill="var(--text-secondary)" font-family="system-ui, sans-serif">Largest value bubbles toward the end each pass</text>
</svg>`,
};

export const insertionSortLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of integers, sort it into ascending order using Insertion Sort: build a sorted prefix one element at a time by taking the next element as a 'key' and shifting larger sorted elements right until the key's correct slot is found.",
    constraints: ["1 <= nums.length <= 14", "-1000 <= nums[i] <= 1000"],
    example: {
      input: "nums = [38, 27, 43, 3, 9, 82, 10]",
      output: "[3, 9, 10, 27, 38, 43, 82]",
      explanation: "Starting from index 1, key=27 shifts past 38 to sit at index 0, giving sorted prefix [27, 38]; this continues for each later element.",
    },
  },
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
  diagram: `<svg viewBox="0 0 640 150" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-insertion-sort" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="20" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">i=1: key=27 is less than sorted prefix [38] — shift 38 right, insert 27 at index 0</text>
  <rect x="20" y="30" width="44" height="44" rx="6" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2.5" /><text x="42" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">38</text><text x="42" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">0</text>
  <rect x="70" y="30" width="44" height="44" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="92" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">27</text><text x="92" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">1</text>
  <rect x="120" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="142" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">43</text><text x="142" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">2</text>
  <rect x="170" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="192" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text><text x="192" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">3</text>
  <rect x="220" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="242" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">9</text><text x="242" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">4</text>
  <rect x="270" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="292" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">82</text><text x="292" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">5</text>
  <rect x="320" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="342" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">10</text><text x="342" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">6</text>
  <path d="M 92 24 C 70 2, 50 2, 42 24" stroke="var(--accent-cyan)" stroke-width="2" fill="none" marker-end="url(#arrow-insertion-sort)" />
  <text x="67" y="112" font-size="12" fill="var(--accent-cyan)" text-anchor="middle" font-family="system-ui, sans-serif">key=27 shifts left of 38</text>
  <text x="440" y="54" font-size="12" fill="var(--text-secondary)" font-family="system-ui, sans-serif">Green = sorted prefix so far</text>
</svg>`,
};

export const selectionSortLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of integers, sort it into ascending order using Selection Sort: repeatedly scan the remaining unsorted region to find its smallest element, then swap it into the next position of the sorted region.",
    constraints: ["1 <= nums.length <= 14", "-1000 <= nums[i] <= 1000"],
    example: {
      input: "nums = [38, 27, 43, 3, 9, 82, 10]",
      output: "[3, 9, 10, 27, 38, 43, 82]",
      explanation: "The first pass scans the whole array, finds the minimum (3 at index 3), and swaps it into index 0.",
    },
  },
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
  diagram: `<svg viewBox="0 0 640 150" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-selection-sort" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="20" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">i=0: candidate position 0 vs. minimum found at index 3 (value 3) — swap</text>
  <rect x="20" y="30" width="44" height="44" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="42" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">38</text><text x="42" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">0</text>
  <rect x="70" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="92" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">27</text><text x="92" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">1</text>
  <rect x="120" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="142" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">43</text><text x="142" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">2</text>
  <rect x="170" y="30" width="44" height="44" rx="6" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2.5" /><text x="192" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text><text x="192" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">3</text>
  <rect x="220" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="242" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">9</text><text x="242" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">4</text>
  <rect x="270" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="292" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">82</text><text x="292" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">5</text>
  <rect x="320" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="342" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">10</text><text x="342" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">6</text>
  <path d="M 192 24 C 150 2, 80 2, 42 24" stroke="var(--accent-green)" stroke-width="2" fill="none" marker-end="url(#arrow-selection-sort)" />
  <text x="117" y="112" font-size="12" fill="var(--accent-green)" text-anchor="middle" font-family="system-ui, sans-serif">swap min(3) into position 0</text>
  <text x="440" y="54" font-size="12" fill="var(--text-secondary)" font-family="system-ui, sans-serif">Cyan = candidate slot, green = found minimum</text>
</svg>`,
};

export const mergeSortLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of integers, sort it into ascending order using Merge Sort: recursively split the array into halves until each piece has one element, then merge the sorted pieces back together, guaranteeing O(n log n) time regardless of input order.",
    constraints: ["1 <= nums.length <= 14", "-1000 <= nums[i] <= 1000"],
    example: {
      input: "nums = [38, 27, 43, 3, 9, 82, 10]",
      output: "[3, 9, 10, 27, 38, 43, 82]",
      explanation: "The array splits into [38,27,43,3] and [9,82,10], each half is sorted recursively, and the two sorted halves are merged into the final result.",
    },
  },
  whatIsIt:
    "Merge Sort is a divide-and-conquer algorithm: split the array in half recursively until each piece has one element, then merge sorted pieces back together in order.",
  whyUseful:
    "It guarantees O(n log n) time in every case — unlike Quick Sort, there's no unlucky input that degrades it to O(n²) — which makes it a safe default for large or unpredictable data.",
  howItWorks: [
    "Base case: a range with one element or none is already sorted — nothing to do.",
    "Otherwise, split the range in half and recursively apply Merge Sort to each half independently.",
    "Merge the two now-sorted halves into one sorted range: repeatedly compare their front elements and copy the smaller one into the output.",
    "Once both halves are exhausted, the merged range is fully sorted — this unwinds back up the recursion until the whole array is merged.",
  ],
  limitations: ["Needs O(n) extra space for the temporary left/right buffers, unlike in-place sorts such as Quick Sort or Heap Sort."],
  diagram: `<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-merge-sort" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="20" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Divide into halves, sort each, then merge back together</text>
  <rect x="190" y="26" width="260" height="34" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" />
  <text x="320" y="47" font-size="12" fill="var(--text-primary)" text-anchor="middle" font-family="system-ui, sans-serif">[38, 27, 43, 3, 9, 82, 10]</text>
  <line x1="260" y1="60" x2="140" y2="88" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-merge-sort)" />
  <line x1="380" y1="60" x2="480" y2="88" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-merge-sort)" />
  <rect x="40" y="90" width="170" height="34" rx="6" fill="var(--accent-cyan)" fill-opacity="0.12" stroke="var(--accent-cyan)" stroke-width="2" />
  <text x="125" y="111" font-size="12" fill="var(--text-primary)" text-anchor="middle" font-family="system-ui, sans-serif">[3, 27, 38, 43] sorted</text>
  <rect x="440" y="90" width="150" height="34" rx="6" fill="var(--accent-cyan)" fill-opacity="0.12" stroke="var(--accent-cyan)" stroke-width="2" />
  <text x="515" y="111" font-size="12" fill="var(--text-primary)" text-anchor="middle" font-family="system-ui, sans-serif">[9, 10, 82] sorted</text>
  <line x1="150" y1="124" x2="260" y2="152" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-merge-sort)" />
  <line x1="490" y1="124" x2="380" y2="152" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-merge-sort)" />
  <rect x="170" y="154" width="300" height="34" rx="6" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2.5" />
  <text x="320" y="175" font-size="12" fill="var(--text-primary)" text-anchor="middle" font-family="system-ui, sans-serif">merge → [3, 9, 10, 27, 38, 43, 82]</text>
</svg>`,
};

export const quickSortLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of integers, sort it into ascending order using Quick Sort: choose a pivot, partition the array in place so smaller elements end up to its left and larger elements to its right, then recursively sort each side.",
    constraints: ["1 <= nums.length <= 14", "-1000 <= nums[i] <= 1000"],
    example: {
      input: "nums = [38, 27, 43, 3, 9, 82, 10]",
      output: "[3, 9, 10, 27, 38, 43, 82]",
      explanation: "With the last element (10) chosen as the pivot, partitioning moves 3 and 9 to its left and leaves 38, 27, 82, 43 to its right before each side is sorted recursively.",
    },
  },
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
  diagram: `<svg viewBox="0 0 640 150" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-quick-sort" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="20" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Pivot 10 placed at index 2 — [3,9] are smaller (left), [38,27,82,43] remain (right)</text>
  <rect x="20" y="30" width="44" height="44" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="42" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text><text x="42" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">0</text>
  <rect x="70" y="30" width="44" height="44" rx="6" fill="var(--accent-cyan)" fill-opacity="0.15" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="92" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">9</text><text x="92" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">1</text>
  <rect x="120" y="30" width="44" height="44" rx="6" fill="var(--accent-pink)" fill-opacity="0.18" stroke="var(--accent-pink)" stroke-width="2.5" /><text x="142" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">10</text><text x="142" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">2</text>
  <rect x="170" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="192" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">38</text><text x="192" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">3</text>
  <rect x="220" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="242" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">27</text><text x="242" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">4</text>
  <rect x="270" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="292" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">82</text><text x="292" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">5</text>
  <rect x="320" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="342" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">43</text><text x="342" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">6</text>
  <text x="67" y="112" font-size="11" fill="var(--accent-cyan)" text-anchor="middle" font-family="system-ui, sans-serif">&lt; pivot</text>
  <text x="142" y="112" font-size="11" fill="var(--accent-pink)" text-anchor="middle" font-family="system-ui, sans-serif">pivot</text>
  <text x="256" y="112" font-size="11" fill="var(--text-muted)" text-anchor="middle" font-family="system-ui, sans-serif">&gt;= pivot (not yet sorted)</text>
  <line x1="142" y1="26" x2="142" y2="10" stroke="var(--accent-pink)" stroke-width="2" marker-end="url(#arrow-quick-sort)" />
</svg>`,
};

export const radixSortLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of non-negative integers, sort it into ascending order using Radix Sort (LSD variant): process digits from the ones place upward, stably distributing numbers into 10 buckets (0-9) at each pass and collecting them back in bucket order.",
    constraints: ["1 <= nums.length <= 14", "0 <= nums[i] <= 9999", "nums contains only non-negative integers"],
    example: {
      input: "nums = [38, 27, 43, 3, 9, 82, 10]",
      output: "[3, 9, 10, 27, 38, 43, 82]",
      explanation: "Sorting by the ones digit first gives [10, 82, 43, 3, 27, 38, 9]; a second pass on the tens digit then produces the final ascending order.",
    },
  },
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
  diagram: `<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-radix-sort" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="20" y="14" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Pass 1 (ones digit): distribute into 10 buckets by last digit</text>
  <g>
    <rect x="20" y="22" width="40" height="36" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="40" y="44" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">38</text>
    <rect x="64" y="22" width="40" height="36" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="84" y="44" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">27</text>
    <rect x="108" y="22" width="40" height="36" rx="6" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2.5" /><text x="128" y="44" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">43</text>
    <rect x="152" y="22" width="40" height="36" rx="6" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2.5" /><text x="172" y="44" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
    <rect x="196" y="22" width="40" height="36" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="216" y="44" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">9</text>
    <rect x="240" y="22" width="40" height="36" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="260" y="44" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">82</text>
    <rect x="284" y="22" width="40" height="36" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="304" y="44" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">10</text>
  </g>
  <text x="128" y="72" font-size="11" fill="var(--accent-orange)" text-anchor="middle" font-family="system-ui, sans-serif">43 and 3 both end in digit 3 → same bucket, order kept</text>
  <line x1="320" y1="40" x2="320" y2="90" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-radix-sort)" />
  <g font-family="system-ui, sans-serif">
    <rect x="20" y="94" width="56" height="34" rx="5" fill="var(--accent-cyan)" fill-opacity="0.12" stroke="var(--accent-cyan)" stroke-width="2" /><text x="48" y="112" font-size="11" fill="var(--text-primary)" text-anchor="middle">10</text><text x="48" y="140" font-size="10" fill="var(--text-muted)" text-anchor="middle">bucket 0</text>
    <rect x="80" y="94" width="56" height="34" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="108" y="140" font-size="10" fill="var(--text-muted)" text-anchor="middle">bucket 1</text>
    <rect x="140" y="94" width="56" height="34" rx="5" fill="var(--accent-cyan)" fill-opacity="0.12" stroke="var(--accent-cyan)" stroke-width="2" /><text x="168" y="112" font-size="11" fill="var(--text-primary)" text-anchor="middle">82</text><text x="168" y="140" font-size="10" fill="var(--text-muted)" text-anchor="middle">bucket 2</text>
    <rect x="200" y="94" width="56" height="34" rx="5" fill="var(--accent-orange)" fill-opacity="0.15" stroke="var(--accent-orange)" stroke-width="2.5" /><text x="228" y="112" font-size="11" fill="var(--text-primary)" text-anchor="middle">43, 3</text><text x="228" y="140" font-size="10" fill="var(--text-muted)" text-anchor="middle">bucket 3</text>
    <rect x="260" y="94" width="56" height="34" rx="5" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="288" y="140" font-size="10" fill="var(--text-muted)" text-anchor="middle">bucket 4-6</text>
    <rect x="320" y="94" width="56" height="34" rx="5" fill="var(--accent-cyan)" fill-opacity="0.12" stroke="var(--accent-cyan)" stroke-width="2" /><text x="348" y="112" font-size="11" fill="var(--text-primary)" text-anchor="middle">27</text><text x="348" y="140" font-size="10" fill="var(--text-muted)" text-anchor="middle">bucket 7</text>
    <rect x="380" y="94" width="56" height="34" rx="5" fill="var(--accent-cyan)" fill-opacity="0.12" stroke="var(--accent-cyan)" stroke-width="2" /><text x="408" y="112" font-size="11" fill="var(--text-primary)" text-anchor="middle">38</text><text x="408" y="140" font-size="10" fill="var(--text-muted)" text-anchor="middle">bucket 8</text>
    <rect x="440" y="94" width="56" height="34" rx="5" fill="var(--accent-cyan)" fill-opacity="0.12" stroke="var(--accent-cyan)" stroke-width="2" /><text x="468" y="112" font-size="11" fill="var(--text-primary)" text-anchor="middle">9</text><text x="468" y="140" font-size="10" fill="var(--text-muted)" text-anchor="middle">bucket 9</text>
  </g>
  <line x1="258" y1="128" x2="258" y2="166" stroke="var(--text-muted)" stroke-width="1.5" marker-end="url(#arrow-radix-sort)" />
  <text x="258" y="184" font-size="12" fill="var(--text-secondary)" text-anchor="middle" font-family="system-ui, sans-serif">collect 0→9: [10, 82, 43, 3, 27, 38, 9] after pass 1</text>
</svg>`,
};

export const heapSortLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given an array of integers, sort it into ascending order using Heap Sort: first arrange the array into a max-heap so the largest value sits at index 0, then repeatedly move the root to the end of the array and restore the heap property on the shrinking prefix.",
    constraints: ["1 <= nums.length <= 14", "-1000 <= nums[i] <= 1000"],
    example: {
      input: "nums = [38, 27, 43, 3, 9, 82, 10]",
      output: "[3, 9, 10, 27, 38, 43, 82]",
      explanation: "Building the max-heap rearranges the array to [82, 27, 43, 3, 9, 38, 10] with 82 at the root; repeatedly extracting the root and re-heapifying then yields the sorted array.",
    },
  },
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
  diagram: `<svg viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="20" y="14" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Max-heap built from [38,27,43,3,9,82,10]: largest value (82) now at the root</text>
  <g stroke="var(--border-subtle)" stroke-width="1.5">
    <line x1="320" y1="40" x2="180" y2="90" /><line x1="320" y1="40" x2="460" y2="90" />
    <line x1="180" y1="100" x2="110" y2="150" /><line x1="180" y1="100" x2="250" y2="150" />
    <line x1="460" y1="100" x2="390" y2="150" /><line x1="460" y1="100" x2="530" y2="150" />
  </g>
  <circle cx="320" cy="30" r="22" fill="var(--accent-green)" fill-opacity="0.18" stroke="var(--accent-green)" stroke-width="2.5" /><text x="320" y="31" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">82</text>
  <circle cx="180" cy="90" r="22" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="180" y="91" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">27</text>
  <circle cx="460" cy="90" r="22" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="460" y="91" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">43</text>
  <circle cx="110" cy="150" r="22" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="110" y="151" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">3</text>
  <circle cx="250" cy="150" r="22" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="250" y="151" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">9</text>
  <circle cx="390" cy="150" r="22" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="390" y="151" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">38</text>
  <circle cx="530" cy="150" r="22" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="530" y="151" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">10</text>
  <text x="320" y="192" font-size="12" fill="var(--text-secondary)" text-anchor="middle" font-family="system-ui, sans-serif">array form (index 0 = root): [82, 27, 43, 3, 9, 38, 10]</text>
  <text x="320" y="212" font-size="12" fill="var(--accent-green)" text-anchor="middle" font-family="system-ui, sans-serif">Next: swap index 0 with the last index, then sift down to restore the heap</text>
</svg>`,
};
