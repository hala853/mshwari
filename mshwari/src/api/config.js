// Set VITE_API_BASE_URL when the backend is ready, then align these
// provisional paths and payloads with its API specification.
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
export const USE_MOCK = !API_BASE_URL;

export const ENDPOINTS = {
  auth: { sendOtp: "/auth/otp/send", verifyOtp: "/auth/otp/verify" },
  users: { me: "/users/me", byId: (id) => `/users/${id}` },
  captainProfiles: { list: "/captain-profiles", byId: (id) => `/captain-profiles/${id}` },
  home: { stats: "/home/stats" },
  orders: { quote: "/orders/quote", create: "/orders", active: "/orders/active", history: "/orders/history" },
  addresses: { list: "/user-addresses", create: "/user-addresses", byId: (id) => `/user-addresses/${id}` },
  serviceRequests: { list: "/service-requests", create: "/service-requests", byId: (id) => `/service-requests/${id}`, track: (id) => `/service-requests/${id}/tracking` },
  offers: (requestId) => `/service-requests/${requestId}/offers`,
  requestOffers: { byId: (id) => `/request-offers/${id}`, accept: (id) => `/request-offers/${id}/accept` },
  payments: { list: "/payments", create: "/payments", byId: (id) => `/payments/${id}` },
  invoices: { list: "/invoices", create: "/invoices", byId: (id) => `/invoices/${id}` },
  loyalty: { summary: "/loyalty-rewards", history: "/loyalty-rewards/history" },
  nearbyCaptains: "/captains/nearby",
  chat: { conversations: "/chat/conversations", messages: (id) => `/chat/conversations/${id}/messages` },
  notifications: { list: "/notifications", readAll: "/notifications/read-all" },
  client: { profile: "/client/profile" },
  admin: { overview: "/admin/dashboard/overview", offers: "/admin/request-offers", loyalty: "/admin/loyalty-rewards", communications: "/admin/messages-notifications", users: "/admin/users", requests: "/admin/service-requests", captains: "/admin/captains", payments: "/admin/payments", complaints: "/admin/complaints", settings: "/admin/system-settings" },
  captain: { profile: "/captain/profile", jobs: "/captain/jobs", sendOffer: (id) => `/captain/jobs/${id}/offer`, activeTask: "/captain/active-task", submitInvoice: "/captain/active-task/invoice" },
};
