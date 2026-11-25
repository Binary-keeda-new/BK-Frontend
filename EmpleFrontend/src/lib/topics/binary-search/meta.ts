import type { LearnInfo } from "@/lib/engine/types";

export const binarySearchLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "Given a sorted array of distinct integers and a target value, return the index of the target in the array using binary search, or report that it is not present. The search must run in O(log n) time by repeatedly halving the search space.",
    constraints: [
      "1 <= nums.length <= 10^5",
      "nums is sorted in ascending order",
      "-10^9 <= nums[i], target <= 10^9",
      "all values in nums are distinct",
    ],
    example: {
      input: "nums = [3, 9, 14, 22, 35, 48, 60, 71], target = 48",
      output: "index 5",
      explanation: "mid = 3 (value 22) is less than 48, so the right half [4,7] is searched next; mid = 5 (value 48) matches the target.",
    },
  },
  whatIsIt:
    "Binary Search finds a target value in a sorted array by repeatedly comparing it to the middle element and discarding the half of the array that cannot contain it.",
  whyUseful:
    "It turns an O(n) linear scan into an O(log n) search — for an array of a million elements, that's about 20 comparisons instead of up to a million.",
  howItWorks: [
    "Maintain a search window [left, right], initially the whole array.",
    "Compute mid = left + (right - left) / 2.",
    "If arr[mid] equals the target, it's found.",
    "If arr[mid] is smaller, the target must be to the right — move left = mid + 1.",
    "If arr[mid] is larger, the target must be to the left — move right = mid - 1.",
    "Repeat until the window is empty (left > right), meaning the target isn't present.",
  ],
  limitations: ["The array must already be sorted — binary search on unsorted data gives incorrect results."],
  diagram: `<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <defs>
    <marker id="arrow-binary-search" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--text-muted)" />
    </marker>
  </defs>
  <text x="20" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)">Searching for 48: first mid=3 (22&lt;48) discards the left half, then mid=5 (48) is found</text>
  <rect x="20" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" opacity="0.35" /><text x="42" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle" opacity="0.5">3</text><text x="42" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">0</text>
  <rect x="68" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" opacity="0.35" /><text x="90" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle" opacity="0.5">9</text><text x="90" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">1</text>
  <rect x="116" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" opacity="0.35" /><text x="138" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle" opacity="0.5">14</text><text x="138" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">2</text>
  <rect x="164" y="30" width="44" height="44" rx="6" fill="var(--accent-orange)" fill-opacity="0.12" stroke="var(--accent-orange)" stroke-width="2" opacity="0.5" /><text x="186" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle" opacity="0.6">22</text><text x="186" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">3</text>
  <rect x="212" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="234" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">35</text><text x="234" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">4</text>
  <rect x="260" y="30" width="44" height="44" rx="6" fill="var(--accent-green)" fill-opacity="0.15" stroke="var(--accent-green)" stroke-width="2.5" /><text x="282" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">48</text><text x="282" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">5</text>
  <rect x="308" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="330" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">60</text><text x="330" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">6</text>
  <rect x="356" y="30" width="44" height="44" rx="6" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="378" y="54" font-size="13" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">71</text><text x="378" y="86" font-size="10" fill="var(--text-muted)" text-anchor="middle">7</text>
  <line x1="234" y1="20" x2="234" y2="28" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-binary-search)" /><text x="234" y="14" font-size="11" fill="var(--accent-cyan)" text-anchor="middle" font-family="system-ui, sans-serif">L=4</text>
  <line x1="378" y1="20" x2="378" y2="28" stroke="var(--accent-cyan)" stroke-width="2" marker-end="url(#arrow-binary-search)" /><text x="378" y="14" font-size="11" fill="var(--accent-cyan)" text-anchor="middle" font-family="system-ui, sans-serif">R=7</text>
  <line x1="282" y1="118" x2="282" y2="78" stroke="var(--accent-green)" stroke-width="2" marker-end="url(#arrow-binary-search)" /><text x="282" y="132" font-size="12" fill="var(--accent-green)" text-anchor="middle" font-family="system-ui, sans-serif">mid=5, found 48</text>
</svg>`,
};
