import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { arraysAllOperationsContent } from "./all-operations";
import { sumOfArrayContent } from "./sum-of-array";
import { maxMinInArrayContent } from "./max-min-in-array";
import { secondLargestContent } from "./second-largest";
import { reverseArrayContent } from "./reverse-array";
import { bubbleSortContent } from "./bubble-sort";
import { selectionSortContent } from "./selection-sort";
import { insertionSortContent } from "./insertion-sort";

export const arraysContent: Partial<Record<string, TopicContent>> = {
  "all-operations": arraysAllOperationsContent,
  "sum-of-array": sumOfArrayContent,
  "max-min-in-array": maxMinInArrayContent,
  "second-largest": secondLargestContent,
  "reverse-array": reverseArrayContent,
  "bubble-sort": bubbleSortContent,
  "selection-sort": selectionSortContent,
  "insertion-sort": insertionSortContent,
};
