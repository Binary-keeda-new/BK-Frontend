import type { LearnInfo } from "@/lib/engine/types";

export const mergeTwoBstLearnInfo: LearnInfo = {
  problemStatement: {
    description:
      "You are given the roots of two separate binary search trees. Return a single sorted list containing every value from both trees, in ascending order.",
    constraints: [
      "0 <= number of nodes in each tree <= 1000",
      "-10^5 <= Node.value <= 10^5",
      "Each tree individually satisfies the BST property (values need not be unique across the two trees).",
      "Either tree may be empty.",
    ],
    example: {
      input: "treeA = [20, 10, 30], treeB = [25, 15, 35] (level order)",
      output: "[10, 15, 20, 25, 30, 35]",
      explanation: "In-order traversal gives A = [10, 20, 30] and B = [15, 25, 35]; merging those two sorted arrays front-to-back produces [10, 15, 20, 25, 30, 35].",
    },
  },
  whatIsIt:
    "Merging two BSTs here means producing one combined sorted sequence of every value from both trees. (A related but more involved variant — rebuilding a single balanced BST from the merged values — is a natural next step once you have the sorted sequence, using the same middle-element technique as the Balanced BST topic.)",
  whyUseful:
    "It combines two ideas you've already seen: a BST's in-order traversal is 'free sorting', and merging two sorted sequences is the same O(1)-per-step technique Merge Sort uses.",
  howItWorks: [
    "In-order traverse tree A into a sorted array — a BST's in-order traversal is 'free sorting'.",
    "In-order traverse tree B into a sorted array the same way.",
    "Walk both arrays with a pointer each, starting at index 0; at every step, compare the two current front elements and append the smaller one, advancing only that array's pointer.",
    "Once one array is exhausted, append whatever remains of the other array in one go — it's already sorted, so no more comparisons are needed.",
  ],
  limitations: ["This produces a sorted sequence, not a new BST — building a balanced BST from that sequence is a further (straightforward) step, shown separately in the Balanced BST topic's 'build' mode."],
  diagram: `<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width:640px">
  <text x="140" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">Tree A</text>
  <text x="500" y="16" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">Tree B</text>
  <line x1="140" y1="40" x2="80" y2="100" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="140" y1="40" x2="200" y2="100" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="500" y1="40" x2="440" y2="100" stroke="var(--border-subtle)" stroke-width="1.5" />
  <line x1="500" y1="40" x2="560" y2="100" stroke="var(--border-subtle)" stroke-width="1.5" />
  <circle cx="140" cy="40" r="18" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="140" y="40" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">20</text>
  <circle cx="80" cy="100" r="18" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="80" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">10</text>
  <circle cx="200" cy="100" r="18" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="200" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">30</text>
  <circle cx="500" cy="40" r="18" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="500" y="40" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">25</text>
  <circle cx="440" cy="100" r="18" fill="var(--bg-panel)" stroke="var(--accent-cyan)" stroke-width="2.5" /><text x="440" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">15</text>
  <circle cx="560" cy="100" r="18" fill="var(--bg-panel)" stroke="var(--border-subtle)" stroke-width="1.5" /><text x="560" y="100" font-size="12" fill="var(--text-primary)" text-anchor="middle" dominant-baseline="middle">35</text>
  <text x="140" y="138" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">A in-order: [10, 20, 30]</text>
  <text x="500" y="138" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">B in-order: [15, 25, 35]</text>
  <path d="M 95 100 L 320 100 L 425 100" fill="none" stroke="var(--accent-cyan)" stroke-width="2" stroke-dasharray="4 3" />
  <text x="320" y="88" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-secondary)" text-anchor="middle">compare 10 vs 15 → take 10</text>
  <text x="320" y="180" font-family="system-ui, sans-serif" font-size="12" fill="var(--text-primary)" text-anchor="middle">Merged: 10, 15, 20, 25, 30, 35</text>
</svg>`,
};
