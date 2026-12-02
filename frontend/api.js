// ── JIT CSMS API Service ────────────────────────────────────────────────────
// Vite proxies /api → http://localhost:3001/api
// Token stored in localStorage under "jit_token"

const BASE = "/api";

function getToken() {
  return localStorage.getItem("jit_token");
}

async function request(method, path, body = null) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${BASE}${path}`, opts);

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = data.error || data.message || `HTTP ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

const get  = (path)       => request("GET",    path);
const post = (path, body) => request("POST",   path, body);
const put  = (path, body) => request("PUT",    path, body);
const del  = (path)       => request("DELETE", path);

export const authApi = {
  login:    (creds) => post("/auth/login", creds),
  register: (body)  => post("/auth/register", body),
  me:       ()       => get("/auth/me"),
  changePassword: (body) => post("/auth/password", body),
};

export const facultyApi = {
  list: () => get("/faculties"),
  create: (b) => post("/faculties", b),
  update: (id, b) => put(`/faculties/${id}`, b),
  remove: (id) => del(`/faculties/${id}`),
};

export const buildingApi = {
  list: () => get("/buildings"),
  create: (b) => post("/buildings", b),
  update: (id, b) => put(`/buildings/${id}`, b),
  remove: (id) => del(`/buildings/${id}`),
};

export const academicYearApi = {
  list: () => get("/academic-years"),
  current: () => get("/academic-years/current"),
  create: (b) => post("/academic-years", b),
  update: (id, b) => put(`/academic-years/${id}`, b),
  remove: (id) => del(`/academic-years/${id}`),
};

export const sectionApi = {
  list: (q = {}) => get(`/sections?${new URLSearchParams(q)}`),
  create: (b) => post("/sections", b),
  update: (id, b) => put(`/sections/${id}`, b),
  remove: (id) => del(`/sections/${id}`),
};

export const announcementApi = {
  list: () => get("/announcements"),
  create: (b) => post("/announcements", b),
  update: (id, b) => put(`/announcements/${id}`, b),
  remove: (id) => del(`/announcements/${id}`),
};

export const feedbackApi = {
  list: () => get("/feedback"),
  create: (b) => post("/feedback", b),
  setStatus: (id, status) => request("PATCH", `/feedback/${id}/status`, { status }),
};

export const offeringApi = {
  list: (q = {}) => get(`/offerings?${new URLSearchParams(q)}`),
  create: (b) => post("/offerings", b),
  setStatus: (id, status) => request("PATCH", `/offerings/${id}/status`, { status }),
  remove: (id) => del(`/offerings/${id}`),
};

export const deptApi = {
  list: (q = {}) => get(`/departments?${new URLSearchParams(q)}`),
  listPublic: async () => {
    const res = await fetch(`${BASE}/departments/public/list`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  },
  grouped: () => get("/departments/grouped"),
  get: (id) => get(`/departments/${id}`),
  create: (body) => post("/departments", body),
  update: (id, b) => put(`/departments/${id}`, b),
  remove: (id) => del(`/departments/${id}`),
};

export const instrApi = {
  list:   (q = {}) => get(`/instructors?${new URLSearchParams(q)}`),
  get:    (id)     => get(`/instructors/${id}`),
  create: (body)   => post("/instructors", body),
  update: (id, b)  => put(`/instructors/${id}`, b),
  remove: (id)     => del(`/instructors/${id}`),
};

export const roomApi = {
  list:   (q = {}) => get(`/rooms?${new URLSearchParams(q)}`),
  get:    (id)     => get(`/rooms/${id}`),
  create: (body)   => post("/rooms", body),
  update: (id, b)  => put(`/rooms/${id}`, b),
  remove: (id)     => del(`/rooms/${id}`),
};

export const userApi = {
  list:   ()       => get("/users"),
  get:    (id)     => get(`/users/${id}`),
  create: (body)   => post("/users", body),
  update: (id, b)  => put(`/users/${id}`, b),
  remove: (id)     => del(`/users/${id}`),
};

export const courseApi = {
  list:   (q = {}) => get(`/courses?${new URLSearchParams(q)}`),
  get:    (id)     => get(`/courses/${id}`),
  create: (body)   => post("/courses", body),
  update: (id, b)  => put(`/courses/${id}`, b),
  remove: (id)     => del(`/courses/${id}`),
};

export const schedApi = {
  list:   (q = {}) => get(`/schedules?${new URLSearchParams(q)}`),
  get:    (id)     => get(`/schedules/${id}`),
  create: (body)   => post("/schedules", body),
  update: (id, b)  => put(`/schedules/${id}`, b),
  remove: (id)     => del(`/schedules/${id}`),
  stats:  ()       => get("/schedules/stats/summary"),
};
