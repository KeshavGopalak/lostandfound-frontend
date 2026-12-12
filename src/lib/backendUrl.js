const productionBackend = "https://lostandfound-backend-ii5p.onrender.com";

export function getBackendUrl() {
  const configuredBackend = import.meta.env.VITE_BACKEND ?? import.meta.env.BACKEND;
  if (configuredBackend) return configuredBackend.replace(/\/$/, "");

  const hostname = typeof window !== "undefined" ? window.location.hostname : "";
  const isLocalHost = hostname === "localhost" || hostname === "127.0.0.1";
  return isLocalHost ? "http://localhost:5001" : productionBackend;
}
