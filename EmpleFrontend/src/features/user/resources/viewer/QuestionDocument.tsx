"use client";

import dynamic from "next/dynamic";
import type { InterviewQuestion } from "../types/interviewQuestion";

// The viewer is only downloaded when a subject is opened.
const DocumentViewer = dynamic(() => import("./DocumentViewer"), {
  ssr: false,
  loading: () => (
    <p role="status" style={{ padding: "64px 16px", textAlign: "center", color: "var(--muted2)", fontSize: "14px" }}>
      Loading document…
    </p>
  ),
});

export default function QuestionDocument(props: { title: string; questions: InterviewQuestion[] }) {
  return <DocumentViewer {...props} />;
}
