// كل الطلبات بتروح على /api و Vite بيحوّلها للباك المحلي (شوفي vite.config.mjs)
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");
