import { useState, useEffect, useMemo } from "react";
import { deptApi } from "../api";
import { JIT_ORG_UNITS, JIT_DEPARTMENT_NAMES } from "../constants/jitOrg";

/**
 * Loads JiT departments from the API, with constants fallback when offline or empty DB.
 */
export function useJitDepartments({ publicList = false } = {}) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = publicList ? deptApi.listPublic : deptApi.list;
    load()
      .then((list) => setRows(Array.isArray(list) ? list : []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [publicList]);

  const grouped = useMemo(() => {
    if (rows.length) {
      const map = new Map();
      for (const d of rows) {
        const label = d.faculty_name || d.college || "JiT Programs";
        if (!map.has(label)) {
          map.set(label, {
            label,
            unit_type: d.faculty_type || "Faculty",
            faculty_code: d.faculty_code,
            departments: [],
          });
        }
        map.get(label).departments.push(d);
      }
      return [...map.values()].sort((a, b) => {
        const order = { Faculty: 0, School: 1, Academy: 2 };
        const ta = order[a.unit_type] ?? 9;
        const tb = order[b.unit_type] ?? 9;
        return ta - tb || a.label.localeCompare(b.label);
      });
    }
    return JIT_ORG_UNITS.map((u) => ({
      label: u.name,
      unit_type: u.unit_type,
      faculty_code: u.code,
      departments: u.departments.map((name) => ({ id: name, name })),
    }));
  }, [rows]);

  const names = useMemo(
    () => (rows.length ? rows.map((d) => d.name) : [...JIT_DEPARTMENT_NAMES]),
    [rows]
  );

  return { rows, grouped, names, loading, fromApi: rows.length > 0 };
}
