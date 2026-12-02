import AdminCrud from "./components/AdminCrud";
import { facultyApi } from "./api";

export default function Faculties({ user }) {
  return (
    <AdminCrud
      title="Faculties, Schools & Academy"
      desc="Faculties, schools, and the Aviation Academy"
      api={facultyApi}
      canEdit={user?.role === "Scheduler"}
      emptyForm={{ name: "", code: "", dean: "", description: "", unit_type: "Faculty" }}
      columns={[
        { key: "name", label: "Name" },
        { key: "code", label: "Code" },
        { key: "unit_type", label: "Type" },
        { key: "dean", label: "Dean / Director" },
        { key: "department_count", label: "Programs" },
      ]}
      formFields={[
        { key: "name", label: "Unit name", required: true },
        { key: "code", label: "Code" },
        {
          key: "unit_type",
          label: "Unit type",
          type: "select",
          required: true,
          options: [
            { value: "Faculty", label: "Faculty" },
            { value: "School", label: "School" },
            { value: "Academy", label: "Academy" },
          ],
        },
        { key: "dean", label: "Dean / Director" },
        { key: "description", label: "Description", type: "textarea" },
      ]}
    />
  );
}
