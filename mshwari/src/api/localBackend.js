// باك محلي للنسخة المنشورة (GitHub Pages): يحاكي مسارات الـ API ويخزّن كل شيء في localStorage.
// بنفس أشكال الردود التي يرجعها باك NestJS، فلا تتغير باقي الأكواد (real.js وغيره).
// ⚠️ للعرض والتجربة فقط: كلمات السر محفوظة كنص عادي داخل متصفح المستخدم.

const KEY = "mishwari_local_db_v1";
const nowIso = () => new Date().toISOString();

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const fail = (status, message) => { throw new HttpError(status, message); };

const seedDb = () => ({
  seq: { user: 3, service: 4, address: 0, order: 0, task: 0, profile: 1, assignment: 0, conversation: 0, message: 0, notification: 0, complaint: 0 },
  users: [
    { id: 1, username: "admin", password: "admin123", email: "admin@mishwari.local", firstName: "مدير", lastName: "النظام", phone: "0900000000", roles: ["ADMIN"], isActive: true, createdAt: nowIso() },
    { id: 2, username: "client1", password: "123456", email: "client1@mishwari.local", firstName: "عميل", lastName: "تجريبي", phone: "0900000000", roles: ["CLIENT"], isActive: true, createdAt: nowIso() },
    { id: 3, username: "captain1", password: "123456", email: "captain1@mishwari.local", firstName: "مندوب", lastName: "تجريبي", phone: "0900000000", roles: ["CLIENT", "ASSISTANT"], isActive: true, createdAt: nowIso() },
  ],
  services: [
    { id: 1, name: "غسيل سيارة", description: "على باب منزلك", price: 15000, isActive: true },
    { id: 2, name: "حجز دور", description: "حجز دورك لتجنب الانتظار", price: 10000, isActive: true },
    { id: 3, name: "تسوق وتبضع", description: "تسوق وخلّي الباقي علينا", price: 8000, isActive: true },
    { id: 4, name: "مشوار خاص", description: "مشوارك الخاص بأمان", price: 12000, isActive: true },
  ],
  addresses: [], orders: [], tasks: [],
  profiles: [{ id: 1, userId: 3, status: "VERIFIED", vehicleType: "CAR", shamCashAccount: "0900000000", identityDocumentUrl: "seed", isAvailable: true, serviceIds: [1, 2, 3, 4], createdAt: nowIso() }],
  assignments: [], conversations: [], messages: [], notifications: [], complaints: [],
  settings: { commission: 10, freeAfter: 4, basePrice: 5000 },
});

let cache = null;
const load = () => {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { cache = null; }
  if (!cache) { cache = seedDb(); persist(); }
  return cache;
};
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(cache)); }
  catch { fail(413, "مساحة التخزين المحلية ممتلئة. استخدمي صورة أصغر أو امسحي بيانات الموقع."); }
}
const nextId = (db, name) => ++db.seq[name];
const num = (v) => Number(v);

// ---------- عروض البيانات (مثل علاقات TypeORM) ----------
const publicUser = (u) => (u ? { id: u.id, username: u.username, email: u.email, firstName: u.firstName, lastName: u.lastName, phone: u.phone, roles: u.roles, isActive: u.isActive, createdAt: u.createdAt } : null);
const brief = (u) => (u ? { id: u.id, username: u.username, firstName: u.firstName, lastName: u.lastName } : null);
const profileView = (db, p) => p && ({
  id: p.id, userId: p.userId, status: p.status, vehicleType: p.vehicleType, shamCashAccount: p.shamCashAccount,
  identityDocumentUrl: p.identityDocumentUrl, isAvailable: p.isAvailable, createdAt: p.createdAt,
  user: publicUser(db.users.find((u) => u.id === p.userId)),
  services: p.serviceIds.map((id) => db.services.find((s) => s.id === id)).filter(Boolean),
});
const assignmentsOfTask = (db, taskId) => db.assignments.filter((a) => a.taskId === taskId).map((a) => ({ ...a, assistant: profileView(db, db.profiles.find((p) => p.id === a.assistantId)) }));
const taskView = (db, t) => ({ ...t, service: db.services.find((s) => s.id === t.serviceId), assignments: assignmentsOfTask(db, t.id) });
const orderView = (db, o, withUser) => ({
  ...o,
  address: db.addresses.find((a) => a.id === o.addressId),
  tasks: db.tasks.filter((t) => t.orderId === o.id).map((t) => taskView(db, t)),
  ...(withUser ? { user: publicUser(db.users.find((u) => u.id === o.userId)) } : {}),
});
const assignmentView = (db, a) => {
  const task = db.tasks.find((t) => t.id === a.taskId);
  const order = db.orders.find((o) => o.id === task.orderId);
  return {
    ...a,
    task: { ...task, service: db.services.find((s) => s.id === task.serviceId), order: { ...order, address: db.addresses.find((x) => x.id === order.addressId), user: publicUser(db.users.find((u) => u.id === order.userId)) } },
    assistant: profileView(db, db.profiles.find((p) => p.id === a.assistantId)),
  };
};
const notify = (db, userId, title, body, type = "INFO") => {
  db.notifications.push({ id: nextId(db, "notification"), userId, title, body, type, isRead: false, createdAt: nowIso() });
};
const desc = (list) => [...list].sort((a, b) => b.id - a.id);
const hasRole = (user, role) => user.roles.includes(role) || user.roles.includes("ADMIN");

