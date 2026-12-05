import axios from "axios";
import { API_BASE_URL, USE_MOCK } from "./config";

let accessToken = null;

export const setAccessToken = (token) => {
  accessToken = token || null;
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: false,
  timeout: 20000,
  headers: { Accept: "application/json" },
});

apiClient.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const raw = error.response?.data?.message;
    const message =
      (Array.isArray(raw) ? raw.join("، ") : raw) ||
      error.response?.data?.error ||
      error.message ||
      "تعذر الاتصال بالخادم، حاول مرة أخرى.";
    return Promise.reject(Object.assign(new Error(message), { status: error.response?.status }));
  }
);

/**
 * طبقة طلبات موحدة. جميع الاتصالات الحقيقية تتم عبر Axios و async/await.
 * بيانات mock للعرض فقط، ولا تنفذ عمليات كتابة وهمية.
 */
export async function request(path, { method = "GET", body, mock, params } = {}) {
  if (USE_MOCK) {
    if (method !== "GET" && mock === undefined) {
      throw new Error("هذه الميزة تحتاج إلى ربط واجهة API الحقيقية أولاً.");
    }
    const value = typeof mock === "function" ? mock(body) : mock;
    return value === undefined ? null : structuredClone(value);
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
