// Use a relative URL in Docker (Nginx proxies /api to the API container).
// For local Vite development, set VITE_API_BASE_URL in frontend/.env.local.
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
