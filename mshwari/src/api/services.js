// طبقة API: عند عدم ضبط VITE_API_BASE_URL تستخدم بيانات محلية معزولة لكل حساب.
import { request } from "./client";
import { ENDPOINTS as E } from "./config";
import { db, SERVICE_PRICES } from "./mock";

const USERS_KEY = "mishwari_demo_users";
const OTP_KEY = "mishwari_demo_otp";
const SESSION_KEY = "mishwari_demo_session";
const ORDERS_KEY = "mishwari_demo_orders";
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; } catch { return fallback; } };
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const session = () => read(SESSION_KEY, null);
const user = () => session()?.user ?? null;
const userKey = () => String(user()?.id ?? "anonymous");
const bucketKey = (kind) => `mishwari:${kind}:${userKey()}`;
const bucket = (kind, fallback = []) => read(bucketKey(kind), fallback);
const saveBucket = (kind, value) => write(bucketKey(kind), value);
const orders = () => read(ORDERS_KEY, []);
const messagesFor = (id) => read(`mishwari:messages:${id}`, []);
const saveMessages = (id, list) => write(`mishwari:messages:${id}`, list);
const saveOrders = (value) => write(ORDERS_KEY, value);
const isParticipant = (order, current = user()) => current && (order.clientId === current.id || order.captainId === current.id);
const notify = (targetId, kind, title, body, orderId) => {
  if (!targetId) return;
  const key = `mishwari:notifications:${targetId}`;
  const list = read(key, []);
  list.unshift({ id: `${Date.now()}-${Math.random()}`, kind, title, body, orderId, time: "الآن", read: false });
  write(key, list);
};

// ---------- المصادقة ----------
export const sendOtp = async (phone) => { write(OTP_KEY, { phone, code: "1234" }); return { ok: true, demoCode: "1234" }; };
export const verifyOtp = async (payload) => {
  const challenge = read(OTP_KEY, null);
  if (payload.otp !== "1234") throw new Error("رمز التحقق غير صحيح. رمز الاختبار هو 1234.");
  if (challenge && challenge.phone !== payload.phone) throw new Error("رقم الهاتف تغيّر بعد إرسال الرمز. أعيدي إرسال الرمز.");
  const users = read(USERS_KEY, []);
  let account;
  if (payload.mode === "register") {
    if (users.some((item) => item.phone === payload.phone)) throw new Error("هذا الرقم مسجل مسبقاً. اختاري تسجيل الدخول.");
    account = { id: `user-${Date.now()}`, firstName: payload.firstName, lastName: payload.lastName, phone: payload.phone, role: payload.role };
    users.push(account); write(USERS_KEY, users);
    // إنشاء مساحات مستقلة وفارغة لكل حساب جديد.
    ["notifications", "messages", "addresses", "history", "profile", "captain-settings"].forEach((kind) => saveBucketFor(account.id, kind, []));
  } else {
    account = users.find((item) => item.phone === payload.phone);
    if (!account) throw new Error("لا يوجد حساب بهذا الرقم. أنشئي حساباً جديداً أولاً.");
  }
  localStorage.removeItem(OTP_KEY);
  return { token: `demo-${account.id}`, user: account };
};
function saveBucketFor(id, kind, value) { write(`mishwari:${kind}:${id}`, value); }

