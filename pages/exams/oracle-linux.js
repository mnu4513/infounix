import ExamPage from "@/components/exams/ExamPage";
import { EXAMS } from "@/components/exams/exams";
import questions from "@/data/exam/OralceLinux";

export default function Exam() {
  return <ExamPage exam={EXAMS["oracle-linux"]} questions={questions} />;
}
