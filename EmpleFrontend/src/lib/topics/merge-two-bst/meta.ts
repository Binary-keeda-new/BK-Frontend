import type { LearnInfo } from "@/lib/engine/types";

export const mergeTwoBstLearnInfo: LearnInfo = {
  whatIsIt:
    "Merging two BSTs here means producing one combined sorted sequence of every value from both trees. (A related but more involved variant — rebuilding a single balanced BST from the merged values — is a natural next step once you have the sorted sequence, using the same middle-element technique as the Balanced BST topic.)",
  whyUseful:
    "It combines two ideas you've already seen: a BST's in-order traversal is 'free sorting', and merging two sorted sequences is the same O(1)-per-step technique Merge Sort uses.",
  howItWorks: [
    "In-order traverse tree A into a sorted array.",
    "In-order traverse tree B into a sorted array.",
    "Merge the two sorted arrays with a two-pointer scan, always taking the smaller of the two current fronts.",
  ],
  limitations: ["This produces a sorted sequence, not a new BST — building a balanced BST from that sequence is a further (straightforward) step, shown separately in the Balanced BST topic's 'build' mode."],
};
