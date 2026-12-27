"use client";

import { ML_QUESTIONS } from "../../data/MlQuestions";
import QuestionDocument from "../../viewer/QuestionDocument";

export default function MlQuestionsPage() {
  return <QuestionDocument title="Machine Learning Interview Questions" questions={ML_QUESTIONS} />;
}
