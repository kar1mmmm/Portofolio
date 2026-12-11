const rawApiUrl = import.meta.env.VITE_API_URL;
const API_BASE_URL = (rawApiUrl !== undefined ? rawApiUrl : 'http://localhost:4000').replace(/\/+$/, '');

async function requestJson(path, options = {}) {
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? 6000;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const headers = {
    Accept: 'application/json',
    ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(options.csrfToken ? { 'X-CSRF-Token': options.csrfToken } : {}),
  };

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method || 'GET',
      headers,
      credentials: options.credentials || 'same-origin',
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok) {
      const errorMessage =
        payload?.error?.message || `Permintaan gagal dengan status HTTP ${response.status}.`;
      const err = new Error(errorMessage);
      err.status = response.status;
      err.code = payload?.error?.code || 'HTTP_ERROR';
      err.details = payload?.error?.details || [];
      throw err;
    }

    return payload;
  } catch (err) {
    if (err.name === 'AbortError') {
      const timeoutError = new Error('Koneksi ke server API melebihi batas waktu.');
      timeoutError.code = 'TIMEOUT';
      throw timeoutError;
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

// --- Public API ---

export async function fetchProjects({ category, featured, page = 1, limit = 20 } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'all') params.set('category', category);
  if (featured !== undefined) params.set('featured', String(featured));
  params.set('page', String(page));
  params.set('limit', String(limit));

  return requestJson(`/api/projects?${params.toString()}`);
}

export async function fetchProjectDetail(slug) {
  return requestJson(`/api/projects/${encodeURIComponent(slug)}`);
}

export async function fetchSiteContent() {
  return requestJson('/api/content', { timeoutMs: 4000 });
}

export async function submitContactMessage(formData) {
  return requestJson('/api/contact', {
    method: 'POST',
    body: formData,
    timeoutMs: 8000,
  });
}

export async function checkApiHealth() {
  return requestJson('/api/health', { timeoutMs: 3000 });
}

// --- Auth API ---

export async function loginAdmin({ username, password }) {
  return requestJson('/api/auth/login', {
    method: 'POST',
    credentials: 'include',
    body: { username, password },
    timeoutMs: 8000,
  });
}

export async function fetchCurrentAdmin() {
  return requestJson('/api/auth/me', {
    credentials: 'include',
    timeoutMs: 4000,
  });
}

export async function logoutAdmin(csrfToken) {
  return requestJson('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
    csrfToken,
    timeoutMs: 4000,
  });
}

// --- Admin CMS API ---

export async function fetchAdminStats() {
  return requestJson('/api/admin/stats', { credentials: 'include' });
}

export async function fetchAdminProjects() {
  return requestJson('/api/admin/projects', { credentials: 'include' });
}

export async function createAdminProject(payload, csrfToken) {
  return requestJson('/api/admin/projects', {
    method: 'POST',
    credentials: 'include',
    csrfToken,
    body: payload,
    timeoutMs: 8000,
  });
}

export async function updateAdminProject(id, payload, csrfToken) {
  return requestJson(`/api/admin/projects/${id}`, {
    method: 'PUT',
    credentials: 'include',
    csrfToken,
    body: payload,
    timeoutMs: 8000,
  });
}

export async function deleteAdminProject(id, csrfToken) {
  return requestJson(`/api/admin/projects/${id}`, {
    method: 'DELETE',
    credentials: 'include',
    csrfToken,
  });
}

export async function fetchAdminCategories() {
  return requestJson('/api/admin/categories', { credentials: 'include' });
}

export async function createAdminCategory(payload, csrfToken) {
  return requestJson('/api/admin/categories', {
    method: 'POST',
    credentials: 'include',
    csrfToken,
    body: payload,
  });
}

export async function updateAdminCategory(id, payload, csrfToken) {
  return requestJson(`/api/admin/categories/${id}`, {
    method: 'PUT',
    credentials: 'include',
    csrfToken,
    body: payload,
  });
}

export async function deleteAdminCategory(id, csrfToken) {
  return requestJson(`/api/admin/categories/${id}`, {
    method: 'DELETE',
    credentials: 'include',
    csrfToken,
  });
}

export async function fetchAdminContent() {
  return requestJson('/api/admin/content', { credentials: 'include' });
}

export async function updateAdminContentSection(key, data, csrfToken) {
  return requestJson(`/api/admin/content/${encodeURIComponent(key)}`, {
    method: 'PUT',
    credentials: 'include',
    csrfToken,
    body: { data },
    timeoutMs: 8000,
  });
}

export async function fetchAdminMessages({ page = 1, limit = 20, unreadOnly } = {}) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (unreadOnly !== undefined) params.set('unreadOnly', String(unreadOnly));

  return requestJson(`/api/admin/messages?${params.toString()}`, {
    credentials: 'include',
  });
}

export async function toggleAdminMessageRead(id, isRead, csrfToken) {
  return requestJson(`/api/admin/messages/${id}`, {
    method: 'PATCH',
    credentials: 'include',
    csrfToken,
    body: { isRead },
  });
}

export async function deleteAdminMessage(id, csrfToken) {
  return requestJson(`/api/admin/messages/${id}`, {
    method: 'DELETE',
    credentials: 'include',
    csrfToken,
  });
}