// ---------- المسارات ----------
const routes = [];
const on = (method, pattern, handler, opts = {}) => {
  const keys = [];
  const re = new RegExp("^" + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return "([^/]+)"; }) + "$");
  routes.push({ method, re, keys, handler, ...opts });
};

// المصادقة
on("POST", "/auth/register", (db, { body }) => {
  const b = body || {};
  if (!b.username || b.username.length < 3) fail(400, "اسم المستخدم يجب ألا يقل عن 3 أحرف");
  if (!b.password || b.password.length < 6) fail(400, "كلمة المرور يجب ألا تقل عن 6 أحرف");
  if (!b.firstName || !b.lastName || !b.email) fail(400, "الاسم والبريد الإلكتروني مطلوبان");
  const exists = db.users.some((u) => u.username.toLowerCase() === b.username.toLowerCase() || u.email.toLowerCase() === String(b.email).toLowerCase());
  if (exists) fail(409, "اسم المستخدم أو البريد الإلكتروني مسجل مسبقاً.");
  const user = { id: nextId(db, "user"), username: b.username, password: b.password, email: b.email, firstName: b.firstName, lastName: b.lastName, phone: b.phone || "", roles: ["CLIENT"], isActive: true, createdAt: nowIso() };
  db.users.push(user);
  return publicUser(user);
}, { public: true });
on("POST", "/auth/login", (db, { body }) => {
  const u = db.users.find((x) => x.username.toLowerCase() === String(body?.username || "").trim().toLowerCase());
  if (!u || !u.isActive || u.password !== body?.password) fail(401, "اسم المستخدم أو كلمة المرور غير صحيحة.");
  return { accessToken: `local.${u.id}`, user: publicUser(u) };
}, { public: true });

// المستخدمون
on("GET", "/users/me", (db, { user }) => publicUser(user));
on("GET", "/users", (db, { user }) => { adminOnly(user); return desc(db.users).map(publicUser); });

// الخدمات والإعدادات
on("GET", "/services", (db) => db.services.filter((s) => s.isActive), { public: true });
on("GET", "/system-setting", (db) => db.settings, { public: true });
on("PATCH", "/system-setting", (db, { user, body }) => { adminOnly(user); Object.assign(db.settings, pickNums(body, ["commission", "freeAfter", "basePrice"])); return db.settings; });
const pickNums = (b = {}, keys) => Object.fromEntries(keys.filter((k) => b[k] !== undefined).map((k) => [k, num(b[k])]));
const adminOnly = (user) => { if (!user.roles.includes("ADMIN")) fail(403, "ليس لديك صلاحية لهذا الإجراء."); };

// العناوين
const myAddress = (db, id, user) => db.addresses.find((a) => a.id === num(id) && a.userId === user.id) || fail(404, "العنوان غير موجود.");
on("GET", "/address", (db, { user }) => desc(db.addresses.filter((a) => a.userId === user.id)));
on("POST", "/address", (db, { user, body }) => {
  if (!body?.label?.trim()) fail(400, "اسم العنوان مطلوب");
  const a = { id: nextId(db, "address"), label: body.label.trim(), note: body.note || null, userId: user.id, createdAt: nowIso() };
  db.addresses.push(a); return a;
});
on("PATCH", "/address/:id", (db, { user, params, body }) => Object.assign(myAddress(db, params.id, user), body?.label ? { label: body.label } : {}));
on("DELETE", "/address/:id", (db, { user, params }) => {
  const a = myAddress(db, params.id, user);
  if (db.orders.some((o) => o.addressId === a.id)) fail(409, "العنوان مستخدم في طلب ولا يمكن حذفه.");
  db.addresses = db.addresses.filter((x) => x.id !== a.id); return { ok: true };
});

