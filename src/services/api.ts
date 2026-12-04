/**
 * DayStack API Service
 * Wraps all backend REST calls. Falls back gracefully when offline.
 */
const BASE = import.meta.env.VITE_API_URL || '/api';
async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'API error');
  return json.data ?? json;
}

// ── Tasks ──────────────────────────────────────────────────────
export const tasksApi = {
  getAll:      (params = '') => request<unknown[]>(`/tasks${params}`),
  getOne:      (id: string)  => request<unknown>(`/tasks/${id}`),
  create:      (body: unknown) => request<unknown>('/tasks', { method: 'POST', body: JSON.stringify(body) }),
  update:      (id: string, body: unknown) => request<unknown>(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  setStatus:   (id: string, status: string, notes?: string) =>
    request<unknown>(`/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, notes }) }),
  toggleStar:  (id: string) => request<unknown>(`/tasks/${id}/star`, { method: 'PATCH' }),
  toggleDate:  (id: string, date: string) =>
    request<unknown>(`/tasks/${id}/toggle-date`, { method: 'PATCH', body: JSON.stringify({ date }) }),
  toggleSub:   (id: string, subId: string) =>
    request<unknown>(`/tasks/${id}/subtask/${subId}`, { method: 'PATCH' }),
  addTopic:    (id: string, body: { id: string; text: string; createdAt: string }) =>
    request<unknown>(`/tasks/${id}/topics`, { method: 'POST', body: JSON.stringify(body) }),
  deleteTopic: (id: string, topicId: string) =>
    request<unknown>(`/tasks/${id}/topics/${topicId}`, { method: 'DELETE' }),
  delete:      (id: string) => request<unknown>(`/tasks/${id}`, { method: 'DELETE' }),
  resetDaily:  () => request<unknown>('/tasks/reset-daily', { method: 'POST' }),
  bulk:        (tasks: unknown[]) => request<unknown>('/tasks/bulk', { method: 'POST', body: JSON.stringify(tasks) }),
};

// ── Settings ───────────────────────────────────────────────────
export const settingsApi = {
  get:    () => request<unknown>('/settings'),
  update: (body: unknown) => request<unknown>('/settings', { method: 'PUT', body: JSON.stringify(body) }),
};

// ── Health check ───────────────────────────────────────────────
export const checkServerHealth = async (): Promise<boolean> => {
  try {
    const res = await fetch(`${BASE}/health`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
};
