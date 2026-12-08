const base = import.meta.env.VITE_API_URL || 'http://127.0.0.1:4000/api/v1';

export async function api(path, { token, body, method = 'GET', signal } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';

  const response = await fetch(`${base}${path}`, { method, headers, body: JSON.stringify(body), signal });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.messages?.join(' ') || data.message);
    error.status = response.status;
    throw error;
  }
  return data;
}