// ---------- الرئيسية والطلبات ----------
export const getHomeStats = () => request(E.home.stats, { mock: db.homeStats });
export const getQuote = ({ type, useFreeRide }) => request(E.orders.quote, { method: "POST", body: { type, useFreeRide }, mock: () => { const systemSettings = read("mishwari_demo_settings", {}); const fare = Number(systemSettings.basePrice) || SERVICE_PRICES[type] || 30000; const fee = 5000; const freeAfter = Math.max(1, Number(systemSettings.freeAfter) || 4); const completed = orders().filter(o => o.clientId === userKey() && o.status === "completed").length; const earned = Math.floor(completed / freeAfter); const used = orders().filter(o => o.clientId === userKey() && o.useFreeRide).length; const discount = useFreeRide && earned > used ? fare : 0; return { fare, fee, discount, total: fare + fee - discount, freeRideAvailable: Math.max(0, earned - used) }; } });
export const createOrder = (draft) => request(E.orders.create, { method: "POST", body: draft, mock: () => {
  const current = user(); if (!current) throw new Error("سجّل الدخول أولاً.");
  const order = { ...draft, id: `order-${Date.now()}`, clientId: current.id, clientName: `${current.firstName} ${current.lastName}`, status: "open", paymentStatus: "pay_after_completion", createdAt: new Date().toISOString(), offers: [] };
  saveOrders([order, ...orders()]); return { id: order.id };
} });
export const getActiveOrder = () => request(E.orders.active, { mock: () => { const o = orders().find((item) => item.clientId === userKey() && ["open", "assigned", "arrived", "in_progress"].includes(item.status)); return o ? { ...o, captain: o.captainId ? { name: o.captainName, initials: (o.captainName || "ك").slice(0, 1), rating: null, trips: null } : null, etaMin: null, progress: 0, current: o.status === "open" ? 0 : 1, stages: o.status === "open" ? ["بانتظار قبول أحد الكباتن", "تم تعيين الكابتن", "تنفيذ الطلب"] : ["تم قبول الطلب والتوجه للموقع", "جاري تنفيذ المهمة", "تم التسليم"] } : null; } });
export const getOrderHistory = () => request(E.orders.history, { mock: () => orders().filter((o) => (user()?.role === "captain" ? o.captainId === userKey() : o.clientId === userKey()) && ["completed", "cancelled"].includes(o.status)).map((o) => ({ id: o.id, title: o.details || o.type, meta: `${new Date(o.createdAt).toLocaleDateString("ar")} • ${user()?.role === "captain" ? o.clientName : (o.captainName || "لم يتم تعيين كابتن")}`, price: SERVICE_PRICES[o.type] || 0, status: o.status, rating: o.rating || null })) });
export const getNearbyCaptains = () => request(E.nearbyCaptains, { mock: { count: 0, avgEtaMin: null } });

// ---------- المحادثات: لا تظهر إلا للعميل والكابتن المرتبطين بطلب معيّن ----------
export const getConversations = () => request(E.chat.conversations, { mock: () => orders().filter((o) => ["assigned", "arrived", "in_progress"].includes(o.status) && isParticipant(o)).map((o) => ({ id: o.id, name: userKey() === o.clientId ? (o.captainName || "الكابتن") : o.clientName, initials: "م", last: messagesFor(o.id)[0]?.text || "بدأت المحادثة بعد قبول الطلب" })) });
export const getMessages = (id) => request(E.chat.messages(id), { mock: () => { const order = orders().find((o) => o.id === id); return order && ["assigned", "arrived", "in_progress"].includes(order.status) && isParticipant(order) ? messagesFor(id).map((message) => ({ ...message, from: message.senderId === userKey() ? "me" : "them" })) : []; } });
export const sendMessage = ({ id, text, image }) => request(E.chat.messages(id), { method: "POST", body: { text, image }, mock: () => {
  const order = orders().find((o) => o.id === id); if (!order || !(["assigned", "arrived", "in_progress"].includes(order.status)) || !isParticipant(order)) throw new Error("المحادثة غير متاحة قبل تعيين الكابتن لهذا الطلب.");
  const list = messagesFor(id); const msg = { id: Date.now(), senderId: userKey(), type: image ? "image" : "text", text, image: image || null, time: "الآن" }; saveMessages(id, [msg, ...list]); return { ...msg, from: "me" };
} });

// ---------- الإشعارات: أحداث حقيقية فقط ----------
export const getNotifications = () => request(E.notifications.list, { mock: () => bucket("notifications") });
export const markAllRead = () => request(E.notifications.readAll, { method: "POST", mock: () => { saveBucket("notifications", bucket("notifications").map((n) => ({ ...n, read: true }))); return { ok: true }; } });

