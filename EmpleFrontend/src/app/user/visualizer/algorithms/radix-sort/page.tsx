"use client";

import { SortingPageTemplate } from "@/components/pages/SortingPageTemplate";
import { findTopic } from "@/lib/topics/registry";
import { radixSortOperation } from "@/lib/topics/sorting/radix";
import { radixSortLearnInfo } from "@/lib/topics/sorting/meta";

const topic = findTopic("radix-sort")!;

export default function RadixSortPage() {
  return <SortingPageTemplate topic={topic} operation={radixSortOperation} learn={radixSortLearnInfo} />;
}
