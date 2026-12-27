import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { queueAllOperationsContent } from "./all-operations";
import { jobSchedulingContent } from "./job-scheduling";

export const queueContent: Partial<Record<string, TopicContent>> = {
  "all-operations": queueAllOperationsContent,
  "job-scheduling": jobSchedulingContent,
};
