import ExamPage from "@/components/exams/ExamPage";
import { EXAMS } from "@/components/exams/exams";
import questions from "@/data/exam/OracleVM";

export default function Exam() {
  return <ExamPage exam={EXAMS["oracle-vm"]} questions={questions} />;
}
