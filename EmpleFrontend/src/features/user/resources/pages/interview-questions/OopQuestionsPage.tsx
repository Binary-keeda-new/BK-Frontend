"use client";

import { OOP_QUESTIONS } from "../../data/oopQuestions";
import QuestionDocument from "../../viewer/QuestionDocument";

export default function OopQuestionsPage() {
  return <QuestionDocument title="OOP Interview Questions" questions={OOP_QUESTIONS} />;
}
