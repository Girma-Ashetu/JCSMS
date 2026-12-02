import { useState, useEffect } from "react";
import AdminCrud from "./components/AdminCrud";
import { sectionApi, deptApi } from "./api";

export default function Sections({ user }) {
  const [depts, setDepts] = useState([]);

  useEffect(() => {
    deptApi.list().then(setDepts).catch(() => {});
  }, []);

  const deptOptions = depts.map((d) => ({ value: d.id, label: d.name }));

  return (
    <AdminCrud
      title="Year & Section"
      desc="Year and section for each department"
      api={sectionApi}
      canEdit={user?.role === "Scheduler"}
      emptyForm={{ department_id: depts[0]?.id || "", study_year: 1, section_code: "01", capacity: 50 }}
      columns={[
        { key: "department_name", label: "Department" },
        { key: "study_year", label: "Year" },
        { key: "section_code", label: "Section" },
        { key: "capacity", label: "Capacity" },
      ]}
      formFields={[
        { key: "department_id", label: "Department", type: "select", required: true, options: deptOptions },
        { key: "study_year", label: "Study year (1-5)", type: "number", required: true },
        { key: "section_code", label: "Section code", required: true },
        { key: "capacity", label: "Capacity", type: "number" },
      ]}
    />
  );
}
