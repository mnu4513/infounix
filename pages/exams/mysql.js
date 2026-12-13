import ExamPage from "@/components/exams/ExamPage";
import { EXAMS } from "@/components/exams/exams";
import questions from "@/data/exam/Mysql";

export default function Exam() {
  return <ExamPage exam={EXAMS["mysql"]} questions={questions} />;
}