// الطلبات
on("POST", "/orders", (db, { user, body }) => {
  const address = db.addresses.find((a) => a.id === num(body?.addressId) && a.userId === user.id);
  if (!address) fail(400, "العنوان غير موجود.");
  if (!Array.isArray(body.tasks) || !body.tasks.length) fail(400, "الطلب يحتاج مهمة واحدة على الأقل");
  const picked = body.tasks.map((t) => {
    const service = db.services.find((s) => s.id === num(t.serviceId) && s.isActive);
    if (!service) fail(400, `الخدمة رقم ${t.serviceId} غير موجودة.`);
    if (t.executionType === "SCHEDULED" && !t.scheduledAt) fail(400, "الطلب المجدول يحتاج موعداً (scheduledAt).");
    return { t, service };
  });
  const order = { id: nextId(db, "order"), status: "PENDING", paymentMethod: body.paymentMethod === "SHAM_CASH" ? "SHAM_CASH" : "CASH", userId: user.id, addressId: address.id, createdAt: nowIso() };
  db.orders.push(order);
  picked.forEach(({ t, service }) => db.tasks.push({ id: nextId(db, "task"), orderId: order.id, serviceId: service.id, description: t.description || "", executionType: t.executionType || "ONDEMAND", scheduledAt: t.scheduledAt || null, status: "PENDING" }));
  return orderView(db, order);
});
on("GET", "/orders/all", (db, { user }) => { adminOnly(user); return desc(db.orders).map((o) => orderView(db, o, true)); });
on("GET", "/orders", (db, { user }) => desc(db.orders.filter((o) => o.userId === user.id)).map((o) => orderView(db, o)));
on("GET", "/orders/:id", (db, { user, params }) => {
  const o = db.orders.find((x) => x.id === num(params.id));
  if (!o || (o.userId !== user.id && !user.roles.includes("ADMIN"))) fail(404, "الطلب غير موجود.");
  return orderView(db, o);
});
on("DELETE", "/orders/:id", (db, { user, params }) => {
  const o = db.orders.find((x) => x.id === num(params.id) && x.userId === user.id) || fail(404, "الطلب غير موجود.");
  if (o.status !== "PENDING") fail(409, "لا يمكن تعديل أو إلغاء طلب بدأ تنفيذه.");
  o.status = "CANCELLED";
  const ids = db.tasks.filter((t) => t.orderId === o.id).map((t) => t.id);
  db.assignments.forEach((a) => { if (ids.includes(a.taskId) && a.status === "OFFERED") a.status = "WITHDRAWN"; });
  return { ok: true };
});

