import { useState, useEffect } from "react";
import { userApi } from "./api";

export default function Users({ user }) {
  const [list, setList]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
    email: "",
    role: "Student",
    status: "Active"
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");

  // Only Scheduler role can manage users
  const canManage = user?.role === "Scheduler";

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await userApi.list();
      setList(data);
    } catch (err) {
      setError(err.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await userApi.update(editingId, formData);
      } else {
        await userApi.create(formData);
      }
      await loadUsers();
      closeModal();
    } catch (err) {
      alert(err.message || "Failed to save user");
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      name: item.name,
      username: item.username,
      password: "", // Don't populate password
      email: item.email,
      role: item.role,
      status: item.status
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      await userApi.remove(id);
      await loadUsers();
    } catch (err) {
      alert(err.message || "Failed to delete user");
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({
      name: "",
      username: "",
      password: "",
      email: "",
      role: "Student",
      status: "Active"
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
  };

  // Filter and search
  const filteredList = list.filter(item => {
    const matchesSearch = 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === "All" || item.role === filterRole;
    const matchesStatus = filterStatus === "All" || item.status === filterStatus;
    return matchesSearch && matchesRole && matchesStatus;
  });

  if (!canManage) {
    return (
      <div className="page-container">
        <div className="alert alert-warning">
          ⚠️ You do not have permission to manage users. Only Scheduler role can access this page.
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-state">Loading users...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="alert alert-error">
          ❌ {error}
          <button className="btn-link" onClick={loadUsers}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header Actions */}
      <div className="page-header">
        <div className="page-stats">
          <div className="stat-card">
            <div className="stat-value">{list.length}</div>
            <div className="stat-label">Total Users</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{list.filter(u => u.status === "Active").length}</div>
            <div className="stat-label">Active</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{list.filter(u => u.role === "Scheduler").length}</div>
            <div className="stat-label">Schedulers</div>
          </div>
        </div>
        <button className="btn-primary" onClick={openCreateModal}>
          ➕ Add User
        </button>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search by name, username, or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          className="filter-select"
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
        >
          <option value="All">All Roles</option>
          <option value="Scheduler">Scheduler</option>
          <option value="Department">Department</option>
          <option value="Instructor">Instructor</option>
          <option value="Student">Student</option>
        </select>
        <select
          className="filter-select"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="data-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Last Login</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredList.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-state">
                  No users found
                </td>
              </tr>
            ) : (
              filteredList.map((item) => (
                <tr key={item.id}>
                  <td className="font-medium">{item.name}</td>
                  <td>{item.username}</td>
                  <td>{item.email}</td>
                  <td>
                    <span className={`badge badge-${item.role.toLowerCase()}`}>
                      {item.role}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${item.status === "Active" ? "success" : "inactive"}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="text-muted">
                    {item.last_login ? new Date(item.last_login).toLocaleDateString() : "Never"}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-icon-sm"
                        onClick={() => handleEdit(item)}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn-icon-sm btn-danger"
                        onClick={() => handleDelete(item.id)}
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{editingId ? "Edit User" : "Add New User"}</div>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Abebe Tadesse"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Username *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      placeholder="e.g., abebe_t"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input
                      type="email"
                      className="form-control"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g., abebe.t@jit.edu"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Password {editingId ? "(leave blank to keep current)" : "*"}</label>
                    <input
                      type="password"
                      className="form-control"
                      required={!editingId}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder={editingId ? "Leave blank to keep current" : "Enter password"}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Role *</label>
                    <select
                      className="form-control"
                      required
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    >
                      <option value="Student">Student</option>
                      <option value="Instructor">Instructor</option>
                      <option value="Department">Department</option>
                      <option value="Scheduler">Scheduler</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Status *</label>
                    <select
                      className="form-control"
                      required
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? "Update User" : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
