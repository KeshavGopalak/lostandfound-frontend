function readAdminSession() {
  try {
    const session = JSON.parse(localStorage.getItem("adminAuth") || "null");
    return session?.token ? session : null;
  } catch {
    return null;
  }
}

export function hasAdminSession() {
  return Boolean(readAdminSession());
}

export default async function adminFetch(url, options = {}) {
  const session = readAdminSession();
  if (!session) {
    throw new Error("Sign in with a staff account to continue.");
  }

  const headers = new Headers(options.headers || {});
  headers.set("Authorization", `Bearer ${session.token}`);
  if (options.body && !headers.has("Content-Type") &&
      !(typeof FormData !== "undefined" && options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, { ...options, headers });
  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem("adminAuth");
    window.location.replace("/adminlogin");
  }
  return response;
}
