// components/ansible/AnsibleLayout.jsx
// Thin wrapper around the shared course layout.
import CourseLayout from "../common/CourseLayout";

export default function AnsibleLayout({ children }) {
  return <CourseLayout course="ansible">{children}</CourseLayout>;
}
