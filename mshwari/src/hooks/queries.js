import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api";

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
  quote: (params) => ["quote", params],
  nearby: ["nearby-captains"],
  jobs: ["captain", "jobs"],
  activeTask: ["captain", "active-task"],
};

// ---------- قراءة (useQuery) ----------
export const useHomeStats = () => useQuery({ queryKey: keys.homeStats, queryFn: api.getHomeStats });
export const useNearbyCaptains = () => useQuery({ queryKey: keys.nearby, queryFn: api.getNearbyCaptains });
export const useQuote = (params) =>
  useQuery({ queryKey: keys.quote(params), queryFn: () => api.getQuote(params), placeholderData: keepPreviousData });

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

export const useCurrentUser = () =>
  useQuery({ queryKey: ["current-user"], queryFn: api.getCurrentUser });
export const useUserAddresses = () =>
  useQuery({ queryKey: ["user-addresses"], queryFn: api.getUserAddresses });
export const useServiceRequests = (params) =>
  useQuery({ queryKey: ["service-requests", params], queryFn: () => api.getServiceRequests(params) });
export const useServiceRequest = (id) =>
  useQuery({ queryKey: ["service-request", id], queryFn: () => api.getServiceRequest(id), enabled: !!id });
export const useRequestOffers = (requestId) =>
  useQuery({ queryKey: ["request-offers", requestId], queryFn: () => api.getRequestOffers(requestId), enabled: !!requestId });
export const usePayments = (params) =>
  useQuery({ queryKey: ["payments", params], queryFn: () => api.getPayments(params) });
export const useInvoices = (params) =>
  useQuery({ queryKey: ["invoices", params], queryFn: () => api.getInvoices(params) });
export const useLoyaltyRewards = () =>
  useQuery({ queryKey: ["loyalty-rewards"], queryFn: api.getLoyaltyRewards });

// ---------- كتابة (useMutation) ----------
export const useSendOtp = () => useMutation({ mutationFn: api.sendOtp });
export const useVerifyOtp = () => useMutation({ mutationFn: api.verifyOtp });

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

export function useSubmitInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.submitInvoice,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.activeTask });
      qc.invalidateQueries({ queryKey: keys.notifications });
    },
  });
}


export const useRateOrder = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, rating }) => api.rateOrder(id, rating), onSuccess: () => {
    qc.invalidateQueries({ queryKey: keys.history });
    qc.invalidateQueries({ queryKey: keys.captainProfile });
  } });
};
export const useCreateUserAddress = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: api.createUserAddress, onSuccess: () => { qc.invalidateQueries({ queryKey: keys.clientProfile }); qc.invalidateQueries({ queryKey: ["user-addresses"] }); } });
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
export const useCreateServiceRequest = () => useMutation({ mutationFn: api.createServiceRequest });
export const useAcceptRequestOffer = () => useMutation({ mutationFn: api.acceptRequestOffer });
export const useCreatePayment = () => useMutation({ mutationFn: api.createPayment });
export const useUploadInvoice = () => useMutation({ mutationFn: api.uploadInvoice });


export const useAdminOverview = (options = {}) => useQuery({ queryKey: ["admin", "overview"], queryFn: api.getAdminOverview, ...options });

export const useServices = () => useQuery({ queryKey: ["services"], queryFn: api.getServices });