// ---------- الملفات الشخصية والعناوين ----------
export const getClientProfile = () => request(E.client.profile, { mock: () => { const done = orders().filter(o => o.clientId === userKey() && o.status === "completed").length; const settings = read("mishwari_demo_settings", {}); const freeAfter = Number(settings.freeAfter) || 4; return { ...(bucket("profile", {}) || {}), ...user(), city: bucket("profile", {})?.city || "غير محدد", addresses: bucket("addresses"), completedTrips: done, freeRides: Math.floor(done / freeAfter), loyaltyProgress: done % freeAfter, freeAfter, bonusHours: 0 }; } });
export const getCaptainProfile = () => request(E.captain.profile, { mock: () => {
  const completed = orders().filter((o) => o.captainId === userKey() && o.status === "completed");
  const ratings = completed.map((o) => o.rating).filter((rating) => Number.isFinite(rating));
  return { ...user(), ...(bucket("captain-settings", {}) || {}), verified: !!user()?.verified, vehicleType: bucket("captain-settings", {})?.vehicleType || "سيارة", vehicleModel: bucket("captain-settings", {})?.vehicleModel || "", plateNumber: bucket("captain-settings", {})?.plateNumber || "", available: bucket("captain-settings", {})?.available ?? true, rating: ratings.length ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length : null, trips: completed.length, docs: [{ id: "identity", title: "صورة الهوية الشخصية", image: bucket("captain-settings", {})?.identityImage || null, status: bucket("captain-settings", {})?.identityImage ? "تم رفع الصورة — بانتظار مراجعة الإدارة" : "لم يتم الرفع" }, { id: "license", title: "صورة رخصة القيادة", image: bucket("captain-settings", {})?.licenseImage || null, status: bucket("captain-settings", {})?.licenseImage ? "تم رفع الصورة — بانتظار مراجعة الإدارة" : "لم يتم الرفع" }], services: bucket("captain-settings", {})?.services || [], avgArrival: bucket("captain-settings", {})?.avgArrival || "10-15" };
} });
export const updateCaptainSettings = (settings) => request(E.captain.profile, { method: "PUT", body: settings, mock: () => { saveBucket("captain-settings", settings); return settings; } });
export const getUserAddresses = () => request(E.addresses.list, { mock: () => bucket("addresses") });
export const createUserAddress = (address) => request(E.addresses.create, { method: "POST", body: address, mock: () => { const list = [{ ...address, id: Date.now() }, ...bucket("addresses")]; saveBucket("addresses", list); return list[0]; } });
export const updateUserAddress = (id, address) => request(E.addresses.byId(id), { method: "PUT", body: address });
export const deleteUserAddress = (id) => request(E.addresses.byId(id), { method: "DELETE" });

