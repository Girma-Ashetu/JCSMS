import AdminCrud from "./components/AdminCrud";
import { buildingApi } from "./api";

export default function Buildings({ user }) {
  return (
    <AdminCrud
      title="Buildings"
      desc="Campus buildings"
      api={buildingApi}
      canEdit={user?.role === "Scheduler"}
      emptyForm={{ name: "", code: "", address: "", floors: 1, status: "Active" }}
      columns={[
        { key: "name", label: "Building" },
        { key: "code", label: "Code" },
        { key: "floors", label: "Floors" },
        { key: "status", label: "Status" },
      ]}
      formFields={[
        { key: "name", label: "Name", required: true },
        { key: "code", label: "Code" },
        { key: "address", label: "Address" },
        { key: "floors", label: "Floors", type: "number" },
        { key: "status", label: "Status", type: "select", options: [
          { value: "Active", label: "Active" },
          { value: "Inactive", label: "Inactive" },
        ]},
      ]}
    />
  );
}
