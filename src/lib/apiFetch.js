export default async function apiFetch(url, options = {}) {
  const headers = options.headers ? { ...options.headers } : {};
  if (!headers["Content-Type"] && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  try {
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  } catch (e) {
    // ignore localStorage errors
  }

  const res = await fetch(url, { ...options, headers });
  return res;
}
