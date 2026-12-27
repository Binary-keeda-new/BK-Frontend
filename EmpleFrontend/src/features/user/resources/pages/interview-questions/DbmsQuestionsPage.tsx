"use client";

import { DBMS_QUESTIONS } from "../../data/DbmsQuestions";
import QuestionDocument from "../../viewer/QuestionDocument";

export default function DbmsQuestionsPage() {
  return <QuestionDocument title="DBMS Interview Questions" questions={DBMS_QUESTIONS} />;
}
