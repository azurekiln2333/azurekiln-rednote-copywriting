async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(path, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined
  })
  let data = null
  try { data = await res.json() } catch { /* non-JSON */ }
  if (!res.ok) {
    throw new Error(data?.error || data?.message || `Request failed (${res.status})`)
  }
  return data
}

export const api = {
  health: () => request('/api/health'),

  generate: (payload) => request('/api/generate', { method: 'POST', body: payload }),

  listDocuments: (params = {}) => request(`/api/documents?${new URLSearchParams(params)}`),
  getDocument: (id) => request(`/api/documents/${encodeURIComponent(id)}`),
  createDocument: (body) => request('/api/documents', { method: 'POST', body }),
  updateDocument: (id, body) => request(`/api/documents/${encodeURIComponent(id)}`, { method: 'PUT', body }),
  deleteDocument: (id) => request(`/api/documents/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  clearDocuments: () => request('/api/documents/clear', { method: 'POST' }),
  exportDocumentsUrl: '/api/documents/export',

  templates: (search) => request('/api/templates' + (search ? `?search=${encodeURIComponent(search)}` : '')),
  getTemplate: (id) => request(`/api/templates/${encodeURIComponent(id)}`),

  getSettings: () => request('/api/settings'),
  saveSettings: (body) => request('/api/settings', { method: 'PUT', body }),
  testSettings: () => request('/api/settings/test', { method: 'POST' })
}
