import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { hashingAllOperationsContent } from "./all-operations";
import { twoSumContent } from "./two-sum";

export const hashingContent: Partial<Record<string, TopicContent>> = {
  "all-operations": hashingAllOperationsContent,
  "two-sum": twoSumContent,
};
