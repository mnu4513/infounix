// components/solaris/SolarisLayout.jsx
// Thin wrapper around the shared course layout.
import CourseLayout from "../common/CourseLayout";

export default function SolarisLayout({ children }) {
  return <CourseLayout course="solaris">{children}</CourseLayout>;
}
