"use client";

import { CYBER_QUESTIONS } from "../../data/CyberQuestions";
import QuestionDocument from "../../viewer/QuestionDocument";

export default function CyberQuestionsPage() {
  return <QuestionDocument title="Cyber Security Interview Questions" questions={CYBER_QUESTIONS} />;
}
