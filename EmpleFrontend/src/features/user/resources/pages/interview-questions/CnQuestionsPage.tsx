"use client";

import { CN_QUESTIONS } from "../../data/CnQuestions";
import QuestionDocument from "../../viewer/QuestionDocument";

export default function CnQuestionsPage() {
  return <QuestionDocument title="Computer Networks Interview Questions" questions={CN_QUESTIONS} />;
}
