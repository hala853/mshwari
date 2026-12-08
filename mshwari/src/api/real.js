// التواصل مع الباك
// كل دالة هنا تُرجع نفس شكل البيانات الذي تتوقعه الصفحات، لذلك لا حاجة لتغيير الصفحات.
// ما لا يملك مساراً في الباك يرمي رسالة واضحة بدل أن يفشل بصمت.
import { request, setAccessToken } from "./client";
import { addressPayload, assistantPayload, complaintPayload, loginPayload, messagePayload, orderPayload, registerPayload } from "./payloads";

const SESSION_KEY = "mishwari_session";
const readJSON = (key, fallback) => { try { return JSON.parse(sessionStorage.getItem(key) || "null") ?? fallback; } catch { return fallback; } };
const currentUserId = () => String(readJSON(SESSION_KEY, null)?.user?.id ?? "");
const unsupported = (what) => { throw new Error(`${what} غير متوفر في الباك حالياً.`); };

// ---------- أدوات تطبيع ----------
const asList = (res) => (Array.isArray(res) ? res : res?.data ?? res?.items ?? res?.results ?? []);
const pick = (...values) => values.find((v) => v !== undefined && v !== null && v !== "");
const upper = (v) => String(v ?? "").toUpperCase();
const when = (iso) => { const d = iso ? new Date(iso) : null; return d && !Number.isNaN(d.getTime()) ? d.toLocaleString("ar") : ""; };

function splitName(raw = {}) {
  const full = String(pick(raw.fullName, raw.name, "") || "").trim();
  const [first = "", ...rest] = full.split(/\s+/).filter(Boolean);
  return { firstName: pick(raw.firstName, raw.first_name, first) || "", lastName: pick(raw.lastName, raw.last_name, rest.join(" ")) || "" };
}
const displayName = (raw) => { const { firstName, lastName } = splitName(raw); return [firstName, lastName].filter(Boolean).join(" ") || raw?.username || ""; };

// roles قد تكون ["ADMIN"] أو [{name:"ADMIN"}] أو [{role:{name:"ADMIN"}}]
function roleNames(roles) {
  const items = Array.isArray(roles) ? roles : roles ? [roles] : [];
  return items
    .flatMap((r) => (typeof r === "string" ? [r] : [r?.name, r?.role?.name, r?.roleName, typeof r?.role === "string" ? r.role : null]))
    .filter((x) => typeof x === "string")
    .map(upper);
}
const intentKey = (username) => `mishwari:captain-intent:${String(username ?? "").toLowerCase()}`;

function normalizeUser(raw = {}) {
  const roles = roleNames(raw.roles ?? raw.userRoles ?? raw.role);
  let role = "client";
  if (roles.includes("ADMIN")) role = "admin";
  else if (roles.includes("ASSISTANT") || roles.includes("CAPTAIN")) role = "captain";
  return {
    id: raw.id,
    username: raw.username,
    ...splitName(raw),
    email: raw.email,
    phone: raw.phone ?? raw.phoneNumber,
    role,
    roles,
    verified: ["VERIFIED", "APPROVED"].includes(upper(raw.verificationStatus ?? raw.status)),
  };
}

const addressLabel = (a) => (a && typeof a === "object" ? pick(a.label, a.title, a.name, a.addressLine, a.street, a.address, a.description) ?? `عنوان #${a.id}` : a ? `عنوان #${a}` : "");
const normalizeAddress = (a) => ({ id: a.id, label: addressLabel(a), note: pick(a.note, a.city, a.details) });

// ---------- الخدمات ----------
export async function getServiceCatalog() {
  const res = asList(await request("/services"));
  return res.map((s) => ({
    id: s.id,
    label: pick(s.name, s.title, s.label) ?? `خدمة #${s.id}`,
    desc: pick(s.description, s.desc) ?? "",
    price: Number(pick(s.price, s.basePrice, s.cost, 0)),
  }));
}