// ---------- مساحة الكابتن: الطلبات المفتوحة فقط، والقبول يعيّن الكابتن فعلياً ----------
export const getJobs = () => request(E.captain.jobs, { mock: () => orders().filter((o) => o.status === "open" && o.clientId !== userKey()).map((o) => ({ ...o, category: o.type, title: o.details || o.type, desc: o.address, distanceKm: null, suggested: SERVICE_PRICES[o.type] || 0 })) });
export const sendOffer = ({ jobId }) => request(E.captain.sendOffer(jobId), { method: "POST", body: {}, mock: () => {
  const current = user(); const list = orders(); const index = list.findIndex((o) => o.id === jobId && o.status === "open");
  if (!current || current.role !== "captain" || index < 0) throw new Error("هذا الطلب لم يعد متاحاً للقبول.");
  list[index] = { ...list[index], status: "assigned", captainId: current.id, captainName: `${current.firstName} ${current.lastName}`, assignedAt: new Date().toISOString() };
  saveOrders(list); notify(list[index].clientId, "ok", "تم قبول الطلب", `تم تعيين الكابتن ${list[index].captainName} لطلبك.`, jobId); return { ok: true };
} });
export const getActiveTask = () => request(E.captain.activeTask, { mock: () => { const o = orders().find((item) => item.captainId === userKey() && ["assigned", "arrived", "in_progress"].includes(item.status)); return o ? { orderNo: o.id, type: o.type, client: o.clientName, fare: SERVICE_PRICES[o.type] || 0, current: ["arrived", "in_progress"].includes(o.status) ? 1 : 0, stages: ["تم قبول الطلب", "جاري تنفيذ المهمة", "تم التسليم للعميل"] } : null; } });
export const submitInvoice = (formData) => request(E.captain.submitInvoice, { method: "POST", body: formData, mock: () => {
  const active = orders().find(o => o.captainId === userKey() && ["assigned", "arrived", "in_progress"].includes(o.status));
  if (!active) throw new Error("لا توجد مهمة نشطة لإرفاق فاتورتها.");
  const invoice = { id: `invoice-${Date.now()}`, orderId: active.id, amount: Number(formData.get("amount") || 0), fileName: formData.get("invoice")?.name || "invoice-image", image: formData.get("invoiceData") || null, createdAt: new Date().toISOString(), status: "pending_payment" };
  const list = read("mishwari_demo_invoices", []); write("mishwari_demo_invoices", [invoice, ...list]);
  notify(active.clientId, "invoice", "فاتورة جديدة", "أرسل الكابتن فاتورة الطلب.", active.id);
  return invoice;
} });
export const rateOrder = (orderId, rating) => {
  const list = orders(); const index = list.findIndex((o) => o.id === orderId && o.clientId === userKey() && o.status === "completed");
  if (index < 0) throw new Error("يمكن تقييم الطلبات المكتملة فقط.");
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new Error("اختر تقييماً من نجمة إلى خمس نجوم.");
  list[index] = { ...list[index], rating }; saveOrders(list); return { ok: true, rating };
};
export const updateOrderStatus = (orderId, status) => {
  const list = orders(); const index = list.findIndex((o) => o.id === orderId && isParticipant(o));
  if (index < 0) throw new Error("الطلب غير موجود أو لا تملك صلاحية تعديله.");
  list[index] = { ...list[index], status }; saveOrders(list);
  if (status === "arrived") notify(list[index].clientId, "alert", "وصل الكابتن", "وصل الكابتن إلى موقع تنفيذ الطلب.", orderId);
  if (status === "cancelled") { notify(list[index].clientId, "alert", "تم إلغاء الطلب", "تم إلغاء الطلب.", orderId); if (list[index].captainId) notify(list[index].captainId, "alert", "تم إلغاء الطلب", "ألغى العميل الطلب.", orderId); }
  if (status === "completed") notify(list[index].clientId, "ok", "اكتملت الرحلة", "تم إنهاء الطلب بنجاح.", orderId);
  return list[index];
};

// ---------- بقية نقاط API الفعلية ----------
export const getCurrentUser = () => request(E.users.me);
export const getServiceRequests = (params) => request(E.serviceRequests.list, { params });
export const getServiceRequest = (id) => request(E.serviceRequests.byId(id));
export const createServiceRequest = (payload) => request(E.serviceRequests.create, { method: "POST", body: payload });
export const getRequestTracking = (id) => request(E.serviceRequests.track(id));
export const getRequestOffers = (requestId) => request(E.offers(requestId));
export const acceptRequestOffer = (offerId) => request(E.requestOffers.accept(offerId), { method: "POST" });
export const getPayments = (params) => request(E.payments.list, { params });
export const createPayment = (payload) => request(E.payments.create, { method: "POST", body: payload });
export const getInvoices = (params) => request(E.invoices.list, { params });
export const uploadInvoice = (formData) => request(E.invoices.create, { method: "POST", body: formData });
export const getLoyaltyRewards = () => request(E.loyalty.summary);
export const getLoyaltyHistory = () => request(E.loyalty.history);


// ---------- لوحة الإدارة: لا تُعرض بيانات تجريبية؛ القيم صفر حتى يربطها الباك إند ----------
export const getAdminOverview = () => request(E.admin.overview, { mock: { users: 0, captains: 0, pendingVerifications: 0, activeRequests: 0, completedRequests: 0, revenue: 0, recentRequests: [], pendingCaptains: [] } });
export const getAdminUsers = (params) => request(E.admin.users, { params });
export const getAdminRequests = (params) => request(E.admin.requests, { params });
export const getAdminCaptains = (params) => request(E.admin.captains, { params });
export const getAdminPayments = (params) => request(E.admin.payments, { params });
export const getAdminComplaints = (params) => request(E.admin.complaints, { params });
export const getAdminSettings = () => request(E.admin.settings);
export const updateAdminSettings = (payload) => request(E.admin.settings, { method: "PUT", body: payload });
