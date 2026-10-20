"use client";

import { SortingPageTemplate } from "@/components/pages/SortingPageTemplate";
import { findTopic } from "@/lib/topics/registry";
import { bubbleSortOperation } from "@/lib/topics/sorting/bubble";
import { bubbleSortLearnInfo } from "@/lib/topics/sorting/meta";

const topic = findTopic("bubble-sort")!;

export default function BubbleSortPage() {
  return <SortingPageTemplate topic={topic} operation={bubbleSortOperation} learn={bubbleSortLearnInfo} />;
}
