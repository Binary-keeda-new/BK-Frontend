import type { TopicContent } from "@/features/visualizer/lib/content-types";
import { arraysContent } from "./arrays";
import { stringsContent } from "./strings";
import { stackContent } from "./stack";
import { queueContent } from "./queue";
import { hashingContent } from "./hashing";
import { linkedListContent } from "./linked-list";
import { treeContent } from "./tree";

export const dsContentRegistry: Partial<Record<string, Partial<Record<string, TopicContent>>>> = {
  arrays: arraysContent,
  strings: stringsContent,
  stack: stackContent,
  queue: queueContent,
  hashing: hashingContent,
  "linked-list": linkedListContent,
  tree: treeContent,
};