// ---------- المصادقة ----------
export async function login({ username, password }) {
  const res = await request("/auth/login", { method: "POST", body: loginPayload({ username: username.trim(), password }) });
  const token = pick(res?.accessToken, res?.access_token, res?.token, res?.jwt);
  if (!token) throw new Error("استجابة تسجيل الدخول لا تحتوي على توكن.");
  setAccessToken(token);
  try {
    const raw = res.user ?? (await request("/users/me"));
    let user = normalizeUser(raw);
    user.username = user.username || username.trim();
    if (user.role === "client") {
      // مندوب قدّم طلب انضمام (أو نوى ذلك عند التسجيل) قبل أن يحصل على دور ASSISTANT.
      const intent = sessionStorage.getItem(intentKey(user.username)) === "1";
      let hasProfile = false;
      try { const profile = await request("/assintant/me"); hasProfile = !!profile?.id; } catch { /* ليس مندوباً */ }
      if (hasProfile || intent) user = { ...user, role: "captain" };
    }
    return { token, user };
  } catch (error) {
    setAccessToken(null);
    throw error;
  }
}

export async function register(form) {
  await request("/auth/register", { method: "POST", body: registerPayload(form) });
  const session = await login({ username: form.username, password: form.password });
  if (form.role === "captain") {
    // طلب الانضمام يُنشأ فوراً (PENDING) ليظهر للأدمن في الكباتن وتبويب التوثيق.
    try { await request("/assintant", { method: "POST", body: assistantPayload([]) }); } catch { /* موجود مسبقاً */ }
    session.user = { ...session.user, role: "captain" };
  }
  return session;
}

// ---------- العناوين ----------
export const getUserAddresses = async () => asList(await request("/address")).map(normalizeAddress);
export const createUserAddress = async (address) => normalizeAddress(await request("/address", { method: "POST", body: addressPayload(address?.label ?? address) }));
export const updateUserAddress = (id, address) => request(`/address/${id}`, { method: "PATCH", body: addressPayload(address?.label ?? address) });
export const deleteUserAddress = (id) => request(`/address/${id}`, { method: "DELETE" });

