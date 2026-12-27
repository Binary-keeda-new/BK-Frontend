"use client";

import { DEVOPS_QUESTIONS } from "../../data/DevopsQuestions";
import QuestionDocument from "../../viewer/QuestionDocument";

export default function DevopsQuestionsPage() {
  return <QuestionDocument title="DevOps Interview Questions" questions={DEVOPS_QUESTIONS} />;
}
