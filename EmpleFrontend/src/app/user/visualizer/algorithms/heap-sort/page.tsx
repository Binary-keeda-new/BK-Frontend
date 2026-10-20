"use client";

import { SortingPageTemplate } from "@/components/pages/SortingPageTemplate";
import { findTopic } from "@/lib/topics/registry";
import { heapSortOperation } from "@/lib/topics/sorting/heapsort";
import { heapSortLearnInfo } from "@/lib/topics/sorting/meta";

const topic = findTopic("heap-sort")!;

export default function HeapSortPage() {
  return <SortingPageTemplate topic={topic} operation={heapSortOperation} learn={heapSortLearnInfo} />;
}
