"use client";

import { SortingPageTemplate } from "@/components/pages/SortingPageTemplate";
import { findTopic } from "@/lib/topics/registry";
import { quickSortOperation } from "@/lib/topics/sorting/quick";
import { quickSortLearnInfo } from "@/lib/topics/sorting/meta";

const topic = findTopic("quick-sort")!;

export default function QuickSortPage() {
  return <SortingPageTemplate topic={topic} operation={quickSortOperation} learn={quickSortLearnInfo} />;
}
