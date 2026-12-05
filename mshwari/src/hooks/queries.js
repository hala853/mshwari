import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api";

const useRead = (queryKey, queryFn, options = {}) => useQuery({ queryKey, queryFn, ...options });
const useWrite = (mutationFn) => {
  const qc = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => qc.invalidateQueries() });
};

export const useServices = () => useRead(["services"], api.getServices);
export const useUserAddresses = () => useRead(["user-addresses"], api.getUserAddresses);
export const useQuote = (params) => useRead(["quote", params], () => api.getQuote(params), { placeholderData: keepPreviousData });
export const useNotifications = (options = {}) => useRead(["notifications"], api.getNotifications, { refetchInterval: 15000, ...options });
export const useCaptainProfile = () => useRead(["captain-profile"], api.getCaptainProfile);
export const useJobs = () => useRead(["jobs"], api.getJobs, { refetchInterval: 10000 });
export const useActiveTask = () => useRead(["active-task"], api.getActiveTask);
export const useConversations = () => useRead(["conversations"], api.getConversations);
export const useMessages = (id) => useRead(["messages", id], () => api.getMessages(id), { enabled: !!id, refetchInterval: 4000 });

export const useCreateOrder = () => useWrite(api.createOrder);
export const useSendMessage = (id) => useWrite((payload) => api.sendMessage({ id, ...payload }));
export const useMarkAllRead = () => useWrite(api.markAllRead);
export const useUpdateCaptainSettings = () => useWrite(api.updateCaptainSettings);
export const useSendOffer = () => useWrite(api.sendOffer);
export const useRejectJob = () => useWrite(api.rejectJob);
