import axios from "axios";
import { API_BASE_URL, LOCAL_DEMO } from "./config";
import { localRequest } from "./localBackend";

const SESSION_KEY = "mishwari_session";

// يستعيد التوكن المحفوظ عند تحميل الصفحة (كان يضيع عند كل Refresh).
function storedToken() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null")?.token || null; }
  catch { return null; }
}
let accessToken = storedToken();
let onUnauthorized = null;

export const setAccessToken = (token) => {
  accessToken = token || null;
};
// يُسجَّل من AuthContext: عند انتهاء صلاحية التوكن (401) يتم تسجيل الخروج تلقائياً.
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { Accept: "application/json" },
});

apiClient.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// NestJS يرجع message كنص أو كمصفوفة (أخطاء التحقق من الحقول).
function readableMessage(data, fallback) {
  const raw = data?.message ?? data?.error;
  if (Array.isArray(raw)) return raw.join("، ");
  if (typeof raw === "string" && raw) return raw;
  return fallback;
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isLogin = /\/auth\/(login|register)$/.test(error.config?.url || "");
    if (status === 401 && accessToken && !isLogin) onUnauthorized?.();
    const message = readableMessage(
      error.response?.data,
      error.response ? `حدث خطأ (${status}).` : "تعذر الاتصال بالخادم، تأكد أن الباك يعمل على المنفذ 3000."
    );
    const failure = new Error(message);
    failure.status = status;
    failure.details = error.response?.data;
    return Promise.reject(failure);
  }
);

// طبقة طلبات موحدة: كل البيانات من الباك
export async function request(path, { method = "GET", body, params } = {}) {
  if (LOCAL_DEMO) {
    try {
      return await localRequest(path, { method, body, token: accessToken });
    } catch (error) {
      if (error.status === 401 && accessToken && !/\/auth\/(login|register)$/.test(path)) onUnauthorized?.();
      throw error;
    }
  }
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  const response = await apiClient.request({
    url: path,
    method,
    params,
    data: body,
    headers: isForm ? { "Content-Type": undefined } : undefined,
  });

  return response.status === 204 ? null : response.data;
}
