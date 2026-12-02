import AdminCrud from "./components/AdminCrud";
import { academicYearApi } from "./api";

export default function AcademicYears({ user }) {
  return (
    <AdminCrud
      title="Academic Years"
      desc="Academic year periods"
      api={academicYearApi}
      canEdit={user?.role === "Scheduler"}
      emptyForm={{ label: "", start_date: "", end_date: "", is_current: 0 }}
      columns={[
        { key: "label", label: "Year" },
        { key: "start_date", label: "Start" },
        { key: "end_date", label: "End" },
        { key: "is_current", label: "Current", render: (r) => (r.is_current ? "Yes" : "—") },
      ]}
      formFields={[
        { key: "label", label: "Label (e.g. 2025-2026)", required: true },
        { key: "start_date", label: "Start date", type: "date", required: true },
        { key: "end_date", label: "End date", type: "date", required: true },
        { key: "is_current", label: "Current year (0 or 1)", type: "number" },
      ]}
    />
  );
}