// ---------- الطلبات ----------
const TERMINAL = ["COMPLETED", "DONE", "CANCELLED", "CANCELED", "REJECTED"];
const orderTasks = (o) => asList(o.tasks ?? o.orderTasks);
const taskAssignments = (o) => [...asList(o.assignments), ...orderTasks(o).flatMap((t) => asList(t.assignments))];
function captainOf(o) {
  const accepted = taskAssignments(o).find((a) => upper(a.status) === "ACCEPTED");
  const u = accepted?.assistant?.user ?? accepted?.assistant ?? accepted?.user;
  if (!u) return null;
  const name = displayName(u) || "المندوب";
  return {
    name, initials: name.slice(0, 1), rating: null, trips: null,
    firstName: u.firstName || "", lastName: u.lastName || "",
    vehicleType: accepted?.assistant?.vehicleType || "CAR",
    shamCashAccount: accepted?.assistant?.shamCashAccount || "",
  };
}
// الكابتن الذي اختاره العميل ولم يقبل بعد (عرض OFFERED)
function offeredOf(o) {
  const offered = taskAssignments(o).find((a) => upper(a.status) === "OFFERED");
  const u = offered?.assistant?.user;
  if (!u) return null;
  return { firstName: u.firstName || "", lastName: u.lastName || "", name: displayName(u), vehicleType: offered.assistant.vehicleType || "CAR", shamCashAccount: offered.assistant.shamCashAccount || "" };
}
function normalizeOrder(o) {
  const first = orderTasks(o)[0] ?? {};
  const service = first.service ?? {};
  return {
    id: o.id,
    taskId: first.id,
    serviceId: first.serviceId ?? service.id,
    status: upper(o.status),
    paymentMethod: upper(o.paymentMethod || 'CASH'),
    address: addressLabel(o.address ?? o.addressId),
    details: pick(first.description, o.description, "") ,
    type: pick(service.name, service.title, ""),
    price: orderTasks(o).reduce((sum, t) => sum + Number(pick(t.service?.price, t.price, 0)), 0),
    createdAt: o.createdAt,
    captain: captainOf(o),
    offered: offeredOf(o),
  };
}
const newestFirst = (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
const loadOrders = async () => asList(await request("/orders")).map(normalizeOrder).sort(newestFirst);

const coerceId = (v) => (v !== "" && v != null && !Number.isNaN(Number(v)) ? Number(v) : v);

export async function createOrder(draft) {
  let addressId = coerceId(draft.addressId);
  if (!addressId && draft.newAddress?.trim()) {
    const saved = await request("/address", { method: "POST", body: addressPayload(draft.newAddress.trim()) });
    addressId = saved?.id;
  }
  if (!addressId) throw new Error("اختر عنوان التنفيذ أو أضف عنواناً جديداً.");
  const res = await request("/orders", {
    method: "POST",
    body: orderPayload({ addressId, serviceId: draft.type, details: draft.details.trim(), when: draft.when, scheduledAt: draft.scheduledAt ? new Date(draft.scheduledAt).toISOString() : undefined, paymentMethod: draft.paymentMethod }),
  });
  return { id: res?.id };
}

export async function getActiveOrder() {
  const o = (await loadOrders()).find((item) => !TERMINAL.includes(item.status));
  if (!o) return null;
  const assigned = !!o.captain;
  return {
    ...o,
    etaMin: null,
    progress: 0,
    current: o.status === "IN_PROGRESS" ? 1 : 0,
    stages: assigned ? ["تم قبول الطلب والتوجه للموقع", "جاري تنفيذ المهمة", "تم التسليم"] : ["بانتظار قبول أحد الكباتن", "تم تعيين الكابتن", "تنفيذ الطلب"],
  };
}

export async function getOrderHistory() {
  if (readJSON(SESSION_KEY, null)?.user?.role === "captain") {
    return (await myAssignments())
      .filter((a) => a.status === "ACCEPTED" && a.taskStatus === "COMPLETED")
      .map((a) => ({ id: a.id, title: a.title, meta: `${a.client} • ${when(a.createdAt)}`, price: a.suggested, status: "completed", rating: null }));
  }
  return (await loadOrders())
    .filter((o) => TERMINAL.includes(o.status))
    .map((o) => ({
      id: o.id,
      title: o.details || o.type || `طلب #${o.id}`,
      meta: `${when(o.createdAt)} • ${o.captain?.name || "لم يتم تعيين كابتن"}`,
      price: o.price,
      status: o.status === "COMPLETED" || o.status === "DONE" ? "completed" : "cancelled",
      rating: null,
    }));
}

// cancelled: id = معرّف الطلب (العميل) ، arrived/completed: id = معرّف التعيين assignment (المندوب)
export async function updateOrderStatus(id, status) {
  if (status === "cancelled") return request(`/orders/${id}`, { method: "DELETE" });
  if (status === "arrived") return request(`/assignment/${id}/arrived`, { method: "PATCH" });
  if (status === "completed") return request(`/assignment/${id}/complete`, { method: "PATCH" });
  throw new Error("حالة غير معروفة.");
}
export const rateOrder = () => unsupported("تقييم الطلب");

// ---------- الرئيسية (لا مسارات لها في الباك) ----------
export const getHomeStats = async () => ({ completed: 0, avgArrivalMin: null });
export const getNearbyCaptains = async () => ({ count: 0, avgEtaMin: null });

// ---------- الإشعارات ----------
const notificationKind = (n) => (/COMPLET|ACCEPT|APPROV/.test(upper(pick(n.type, n.kind, ""))) ? "ok" : "alert");
const normalizeNotification = (n) => ({
  id: n.id,
  kind: notificationKind(n),
  title: pick(n.title, n.type, "إشعار"),
  body: pick(n.body, n.message, n.content, ""),
  time: when(n.createdAt),
  read: pick(n.isRead, n.read) ?? upper(n.status) === "READ",
});
export const getNotifications = async () => asList(await request("/notification")).map(normalizeNotification);
export async function markAllRead() {
  const unread = (await getNotifications()).filter((n) => !n.read);
  await Promise.all(unread.map((n) => request(`/notification/${n.id}/read`, { method: "PATCH" })));
  return { ok: true };
}

// ---------- الشكاوى ----------
const normalizeComplaint = (c) => ({
  id: c.id,
  subject: pick(c.subject, c.title, "شكوى"),
  details: pick(c.description, c.details, c.message, ""),
  status: ["RESOLVED", "CLOSED"].includes(upper(c.status)) ? "resolved" : "open",
  createdAt: c.createdAt,
});
export const getMyComplaints = async () => asList(await request("/complaint")).map(normalizeComplaint).sort(newestFirst);
export const createComplaint = async (form) => normalizeComplaint(await request("/complaint", { method: "POST", body: complaintPayload(form) }));

// ---------- المحادثات ----------
export async function getConversations() {
  const me = currentUserId();
  return asList(await request("/conversation")).map((c) => {
    const other = [c.client, c.assistant, c.user1, c.user2, c.otherUser].map((p) => p?.user ?? p).find((p) => p && String(p.id) !== me);
    const name = (other && displayName(other)) || `محادثة #${c.id}`;
    return { id: c.id, name, initials: name.slice(0, 1), last: pick(c.lastMessage?.content, c.lastMessage?.text, "") };
  });
}
const MESSAGE_TYPES = { TEXT: "text", IMAGE: "image", INVOICE: "invoice", QUEUE_TICKET: "ticket" };
export async function getMessages(id) {
  const me = currentUserId();
  return asList(await request(`/message/conversation/${id}`))
    .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0))
    .map((m) => ({
      id: m.id,
      type: MESSAGE_TYPES[upper(m.type)] ?? "text",
      text: pick(m.content, m.text, m.body, ""),
      image: m.attachmentUrl ?? null,
      total: m.amount ?? m.total,
      time: when(m.createdAt),
      from: String(pick(m.senderId, m.sender?.id, m.userId)) === me ? "me" : "them",
    }));
}
export const sendMessage = ({ id, text }) => request("/message", { method: "POST", body: messagePayload({ conversationId: id, text }) });

