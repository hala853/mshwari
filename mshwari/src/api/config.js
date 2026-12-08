// كل الطلبات على /api و Vite بيحوّلها للباك (شوفي vite.config.mjs)
// النسخة المنشورة (GitHub Pages) تعمل بباك محلي داخل المتصفح (localStorage) بدون أي سيرفر.
// لربط الواجهة بباك NestJS حقيقي شغّليه وضعي VITE_LOCAL_DEMO=false في ملف .env.local
export const LOCAL_DEMO = String(import.meta.env.VITE_LOCAL_DEMO ?? "true").toLowerCase() !== "false";

export const API_BASE_URL = String(import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");
