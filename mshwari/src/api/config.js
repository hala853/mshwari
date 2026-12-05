// كل الطلبات على /api و Vite بيحوّلها للباك (شوفي vite.config.mjs)
export const API_BASE_URL = String(import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");
