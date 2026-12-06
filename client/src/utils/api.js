const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('kolab_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Cannot reach the authentication server. Make sure the backend API is running.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || 'Request failed.');
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  health: () => request('/health'),

  getProjects: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'all')
    ).toString();
    return request(`/projects${query ? `?${query}` : ''}`);
  },
  getProjectById: (id) => request(`/projects/${id}`),
  createProject: (payload) => request('/projects', { method: 'POST', body: JSON.stringify(payload) }),
  updateProject: (id, payload) => request(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProject: (id) => request(`/projects/${id}`, { method: 'DELETE' }),

  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),

  getBlogs: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'all')
    ).toString();
    return request(`/blogs${query ? `?${query}` : ''}`);
  },
  getBlogBySlug: (slug) => request(`/blogs/${encodeURIComponent(slug)}`),
  createBlog: (payload) => request('/blogs', { method: 'POST', body: JSON.stringify(payload) }),
  updateBlog: (id, payload) => request(`/blogs/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBlog: (id) => request(`/blogs/${id}`, { method: 'DELETE' }),

  submitInquiry: (payload) => request('/hire', { method: 'POST', body: JSON.stringify(payload) }),
  getInquiries: () => request('/hire'),
  testLeadNotification: () => request('/hire/test-notification', { method: 'POST' }),
  updateInquiry: (id, payload) =>
    request(`/hire/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  updateInquiryStatus: (id, status) =>
    request(`/hire/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteInquiry: (id) => request(`/hire/${id}`, { method: 'DELETE' }),

  uploadImage: (payload) => request('/upload', { method: 'POST', body: JSON.stringify(payload) }),

  trackProject: (code) => request(`/tracker/${encodeURIComponent(code)}`),
  getTrackers: () => request('/tracker'),
  createTracker: (payload) => request('/tracker', { method: 'POST', body: JSON.stringify(payload) }),
  updateTracker: (id, payload) => request(`/tracker/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteTracker: (id) => request(`/tracker/${id}`, { method: 'DELETE' }),

  getTestimonials: (includeHidden = false) =>
    request(`/testimonials${includeHidden ? '?includeHidden=true' : ''}`),
  createTestimonial: (payload) =>
    request('/testimonials', { method: 'POST', body: JSON.stringify(payload) }),
  updateTestimonial: (id, payload) =>
    request(`/testimonials/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteTestimonial: (id) => request(`/testimonials/${id}`, { method: 'DELETE' }),
};