// ملف المندوب
const myProfile = (db, user) => db.profiles.find((p) => p.userId === user.id);
const applyProfileFields = (p, b = {}) => {
  if (b.vehicleType) { if (!["CAR", "MOTORCYCLE"].includes(b.vehicleType)) fail(400, "نوع المركبة غير صحيح"); p.vehicleType = b.vehicleType; }
  if (b.shamCashAccount !== undefined) p.shamCashAccount = String(b.shamCashAccount).trim() || null;
  if (b.identityDocumentUrl !== undefined && b.identityDocumentUrl !== "") p.identityDocumentUrl = b.identityDocumentUrl;
  if (b.isAvailable !== undefined) p.isAvailable = !!b.isAvailable;
};
const setServices = (db, p, ids) => { if (Array.isArray(ids)) p.serviceIds = ids.map(num).filter((id) => db.services.some((s) => s.id === id)); };
on("POST", "/assintant", (db, { user, body }) => {
  if (myProfile(db, user)) fail(409, "لديك طلب انضمام مسبق.");
  const p = { id: nextId(db, "profile"), userId: user.id, status: "PENDING", vehicleType: "CAR", shamCashAccount: null, identityDocumentUrl: null, isAvailable: true, serviceIds: [], createdAt: nowIso() };
  setServices(db, p, body?.serviceIds); applyProfileFields(p, body);
  db.profiles.push(p); return profileView(db, p);
});
on("GET", "/assintant/available", (db, { query }) => {
  const sid = num(query.serviceId);
  return db.profiles.filter((p) => p.status === "VERIFIED" && p.isAvailable && (!sid || p.serviceIds.includes(sid))).map((p) => {
    const u = db.users.find((x) => x.id === p.userId);
    return { id: p.id, userId: p.userId, firstName: u.firstName, lastName: u.lastName, vehicleType: p.vehicleType, shamCashAccount: p.shamCashAccount, services: p.serviceIds.map((id) => db.services.find((s) => s.id === id)), verified: true };
  });
});
on("GET", "/assintant/me", (db, { user }) => profileView(db, myProfile(db, user) || fail(404, "لا يوجد ملف مندوب لهذا الحساب.")));
on("PATCH", "/assintant/me", (db, { user, body }) => {
  const p = myProfile(db, user) || fail(404, "لا يوجد ملف مندوب لهذا الحساب.");
  setServices(db, p, body?.serviceIds); applyProfileFields(p, body);
  return profileView(db, p);
});
on("GET", "/assintant", (db, { user }) => { adminOnly(user); return desc(db.profiles).map((p) => profileView(db, p)); });
const setRole = (db, userId, grant) => {
  const u = db.users.find((x) => x.id === userId); if (!u) return;
  const roles = new Set(u.roles); grant ? roles.add("ASSISTANT") : roles.delete("ASSISTANT"); u.roles = [...roles];
};
on("PATCH", "/assintant/:id/approve", (db, { user, params }) => {
  adminOnly(user);
  const p = db.profiles.find((x) => x.id === num(params.id)) || fail(404, "ملف المندوب غير موجود.");
  if (!p.identityDocumentUrl) fail(400, "لا يمكن التوثيق: لم يرفع الكابتن صورة الهوية.");
  if (!p.shamCashAccount) fail(400, "لا يمكن التوثيق: لم يضف الكابتن حساب شام كاش.");
  p.status = "VERIFIED"; setRole(db, p.userId, true);
  notify(db, p.userId, "تمت الموافقة", "تمت الموافقة على طلب انضمامك كمندوب. يمكنك الآن استقبال الطلبات.", "APPROVAL");
  return profileView(db, p);
});
on("PATCH", "/assintant/:id/reject", (db, { user, params }) => {
  adminOnly(user);
  const p = db.profiles.find((x) => x.id === num(params.id)) || fail(404, "ملف المندوب غير موجود.");
  p.status = "REJECTED"; setRole(db, p.userId, false);
  notify(db, p.userId, "تم رفض الطلب", "تم رفض طلب انضمامك كمندوب.", "APPROVAL");
  return profileView(db, p);
});

