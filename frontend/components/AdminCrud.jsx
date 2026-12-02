import { useState, useEffect, useMemo } from "react";
import Pagination from "./Pagination";

/**
 * Reusable CRUD table (Bro Code / Mosh dark style).
 * api: { list, create, update, remove }
 * columns: [{ key, label, render? }]
 * formFields: [{ key, label, type?, options?, required? }]
 */
export default function AdminCrud({
  title,
  desc,
  api,
  columns,
  formFields,
  emptyForm,
  canEdit,
  idKey = "id",
}) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [delId, setDelId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortKey, setSortKey] = useState(columns[0]?.key);
  const [sortDir, setSortDir] = useState("asc");

  const load = () => {
    setLoading(true);
    api.list()
      .then((d) => setRows(Array.isArray(d) ? d : []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const showToast = (m) => { setToast(m); setTimeout(() => setToast(""), 3000); };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    let list = rows;
    if (q) {
      list = list.filter((r) =>
        columns.some((c) => String(r[c.key] ?? "").toLowerCase().includes(q))
      );
    }
    list = [...list].sort((a, b) => {
      const av = a[sortKey] ?? "";
      const bv = b[sortKey] ?? "";
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [rows, search, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const openAdd = () => { setForm(emptyForm); setEditId(null); setError(""); setModal(true); };
  const openEdit = (row) => {
    const f = { ...emptyForm };
    formFields.forEach((ff) => { f[ff.key] = row[ff.key] ?? emptyForm[ff.key]; });
    setForm(f);
    setEditId(row[idKey]);
    setError("");
    setModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editId) {
        await api.update(editId, form);
        showToast("Updated");
      } else {
        await api.create(form);
        showToast("Created");
      }
      setModal(false);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async () => {
    try {
      await api.remove(delId);
      showToast("Deleted");
      setDelId(null);
      load();
    } catch (err) {
      showToast(err.message);
    }
  };

  if (loading) return <div className="page-loading">Loading…</div>;

  return (
    <div>
      {toast && <div className="toast-success">✓ {toast}</div>}
      <div className="page-header">
        <div>
          <div className="page-title">{title}</div>
          <div className="page-desc">{desc || `${filtered.length} record(s)`}</div>
        </div>
        {canEdit && <button type="button" className="btn btn-primary" onClick={openAdd}>➕ Add</button>}
      </div>

      <div className="toolbar card" style={{ marginBottom: 16, padding: 16 }}>
        <input
          className="form-control"
          placeholder="Search…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          style={{ maxWidth: 320 }}
        />
        <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
          🖨 Print
        </button>
      </div>

      <div className="card table-wrap printable-area">
        <table>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key}>
                  <button type="button" className="th-sort" onClick={() => toggleSort(c.key)}>
                    {c.label} {sortKey === c.key ? (sortDir === "asc" ? "↑" : "↓") : ""}
                  </button>
                </th>
              ))}
              {canEdit && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 ? (
              <tr><td colSpan={columns.length + (canEdit ? 1 : 0)} className="empty-cell">No data</td></tr>
            ) : paged.map((row) => (
              <tr key={row[idKey]}>
                {columns.map((c) => (
                  <td key={c.key}>{c.render ? c.render(row) : row[c.key]}</td>
                ))}
                {canEdit && (
                  <td>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(row)}>Edit</button>
                    {" "}
                    <button type="button" className="btn btn-outline btn-sm" style={{ color: "#ff5252" }} onClick={() => setDelId(row[idKey])}>Del</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination
          page={page}
          totalPages={totalPages}
          pageSize={pageSize}
          total={filtered.length}
          onPageChange={setPage}
          onPageSizeChange={(n) => { setPageSize(n); setPage(1); }}
        />
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{editId ? "Edit" : "Add"} {title}</div>
              <button type="button" className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={save}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                {formFields.map((ff) => (
                  <div className="form-group" key={ff.key}>
                    <label className="form-label">{ff.label}{ff.required && <span> *</span>}</label>
                    {ff.type === "select" ? (
                      <select className="form-control" value={form[ff.key]} onChange={(e) => setForm((p) => ({ ...p, [ff.key]: e.target.value }))} required={ff.required}>
                        {ff.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    ) : ff.type === "textarea" ? (
                      <textarea className="form-control" rows={3} value={form[ff.key]} onChange={(e) => setForm((p) => ({ ...p, [ff.key]: e.target.value }))} required={ff.required} />
                    ) : (
                      <input
                        type={ff.type || "text"}
                        className="form-control"
                        value={form[ff.key] ?? ""}
                        onChange={(e) => setForm((p) => ({ ...p, [ff.key]: ff.type === "number" ? Number(e.target.value) : e.target.value }))}
                        required={ff.required}
                      />
                    )}
                  </div>
                ))}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {delId && (
        <div className="modal-overlay" onClick={() => setDelId(null)}>
          <div className="modal" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Confirm Delete</div>
              <button type="button" className="modal-close" onClick={() => setDelId(null)}>×</button>
            </div>
            <div className="modal-body">
              <p style={{ color: "var(--jit-muted)", lineHeight: 1.6 }}>Are you sure you want to delete this record? This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline" onClick={() => setDelId(null)}>Cancel</button>
              <button type="button" className="btn btn-danger" onClick={remove}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
