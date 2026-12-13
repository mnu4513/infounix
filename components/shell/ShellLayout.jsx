// components/shell/ShellLayout.jsx
// Thin wrapper around the shared course layout.
import CourseLayout from "../common/CourseLayout";

export default function ShellLayout({ children }) {
  return <CourseLayout course="shell">{children}</CourseLayout>;
}
