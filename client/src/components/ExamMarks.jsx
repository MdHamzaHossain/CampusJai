// Exam labels inside a calendar day box: up to 2 universities, then "+4".
// exams = [{ shortName, type, department }, ...]
import { LuGraduationCap } from "react-icons/lu";

export function examSummary(exams) {
  // one name per university, even if it has a midterm and a department final that day
  const names = [...new Set(exams.map((exam) => exam.shortName))];
  const shown = names.slice(0, 2).join(", ");
  const extra = names.length - 2;
  return extra > 0 ? `${shown} +${extra}` : shown;
}

export default function ExamMarks({ exams }) {
  if (!exams || exams.length === 0) return null;
  return (
    <div className="exam-mark" title={exams.map(describeExam).join("\n")}>
      <LuGraduationCap />
      {examSummary(exams)}
    </div>
  );
}

// "NDUB midterm (whole university)" / "BUET final (EEE)"
export function describeExam(exam) {
  const type = exam.type === "FINAL" ? "final" : "midterm";
  const who = exam.department ? exam.department : "whole university";
  return `${exam.shortName} ${type} (${who})`;
}