// ---------- ملف العميل ----------
export async function getClientProfile() {
  const [me, addresses, orders] = await Promise.all([
    request("/users/me"),
    getUserAddresses().catch(() => []),
    loadOrders().catch(() => []),
  ]);
  const done = orders.filter((o) => ["COMPLETED", "DONE"].includes(o.status)).length;
  return { ...normalizeUser(me), city: pick(me.city, "غير محدد"), addresses, completedTrips: done, freeRides: 0, loyaltyProgress: 0, freeAfter: 4, bonusHours: 0 };
}

// ---------- مساحة المندوب ----------
const normalizeAssignment = (a) => {
  const task = a.task ?? a.orderTask ?? {};
  const order = task.order ?? a.order ?? {};
  const service = task.service ?? a.service ?? {};
  const client = order.user ?? order.client ?? {};
  return {
    id: a.id,
    status: upper(a.status),
    taskStatus: upper(task.status),
    createdAt: a.createdAt,
    category: pick(service.name, service.title, "خدمة"),
    title: pick(task.description, task.title, service.name, `مهمة #${a.id}`),
    desc: pick(task.description, ""),
    address: addressLabel(order.address ?? task.address),
    suggested: Number(pick(service.price, task.price, 0)),
    client: displayName(client) || "العميل",
    orderNo: pick(order.id, a.id),
  };
};
// المندوب غير الموافَق عليه بعد يحصل على 403: نعاملها كقائمة فارغة.
const myAssignments = async () => {
  try { return asList(await request("/assignment/mine")).map(normalizeAssignment); }
  catch (e) { if (e.status === 403) return []; throw e; }
};

