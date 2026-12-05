// الربط الحقيقي مع الباك. المسارات مأخوذة من ملف روابط الـ API.
import { request } from "./client";
import * as A from "./adapters";

const get = (path) => request(path);
const list = async (path) => A.toList(await request(path));
const post = (path, body) => request(path, { method: "POST", body });
const patch = (path, body) => request(path, { method: "PATCH", body });
const remove = (path) => request(path, { method: "DELETE" });
const unsupported = (name) => async () => { throw new Error(`${name} غير متوفر بالباك حالياً.`); };
const me = async () => A.toUser(await get("/users/me"));
const optional = async (promise, fallback) => { try { return await promise; } catch (e) { if (e.status === 404) return fallback; throw e; } };

// ---------- الحساب ----------
export const login = (form) => post("/auth/login", A.toLoginBody(form));
export const register = (form) => post("/auth/register", A.toRegisterBody(form));
export const getCurrentUser = me;

// ---------- الخدمات والعناوين ----------
export const getServices = async () => (await list("/services")).map(A.toService);
export const getUserAddresses = async () => (await list("/address")).map(A.toAddress);
export const createUserAddress = (address) => post("/address", A.toAddressBody(address));
export const updateUserAddress = (id, address) => patch(`/address/${id}`, A.toAddressBody(address));
export const deleteUserAddress = (id) => remove(`/address/${id}`);

// ---------- الطلبات ----------
export const getQuote = async ({ type }) => {
  const service = (await getServices()).find((s) => String(s.id) === String(type));
  const fare = service?.price ?? 0;
  return { fare, fee: 0, discount: 0, total: fare, freeRideAvailable: 0 };
};
export const createOrder = async (draft) => {
  const service = (await getServices()).find((s) => String(s.id) === String(draft.type));
  if (!service) throw new Error("اختاري نوع الخدمة من جديد.");
  if (!draft.addressId) throw new Error("اختاري عنوان التنفيذ.");
  return post("/orders", A.toOrderBody({ addressId: Number(draft.addressId) || draft.addressId, serviceId: service.id, details: draft.details.trim() }));
};
const DONE = ["completed", "cancelled", "canceled"];
export const getActiveOrder = async () => {
  const order = (await list("/orders")).find((o) => !DONE.includes(A.toStatus(o.status)));
  if (!order) return null;
  const pending = A.toStatus(order.status) === "pending";
  return { ...order, address: order.address?.address ?? order.address?.title, captain: null, canCancel: pending, stages: ["بانتظار قبول أحد الكباتن", "تنفيذ الطلب", "تم التسليم"], current: pending ? 0 : 1 };
};
export const getOrderHistory = async () => (await list("/orders"))
  .filter((o) => DONE.includes(A.toStatus(o.status)))
  .map((o) => ({ id: o.id, title: A.orderTitle(o), meta: A.toDate(o.createdAt), price: Number(o.totalPrice ?? o.total ?? 0), status: A.toStatus(o.status), rating: null }));
export const updateOrderStatus = (id, status) => {
  if (status !== "cancelled") return unsupported("تحديث مراحل المهمة")();
  return remove(`/orders/${id}`);
};

// ---------- الملفات الشخصية ----------
export const getClientProfile = async () => {
  const [user, addresses, orders] = await Promise.all([me(), getUserAddresses(), list("/orders")]);
  return { ...user, addresses, completedTrips: orders.filter((o) => A.toStatus(o.status) === "completed").length, freeRides: 0, loyaltyProgress: 0, freeAfter: 4 };
};
export const getCaptainProfile = async () => {
  const [user, profile] = await Promise.all([me(), optional(get("/assintant/me"), null)]);
  const services = (profile?.services ?? profile?.specialties ?? []).map((s) => s.serviceId ?? s.service?.id ?? s.id ?? s);
  return { ...user, ...profile, isNew: !profile, services, avgArrival: "10-15", docs: [], trips: profile?.completedTrips ?? 0, rating: profile?.rating ?? "—", verified: A.toStatus(profile?.status) === "approved" };
};
export const updateCaptainSettings = async (settings) => {
  const existing = await optional(get("/assintant/me"), null);
  return existing ? patch("/assintant/me", A.toCaptainBody(settings)) : post("/assintant", A.toCaptainBody(settings));
};

// ---------- مهام الكابتن ----------
const assignments = () => list("/assignment/mine");
export const getJobs = async () => (await assignments())
  .filter((a) => ["pending", "offered"].includes(A.toStatus(a.status)))
  .map((a) => ({ id: a.id, category: a.task?.service?.name ?? "مهمة", title: a.task?.description ?? `عرض رقم ${a.id}`, desc: a.task?.order?.address?.address ?? "", suggested: Number(a.task?.price ?? 0) }));
export const sendOffer = ({ jobId }) => patch(`/assignment/${jobId}/accept`);
export const getActiveTask = async () => {
  const a = (await assignments()).find((x) => A.toStatus(x.status) === "accepted");
  return a ? { orderNo: a.task?.orderId ?? a.id, type: a.task?.service?.name ?? "مهمة", client: a.task?.order?.user?.firstName ?? "—", fare: Number(a.task?.price ?? 0), current: 0, stages: ["تم قبول المهمة", "جاري التنفيذ", "تم التسليم"] } : null;
};

// ---------- المحادثات ----------
export const getConversations = async () => (await list("/conversation")).map((c) => ({ id: c.id, name: c.title ?? `محادثة ${c.id}`, initials: "م", last: c.lastMessage?.content ?? "" }));
export const getMessages = async (id) => {
  const [user, messages] = await Promise.all([me(), list(`/message/conversation/${id}`)]);
  return messages.map((m) => ({ id: m.id, text: m.content ?? m.text, from: (m.senderId ?? m.sender?.id) === user.id ? "me" : "them", time: m.createdAt ? new Date(m.createdAt).toLocaleTimeString("ar", { hour: "2-digit", minute: "2-digit" }) : "" }));
};
export const sendMessage = (payload) => {
  if (payload.image) return unsupported("إرسال الصور (شكل المرفق غير معروف)")();
  return post("/message", A.toMessageBody(payload));
};

// ---------- الإشعارات ----------
export const getNotifications = async () => (await list("/notification")).map((n) => ({ id: n.id, kind: "alert", title: n.title ?? "إشعار", body: n.message ?? n.body ?? n.content, read: Boolean(n.isRead ?? n.read), time: A.toDate(n.createdAt) }));
export const markAllRead = async () => Promise.all((await getNotifications()).filter((n) => !n.read).map((n) => patch(`/notification/${n.id}/read`)));

// ---------- الشكاوى ----------
const toComplaint = (c) => ({ ...c, subject: c.subject ?? c.title, details: c.description ?? c.details ?? c.message, status: A.toStatus(c.status) });
export const getComplaints = async () => (await list("/complaint")).map(toComplaint);
export const createComplaint = (form) => post("/complaint", A.toComplaintBody(form));

// ---------- الإدارة ----------
export const getAdminUsers = async () => (await list("/users")).map(A.toUser);
export const getAdminCaptains = () => list("/assintant");
export const getAdminComplaints = async () => (await list("/complaint/all")).map(toComplaint);
export const approveCaptain = (id) => patch(`/assintant/${id}/approve`);
export const rejectCaptain = (id) => patch(`/assintant/${id}/reject`);
export const resolveComplaint = (id) => patch(`/complaint/${id}`, A.toComplaintUpdate({ status: "resolved" }));

export const rateOrder = unsupported("التقييم");
export const submitInvoice = unsupported("رفع الفاتورة");
