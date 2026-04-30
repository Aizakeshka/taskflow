const BASE_URL = 'http://localhost:8080/api'

function getToken() {
  return localStorage.getItem('token')
}

async function request(path, options = {}) {
  const token = getToken()

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })

  if (res.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/login'
    return
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message || `HTTP ${res.status}`)
  }

  if (res.status === 204) return null
  return res.json()
}

// Auth
// POST /api/auth/login      body: { username, password }
// POST /api/auth/register   body: { username, email, password, firstName, lastName, role? }
// Response: { accessToken, tokenType, userId, username, email, role }
export const authApi = {
  login: (username, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  register: (data) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
}

// Projects
// GET    /api/projects                     — ADMIN, MANAGER, USER
// GET    /api/projects/active              — ADMIN, MANAGER, USER
// GET    /api/projects/search?keyword=     — ADMIN, MANAGER, USER
// GET    /api/projects/{id}                — ADMIN, MANAGER, USER
// GET    /api/projects/manager/{managerId} — ADMIN, MANAGER
// POST   /api/projects    body: { name, description?, startDate?, endDate?, managerId? }
// PUT    /api/projects/{id}                — ADMIN, MANAGER
// PATCH  /api/projects/{id}/toggle-status — ADMIN, MANAGER
// DELETE /api/projects/{id}               — ADMIN only
export const projectsApi = {
  getAll: () => request('/projects'),
  getActive: () => request('/projects/active'),
  search: (keyword) => request(`/projects/search?keyword=${encodeURIComponent(keyword)}`),
  getById: (id) => request(`/projects/${id}`),
  getByManager: (managerId) => request(`/projects/manager/${managerId}`),
  create: (data) => request('/projects', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  toggleStatus: (id) => request(`/projects/${id}/toggle-status`, { method: 'PATCH' }),
  delete: (id) => request(`/projects/${id}`, { method: 'DELETE' }),
}

// Tasks
// GET    /api/tasks                              — ADMIN, MANAGER only
// GET    /api/tasks/my                           — any authenticated user
// GET    /api/tasks/overdue                      — ADMIN, MANAGER
// GET    /api/tasks/{id}                         — any authenticated user
// GET    /api/tasks/project/{projectId}          — any authenticated user
// GET    /api/tasks/project/{projectId}/search?keyword=
// GET    /api/tasks/assignee/{assigneeId}        — ADMIN, MANAGER
// GET    /api/tasks/status/{status}              — any authenticated user
// GET    /api/tasks/priority/{priority}          — any authenticated user
// POST   /api/tasks   body: { title, description?, status?, priority?, dueDate?, projectId (required!), assigneeId? }
// PUT    /api/tasks/{id}                         — ADMIN, MANAGER, USER
// PATCH  /api/tasks/{id}/status?status=STATUS    — any authenticated (NOTE: query param, not body!)
// PATCH  /api/tasks/{id}/assign/{userId}         — ADMIN, MANAGER
// DELETE /api/tasks/{id}                         — ADMIN, MANAGER
export const tasksApi = {
  getAll: () => request('/tasks'),
  getMy: () => request('/tasks/my'),
  getOverdue: () => request('/tasks/overdue'),
  getById: (id) => request(`/tasks/${id}`),
  getByProject: (projectId) => request(`/tasks/project/${projectId}`),
  searchInProject: (projectId, keyword) => request(`/tasks/project/${projectId}/search?keyword=${encodeURIComponent(keyword)}`),
  getByAssignee: (assigneeId) => request(`/tasks/assignee/${assigneeId}`),
  getByStatus: (status) => request(`/tasks/status/${status}`),
  getByPriority: (priority) => request(`/tasks/priority/${priority}`),
  create: (data) => request('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  // ⚠️ status передаётся как query param, не в body
  updateStatus: (id, status) => request(`/tasks/${id}/status?status=${status}`, { method: 'PATCH' }),
  assign: (taskId, userId) => request(`/tasks/${taskId}/assign/${userId}`, { method: 'PATCH' }),
  delete: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
}

// Users
// GET    /api/users            — ADMIN only
// GET    /api/users/me         — any authenticated user
// GET    /api/users/{id}       — ADMIN only
// GET    /api/users/role/{role}— ADMIN only
// PUT    /api/users/{id}  body: { email?, firstName?, lastName?, password?, role?, enabled? }
// DELETE /api/users/{id}       — ADMIN only
export const usersApi = {
  getAll: () => request('/users'),
  getMe: () => request('/users/me'),
  getById: (id) => request(`/users/${id}`),
  getByRole: (role) => request(`/users/role/${role}`),
  update: (id, data) => request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/users/${id}`, { method: 'DELETE' }),
}

export default request
