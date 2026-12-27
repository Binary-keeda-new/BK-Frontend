import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { linkedListAllOperationsContent } from "./all-operations";
import { middleElementContent } from "./middle-element";
import { reverseListContent } from "./reverse-list";
import { loopDetectionContent } from "./loop-detection";
import { mergeTwoListsContent } from "./merge-two-lists";
import { polynomialSumContent } from "./polynomial-sum";

export const linkedListContent: Partial<Record<string, TopicContent>> = {
  "all-operations": linkedListAllOperationsContent,
  "middle-element": middleElementContent,
  "reverse-list": reverseListContent,
  "loop-detection": loopDetectionContent,
  "merge-two-linked-lists": mergeTwoListsContent,
  "polynomial-sum": polynomialSumContent,
};
