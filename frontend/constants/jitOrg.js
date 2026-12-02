/**
 * Jimma Institute of Technology (JiT) — academic units & programs.
 * Used as UI fallback when the API is unavailable (e.g. registration page).
 */
export const JIT_ORG_UNITS = [
  {
    name: "Faculty of Computing and Informatics",
    code: "FCI",
    unit_type: "Faculty",
    departments: ["Computer Science", "Information Technology", "Information Science", "Software Engineering"],
  },
  {
    name: "Faculty of Civil and Environmental Engineering",
    code: "FCEE",
    unit_type: "Faculty",
    departments: [
      "Civil Engineering",
      "Water Supply & Environmental Engineering",
      "Hydraulic and Water Resources Engineering",
      "Architecture and Urban Planning",
    ],
  },
  {
    name: "Faculty of Electrical and Computer Engineering",
    code: "FECE",
    unit_type: "Faculty",
    departments: [
      "Communication Engineering",
      "Power Systems Engineering",
      "Industrial Control and Instrumentation Engineering",
      "Computer Engineering",
    ],
  },
  {
    name: "Faculty of Materials Science & Engineering",
    code: "FMSE",
    unit_type: "Faculty",
    departments: ["Materials Science and Engineering"],
  },
  {
    name: "School of Chemical Engineering",
    code: "SChE",
    unit_type: "School",
    departments: ["Chemical Engineering"],
  },
  {
    name: "School of Biomedical Engineering",
    code: "SBME",
    unit_type: "School",
    departments: ["Biomedical Engineering"],
  },
  {
    name: "Aviation Science and Aerospace Engineering Academy",
    code: "ASAEA",
    unit_type: "Academy",
    departments: ["Aviation Science and Aerospace Engineering"],
  },
];

export const JIT_DEPARTMENT_NAMES = JIT_ORG_UNITS.flatMap((u) => u.departments);

export const JIT_SUMMARY =
  "Jimma Institute of Technology (JiT) offers engineering and technology programs across five faculties, two specialized schools, and the Aviation Science and Aerospace Engineering Academy.";
