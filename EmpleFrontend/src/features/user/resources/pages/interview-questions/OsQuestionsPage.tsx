"use client";

import { OS_QUESTIONS } from "../../data/OsQuestions";
import QuestionDocument from "../../viewer/QuestionDocument";

export default function OsQuestionsPage() {
  return <QuestionDocument title="Operating Systems Interview Questions" questions={OS_QUESTIONS} />;
}
