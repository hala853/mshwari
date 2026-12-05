import axios from "axios";
import { API_BASE_URL } from "./config";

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

// طبقة طلبات موحدة، كل البيانات من الباك
export async function request(path, { method = "GET", body, params } = {}) {
  const response = await apiClient.request({ url: path, method, params, data: body });
  return response.status === 204 ? null : response.data;
}