export const getJobs = async () => (await myAssignments()).filter((a) => a.status === "OFFERED");
export const sendOffer = ({ jobId }) => request(`/assignment/${jobId}/accept`, { method: "PATCH" });
export async function getActiveTask() {
  const a = (await myAssignments()).find((item) => item.status === "ACCEPTED" && item.taskStatus !== "COMPLETED");
  if (!a) return null;
  return { orderNo: a.orderNo, assignmentId: a.id, type: a.category, client: a.client, fare: a.suggested, current: a.taskStatus === "ARRIVED" ? 1 : 0, stages: ["تم قبول الطلب", "جاري تنفيذ المهمة", "تم التسليم للعميل"] };
}

const extrasKey = () => `mishwari:captain-extras:${currentUserId()}`;
export async function getCaptainProfile() {
  let profile = null;
  try { profile = await request("/assintant/me"); } catch (e) { if (![403, 404].includes(e.status)) throw e; }
  const me = normalizeUser(await request("/users/me"));
  const extras = readJSON(extrasKey(), {});
  const status = upper(pick(profile?.status, profile?.verificationStatus, ""));
  const services = asList(profile?.services ?? profile?.assistantServices).map((s) => pick(s.serviceId, s.service?.id, s.id));
  return {
    ...me,
    ...extras,
    role: "captain",
    applied: !!profile,
    verified: ["VERIFIED", "APPROVED", "ACTIVE"].includes(status),
    rating: null,
    trips: (await myAssignments().catch(() => [])).filter((a) => a.status === "ACCEPTED" && a.taskStatus === "COMPLETED").length,
    services,
    avgArrival: extras.avgArrival ?? "10-15",
    vehicleType: profile?.vehicleType === "MOTORCYCLE" ? "دراجة نارية" : (profile?.vehicleType === "CAR" ? "سيارة" : (extras.vehicleType ?? "سيارة")),
    shamCashAccount: profile?.shamCashAccount ?? extras.shamCashAccount ?? "",
    identityDocumentUrl: profile?.identityDocumentUrl ?? extras.identityDocumentUrl ?? "",
    available: profile?.isAvailable ?? extras.available ?? true,
    docs: [
      { id: "identity", title: "صورة الهوية الشخصية", image: /^data:image\//.test(profile?.identityDocumentUrl || "") ? profile.identityDocumentUrl : (extras.identityImage || null), status: profile?.identityDocumentUrl ? "مرفوعة وبانتظار مراجعة الأدمن" : "لم يتم الرفع" },
      { id: "license", title: "صورة رخصة القيادة", image: extras.licenseImage || null, status: extras.licenseImage ? "محفوظة على هذا الجهاز فقط" : "لم يتم الرفع" },
    ],
  };
}
export async function updateCaptainSettings(settings) {
  const { services = [], ...extras } = settings;
  sessionStorage.setItem(extrasKey(), JSON.stringify(extras));
  let exists = true;
  try { await request("/assintant/me"); } catch (e) { if (![403, 404].includes(e.status)) throw e; exists = false; }
  const vehicleType = extras.vehicleType === "دراجة نارية" ? "MOTORCYCLE" : "CAR";
  const payload = assistantPayload(services, {
    vehicleType,
    identityDocumentUrl: extras.identityImage || extras.identityDocumentUrl || "",
    shamCashAccount: extras.shamCashAccount || "",
    isAvailable: extras.available ?? true,
  });
  await request(exists ? "/assintant/me" : "/assintant", { method: exists ? "PATCH" : "POST", body: payload });
  return settings;
}
