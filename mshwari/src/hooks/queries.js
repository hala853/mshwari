import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../api/real";

// مفاتيح الكاش مركزية لتسهيل invalidateQueries
export const keys = {
  homeStats: ["home-stats"],
  conversations: ["conversations"],
  messages: (id) => ["messages", id],
  notifications: ["notifications"],
  clientProfile: ["client-profile"],
  captainProfile: ["captain-profile"],
  history: ["orders", "history"],
  activeOrder: ["orders", "active"],
  nearby: ["nearby-captains"],
  jobs: ["captain", "jobs"],
  activeTask: ["captain", "active-task"],
};

// ---------- قراءة (useQuery) ----------
export const useHomeStats = () => useQuery({ queryKey: keys.homeStats, queryFn: api.getHomeStats });
export const useNearbyCaptains = () => useQuery({ queryKey: keys.nearby, queryFn: api.getNearbyCaptains });
// تتبع مباشر: Polling كل 5 ثوانٍ
export const useActiveOrder = () =>
  useQuery({ queryKey: keys.activeOrder, queryFn: api.getActiveOrder, refetchInterval: 5000, staleTime: 0 });
export const useOrderHistory = () => useQuery({ queryKey: keys.history, queryFn: api.getOrderHistory });

export const useConversations = () => useQuery({ queryKey: keys.conversations, queryFn: api.getConversations });
export const useMessages = (id) =>
  useQuery({ queryKey: keys.messages(id), queryFn: () => api.getMessages(id), enabled: !!id, refetchInterval: 4000 });

export const useNotifications = (options = {}) =>
  useQuery({ queryKey: keys.notifications, queryFn: api.getNotifications, refetchInterval: 15000, ...options });

export const useClientProfile = (options = {}) =>
  useQuery({ queryKey: keys.clientProfile, queryFn: api.getClientProfile, ...options });
export const useCaptainProfile = (options = {}) =>
  useQuery({ queryKey: keys.captainProfile, queryFn: api.getCaptainProfile, ...options });

export const useJobs = () => useQuery({ queryKey: keys.jobs, queryFn: api.getJobs, refetchInterval: 10000 });
export const useActiveTask = () => useQuery({ queryKey: keys.activeTask, queryFn: api.getActiveTask });

export const useUserAddresses = () =>
  useQuery({ queryKey: ["user-addresses"], queryFn: api.getUserAddresses });
// ---------- كتابة (useMutation) ----------
export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createOrder,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: keys.clientProfile });
    },
  });
}

export function useSendMessage(id) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => api.sendMessage({ id, ...(typeof payload === "string" ? { text: payload } : payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.messages(id) }),
  });
}

export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.markAllRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.notifications }),
  });
}

export function useUpdateCaptainSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.updateCaptainSettings,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.captainProfile }),
  });
}

export const useSendOffer = () => useMutation({ mutationFn: api.sendOffer });

export const useRateOrder = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, rating }) => api.rateOrder(id, rating), onSuccess: () => {
    qc.invalidateQueries({ queryKey: keys.history });
    qc.invalidateQueries({ queryKey: keys.captainProfile });
  } });
};
export const useCreateUserAddress = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: api.createUserAddress, onSuccess: () => qc.invalidateQueries({ queryKey: keys.clientProfile }) });
};
export const useUpdateOrderStatus = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, status }) => api.updateOrderStatus(id, status), onSuccess: () => {
    qc.invalidateQueries({ queryKey: keys.activeOrder });
    qc.invalidateQueries({ queryKey: keys.activeTask });
    qc.invalidateQueries({ queryKey: keys.notifications });
    qc.invalidateQueries({ queryKey: keys.history });
  } });
};
// ---------- الخدمات والدخول والشكاوى ----------
export const useServiceCatalog = () => useQuery({ queryKey: ["service-catalog"], queryFn: api.getServiceCatalog, staleTime: 1000 * 60 * 5 });
export const useLogin = () => useMutation({ mutationFn: api.login });
export const useRegister = () => useMutation({ mutationFn: api.register });
export const useMyComplaints = () => useQuery({ queryKey: ["my-complaints"], queryFn: api.getMyComplaints });
export function useCreateComplaint() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: api.createComplaint, onSuccess: () => qc.invalidateQueries({ queryKey: ["my-complaints"] }) });
}
