// components/linux/LinuxLayout.jsx
// Thin wrapper around the shared course layout.
import CourseLayout from "../common/CourseLayout";

export default function LinuxLayout({ children }) {
  return <CourseLayout course="linux">{children}</CourseLayout>;
}