// التعيينات (عروض الطلبات)
const ownAssignment = (db, id, user) => {
  const a = db.assignments.find((x) => x.id === num(id));
  const p = a && db.profiles.find((x) => x.id === a.assistantId);
  if (!a || p.userId !== user.id) fail(404, "العرض غير موجود.");
  return a;
};
const needAssistant = (user) => { if (!user.roles.includes("ASSISTANT")) fail(403, "هذا الإجراء للمناديب الموثّقين فقط."); };
on("GET", "/assignment/mine", (db, { user }) => {
  needAssistant(user);
  const p = myProfile(db, user); if (!p) return [];
  return desc(db.assignments.filter((a) => a.assistantId === p.id)).map((a) => assignmentView(db, a));
});
on("POST", "/assignment/select", (db, { user, body }) => {
  const task = db.tasks.find((t) => t.id === num(body?.taskId));
  const order = task && db.orders.find((o) => o.id === task.orderId);
  if (!task || order.userId !== user.id) fail(404, "المهمة غير موجودة.");
  const profile = db.profiles.find((p) => p.id === num(body.assistantId));
  if (!profile || profile.status !== "VERIFIED" || !profile.isAvailable) fail(409, "هذا الكابتن غير متاح حالياً.");
  if (!profile.serviceIds.includes(task.serviceId)) fail(409, "هذا الكابتن لا يقدم الخدمة المطلوبة.");
  if (db.assignments.some((a) => a.taskId === task.id && a.status === "ACCEPTED")) fail(409, "تم قبول المهمة من كابتن آخر.");
  const u = db.users.find((x) => x.id === profile.userId);
  const captain = { firstName: u.firstName, lastName: u.lastName, vehicleType: profile.vehicleType, shamCashAccount: profile.shamCashAccount };
  const previous = db.assignments.find((a) => a.taskId === task.id && a.assistantId === profile.id && a.status === "OFFERED");
  if (previous) return { ...previous, captain };
  db.assignments.forEach((a) => { if (a.taskId === task.id && a.status === "OFFERED") a.status = "WITHDRAWN"; });
  const a = { id: nextId(db, "assignment"), taskId: task.id, assistantId: profile.id, status: "OFFERED", createdAt: nowIso() };
  db.assignments.push(a);
  notify(db, profile.userId, "اختارك العميل", `تم اختيارك لتنفيذ خدمة ${db.services.find((s) => s.id === task.serviceId)?.name ?? ""}.`, "ASSIGNMENT");
  return { ...a, captain };
});
on("PATCH", "/assignment/:id/accept", (db, { user, params }) => {
  needAssistant(user);
  const a = ownAssignment(db, params.id, user);
  if (a.status !== "OFFERED") fail(409, "هذا العرض لم يعد متاحاً.");
  if (db.assignments.some((x) => x.taskId === a.taskId && x.status === "ACCEPTED")) fail(409, "تم قبول هذا الطلب من مندوب آخر.");
  a.status = "ACCEPTED";
  db.assignments.forEach((x) => { if (x.taskId === a.taskId && x.status === "OFFERED" && x.id !== a.id) x.status = "WITHDRAWN"; });
  const task = db.tasks.find((t) => t.id === a.taskId); task.status = "ASSIGNED";
  const order = db.orders.find((o) => o.id === task.orderId); order.status = "ASSIGNED";
  if (!db.conversations.some((c) => c.orderId === order.id)) db.conversations.push({ id: nextId(db, "conversation"), orderId: order.id, clientId: order.userId, assistantId: user.id, createdAt: nowIso() });
  notify(db, order.userId, "تم قبول طلبك", `قبل ${user.firstName} ${user.lastName} طلبك وهو في الطريق.`, "ORDER");
  return { ok: true };
});
on("PATCH", "/assignment/:id/reject", (db, { user, params }) => {
  needAssistant(user);
  const a = ownAssignment(db, params.id, user);
  if (a.status !== "OFFERED") fail(409, "هذا العرض لم يعد متاحاً.");
  a.status = "REJECTED"; return { ok: true };
});
on("PATCH", "/assignment/:id/arrived", (db, { user, params }) => {
  needAssistant(user);
  const a = ownAssignment(db, params.id, user);
  const task = db.tasks.find((t) => t.id === a.taskId);
  if (a.status !== "ACCEPTED" || task.status !== "ASSIGNED") fail(409, "لا يمكن تأكيد الوصول في هذه الحالة.");
  task.status = "ARRIVED";
  const order = db.orders.find((o) => o.id === task.orderId); order.status = "IN_PROGRESS";
  notify(db, order.userId, "وصل المندوب", "وصل المندوب إلى موقعك.", "ORDER");
  return { ok: true };
});
on("PATCH", "/assignment/:id/complete", (db, { user, params }) => {
  needAssistant(user);
  const a = ownAssignment(db, params.id, user);
  const task = db.tasks.find((t) => t.id === a.taskId);
  if (a.status !== "ACCEPTED" || !["ASSIGNED", "ARRIVED"].includes(task.status)) fail(409, "لا يمكن إنهاء المهمة في هذه الحالة.");
  task.status = "COMPLETED";
  const order = db.orders.find((o) => o.id === task.orderId);
  if (db.tasks.filter((t) => t.orderId === order.id).every((t) => t.status === "COMPLETED")) order.status = "COMPLETED";
  notify(db, order.userId, "تم إنهاء طلبك", order.paymentMethod === "SHAM_CASH" ? "تم تنفيذ طلبك. الدفع عبر شام كاش لحساب الكابتن." : "تم تنفيذ طلبك. الدفع كاش للمندوب عند التسليم.", "ORDER");
  return { ok: true };
});

