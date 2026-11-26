// Purani line: const BASE = 'http://localhost:5000/api';
const BASE = `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'}/api`;

export const api = async (path, { method = 'GET', body, token } = {}) => {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = {};
  try {
    data = await res.json();
  } catch {
    /* ignore */
  }

  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
};