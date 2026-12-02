import AdminCrud from "./components/AdminCrud";
import { announcementApi } from "./api";

export default function Announcements({ user }) {
  return (
    <AdminCrud
      title="Announcements"
      desc="Notices for staff and students"
      api={announcementApi}
      canEdit={user?.role === "Scheduler"}
      emptyForm={{ title: "", body: "", audience: "All" }}
      columns={[
        { key: "title", label: "Title" },
        { key: "audience", label: "Audience" },
        { key: "published_at", label: "Published", render: (r) => new Date(r.published_at).toLocaleDateString() },
      ]}
      formFields={[
        { key: "title", label: "Title", required: true },
        { key: "body", label: "Message", type: "textarea", required: true },
        { key: "audience", label: "Audience", type: "select", options: [
          { value: "All", label: "All" },
          { value: "Students", label: "Students" },
          { value: "Instructors", label: "Instructors" },
          { value: "Department", label: "Department" },
          { value: "Scheduler", label: "Scheduler" },
        ]},
      ]}
    />
  );
}
