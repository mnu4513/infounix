import ExamPage from "@/components/exams/ExamPage";
import { EXAMS } from "@/components/exams/exams";
import questions from "@/data/exam/OracleDatabase";

export default function Exam() {
  return <ExamPage exam={EXAMS["oracle-database"]} questions={questions} />;
}
