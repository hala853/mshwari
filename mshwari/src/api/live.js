// الربط مع الباك. المسارات مأخوذة من ملف روابط الـ API.
import { request } from "./client";
import * as A from "./adapters";

const get = (path) => request(path);
const list = async (path) => A.toList(await request(path));
const post = (path, body) => request(path, { method: "POST", body });
const patch = (path, body) => request(path, { method: "PATCH", body });
const remove = (path) => request(path, { method: "DELETE" });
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
// ---------- الملفات الشخصية ----------
export const getCaptainProfile = async () => {
  const [user, profile] = await Promise.all([me(), optional(get("/assintant/me"), null)]);
  const services = (profile?.services ?? profile?.specialties ?? []).map((s) => s.serviceId ?? s.service?.id ?? s.id ?? s);
  return { ...user, ...profile, isNew: !profile, services, verified: A.toStatus(profile?.status) === "approved" };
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
export const sendMessage = (payload) => post("/message", A.toMessageBody(payload));

// ---------- الإشعارات ----------
export const getNotifications = async () => (await list("/notification")).map((n) => ({ id: n.id, kind: "alert", title: n.title ?? "إشعار", body: n.message ?? n.body ?? n.content, read: Boolean(n.isRead ?? n.read), time: A.toDate(n.createdAt) }));
export const markAllRead = async () => Promise.all((await getNotifications()).filter((n) => !n.read).map((n) => patch(`/notification/${n.id}/read`)));

// ---------- الشكاوى ----------
const toComplaint = (c) => ({ ...c, subject: c.subject ?? c.title, details: c.description ?? c.details ?? c.message, status: A.toStatus(c.status) });
export const getComplaints = async () => (await list("/complaint")).map(toComplaint);
export const createComplaint = (form) => post("/complaint", A.toComplaintBody(form));

// ---------- باقي مسارات ملف الروابط ----------
export const updateUser = ({ id, ...body }) => patch(`/users/${id}`, body);
export const createUser = (body) => post("/users", body);
export const getUser = (id) => get(`/users/${id}`);
export const disableUser = (id) => remove(`/users/${id}`);

export const getAddress = (id) => get(`/address/${id}`);
export const getService = (id) => get(`/services/${id}`);
export const getRawServices = () => list("/services");
export const createService = (body) => post("/services", body);
export const updateService = ({ id, ...body }) => patch(`/services/${id}`, body);
export const deleteService = (id) => remove(`/services/${id}`);

export const getOrders = () => list("/orders");
export const getOrder = (id) => get(`/orders/${id}`);
export const updateOrder = ({ id, ...body }) => patch(`/orders/${id}`, body);
export const cancelOrder = (id) => remove(`/orders/${id}`);

export const getPayments = () => list("/payments");
export const getPayment = (id) => get(`/payments/${id}`);
export const createPayment = (body) => post("/payments", body);
export const updatePayment = ({ id, ...body }) => patch(`/payments/${id}`, body);
export const deletePayment = (id) => remove(`/payments/${id}`);

export const getCaptains = () => list("/assintant");
export const getCaptain = (id) => get(`/assintant/${id}`);
export const updateCaptain = ({ id, ...body }) => patch(`/assintant/${id}`, body);
export const disableCaptain = (id) => remove(`/assintant/${id}`);
export const approveCaptain = (id) => patch(`/assintant/${id}/approve`);
export const rejectCaptain = (id) => patch(`/assintant/${id}/reject`);

export const rejectJob = (id) => patch(`/assignment/${id}/reject`);
export const getAssignments = () => list("/assignment");
export const getAssignment = (id) => get(`/assignment/${id}`);
export const createAssignment = (body) => post("/assignment", body);

export const getConversation = (id) => get(`/conversation/${id}`);
export const getMessage = (id) => get(`/message/${id}`);

export const getNotification = (id) => get(`/notification/${id}`);
export const markRead = (id) => patch(`/notification/${id}/read`);
export const updateNotification = ({ id, ...body }) => patch(`/notification/${id}`, body);
export const deleteNotification = (id) => remove(`/notification/${id}`);

export const getComplaint = (id) => get(`/complaint/${id}`);
export const getAllComplaints = () => list("/complaint/all");
export const updateComplaint = ({ id, ...body }) => patch(`/complaint/${id}`, body);
export const deleteComplaint = (id) => remove(`/complaint/${id}`);

export const getSettings = () => get("/system-setting");
export const createSettings = (body) => post("/system-setting", body);
export const updateSettings = (body) => patch("/system-setting", body);
export const deleteSettings = (id) => remove(`/system-setting/${id}`);

export const getRoles = () => list("/roles");
export const getRole = (id) => get(`/roles/${id}`);
export const createRole = (body) => post("/roles", body);
export const updateRole = ({ id, ...body }) => patch(`/roles/${id}`, body);
export const deleteRole = (id) => remove(`/roles/${id}`);

export const getUserRoles = () => list("/user-role");
export const getUserRole = ({ userId, roleId }) => get(`/user-role/${userId}/${roleId}`);
export const grantRole = (body) => post("/user-role", body);
export const revokeRole = ({ userId, roleId }) => remove(`/user-role/${userId}/${roleId}`);
export const getUsers = async () => (await list("/users")).map(A.toUser);
