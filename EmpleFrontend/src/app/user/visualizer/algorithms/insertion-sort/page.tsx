"use client";

import { SortingPageTemplate } from "@/components/pages/SortingPageTemplate";
import { findTopic } from "@/lib/topics/registry";
import { insertionSortOperation } from "@/lib/topics/sorting/insertion";
import { insertionSortLearnInfo } from "@/lib/topics/sorting/meta";

const topic = findTopic("insertion-sort")!;

export default function InsertionSortPage() {
  return <SortingPageTemplate topic={topic} operation={insertionSortOperation} learn={insertionSortLearnInfo} />;
}