// المحادثات والرسائل
const member = (db, id, user) => {
  const c = db.conversations.find((x) => x.id === num(id));
  if (!c || (c.clientId !== user.id && c.assistantId !== user.id)) fail(404, "المحادثة غير موجودة.");
  return c;
};
on("GET", "/conversation", (db, { user }) => desc(db.conversations.filter((c) => c.clientId === user.id || c.assistantId === user.id))
  .map((c) => ({ ...c, client: brief(db.users.find((u) => u.id === c.clientId)), assistant: brief(db.users.find((u) => u.id === c.assistantId)) })));
on("POST", "/message", (db, { user, body }) => {
  const c = member(db, body?.conversationId, user);
  if (!body.content?.trim() && !body.attachmentUrl) fail(400, "الرسالة فارغة");
  const m = { id: nextId(db, "message"), conversationId: c.id, senderId: user.id, type: body.type || "TEXT", content: body.content ?? null, attachmentUrl: body.attachmentUrl ?? null, amount: body.amount ?? null, createdAt: nowIso() };
  db.messages.push(m);
  notify(db, c.clientId === user.id ? c.assistantId : c.clientId, "رسالة جديدة", `${user.firstName}: ${(body.content ?? "").slice(0, 60)}`, "MESSAGE");
  return m;
});
on("GET", "/message/conversation/:id", (db, { user, params }) => { const c = member(db, params.id, user); return db.messages.filter((m) => m.conversationId === c.id); });

// الإشعارات
on("GET", "/notification", (db, { user }) => desc(db.notifications.filter((n) => n.userId === user.id)).slice(0, 100));
on("PATCH", "/notification/:id/read", (db, { user, params }) => {
  const n = db.notifications.find((x) => x.id === num(params.id) && x.userId === user.id) || fail(404, "الإشعار غير موجود.");
  n.isRead = true; return n;
});

// الشكاوى
on("POST", "/complaint", (db, { user, body }) => {
  if (!body?.subject?.trim()) fail(400, "عنوان الشكوى مطلوب");
  if (!body?.description?.trim()) fail(400, "تفاصيل الشكوى مطلوبة");
  const c = { id: nextId(db, "complaint"), userId: user.id, subject: body.subject, description: body.description, status: "OPEN", reply: null, createdAt: nowIso() };
  db.complaints.push(c); return c;
});
on("GET", "/complaint/all", (db, { user }) => { adminOnly(user); return desc(db.complaints).map((c) => ({ ...c, user: brief(db.users.find((u) => u.id === c.userId)) })); });
on("GET", "/complaint", (db, { user }) => desc(db.complaints.filter((c) => c.userId === user.id)));
on("PATCH", "/complaint/:id", (db, { user, params, body }) => {
  adminOnly(user);
  const c = db.complaints.find((x) => x.id === num(params.id)) || fail(404, "الشكوى غير موجودة.");
  if (body?.status) c.status = body.status;
  if (body?.reply !== undefined) c.reply = body.reply;
  notify(db, c.userId, "تحديث على شكواك", body?.reply ? `رد الدعم: ${body.reply}` : "تم تحديث حالة شكواك.", "COMPLAINT");
  return c;
});

// ---------- نقطة الدخول ----------
const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

export async function localRequest(rawPath, { method = "GET", body, token } = {}) {
  await new Promise((r) => setTimeout(r, 40)); // تأخير بسيط يشبه الشبكة
  const [path, qs = ""] = rawPath.split("?");
  const query = Object.fromEntries(new URLSearchParams(qs));
  const db = load();
  const route = routes.find((r) => r.method === method && r.re.test(path));
  if (!route) fail(404, `المسار غير موجود: ${method} ${path}`);
  let user = null;
  if (!route.public) {
    const id = /^local\.(\d+)$/.exec(token || "")?.[1];
    user = id && db.users.find((u) => u.id === Number(id) && u.isActive);
    if (!user) fail(401, "غير مصرح. سجّلي الدخول من جديد.");
  }
  const m = route.re.exec(path);
  const params = Object.fromEntries(route.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
  const snapshot = JSON.stringify(db);
  try {
    const result = route.handler(db, { user, params, query, body: clone(body) });
    persist();
    return clone(result);
  } catch (error) {
    // رجوع كامل عن أي تعديل جزئي عند الفشل
    cache = JSON.parse(snapshot);
    throw error;
  }
}

// تصفير بيانات التجربة (للاستعمال من الكونسول أو زر لاحقاً)
export function resetLocalDb() { cache = seedDb(); persist(); }
