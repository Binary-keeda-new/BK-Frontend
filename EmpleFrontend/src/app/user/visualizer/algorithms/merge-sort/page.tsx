"use client";

import { SortingPageTemplate } from "@/components/pages/SortingPageTemplate";
import { findTopic } from "@/lib/topics/registry";
import { mergeSortOperation } from "@/lib/topics/sorting/merge";
import { mergeSortLearnInfo } from "@/lib/topics/sorting/meta";

const topic = findTopic("merge-sort")!;

export default function MergeSortPage() {
  return <SortingPageTemplate topic={topic} operation={mergeSortOperation} learn={mergeSortLearnInfo} />;
}
