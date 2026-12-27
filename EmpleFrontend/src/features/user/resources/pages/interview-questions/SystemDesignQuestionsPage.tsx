"use client";

import { SYSTEM_DESIGN_QUESTIONS } from "../../data/systemDesignQuestions";
import QuestionDocument from "../../viewer/QuestionDocument";

export default function SystemDesignQuestionsPage() {
  return <QuestionDocument title="System Design Interview Questions" questions={SYSTEM_DESIGN_QUESTIONS} />;
}
