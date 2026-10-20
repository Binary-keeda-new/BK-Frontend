"use client";

import { SortingPageTemplate } from "@/components/pages/SortingPageTemplate";
import { findTopic } from "@/lib/topics/registry";
import { selectionSortOperation } from "@/lib/topics/sorting/selection";
import { selectionSortLearnInfo } from "@/lib/topics/sorting/meta";

const topic = findTopic("selection-sort")!;

export default function SelectionSortPage() {
  return <SortingPageTemplate topic={topic} operation={selectionSortOperation} learn={selectionSortLearnInfo} />;
}
