/** Grouped optgroup options for JiT department selects */
export default function DeptSelectOptions({ grouped, placeholder = "Select department" }) {
  if (!grouped?.length) {
    return <option value="" disabled>{placeholder}</option>;
  }
  return (
    <>
      <option value="" disabled>
        {placeholder}
      </option>
      {grouped.map((g) => (
        <optgroup key={g.label} label={`${g.unit_type}: ${g.label}`}>
          {g.departments.map((d) => {
            const name = typeof d === "string" ? d : d.name;
            const key = typeof d === "string" ? d : d.id ?? d.name;
            return (
              <option key={key} value={name}>
                {name}
              </option>
            );
          })}
        </optgroup>
      ))}
    </>
  );
}
