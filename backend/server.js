// باك محلي لمشروع مشواري: Node فقط بدون مكتبات، والبيانات بملف db.json
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT || 3000);
const FILE = process.env.DB_FILE || path.join(__dirname, "db.json");
const now = () => new Date().toISOString();

function hash(password, salt = crypto.randomBytes(16).toString("hex")) {
  return `${salt}:${crypto.scryptSync(String(password), salt, 32).toString("hex")}`;
}
const checkPassword = (password, stored) => {
  const a = Buffer.from(hash(password, stored.split(":")[0]));
  const b = Buffer.from(stored);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

function seed() {
  const services = [["غسيل سيارة", 25000], ["تسوق وتبضع", 30000], ["مشوار خاص", 18000], ["حجز دور", 22000]]
    .map(([name, price], i) => ({ id: i + 1, name, description: name, price }));
  return {
    secret: crypto.randomBytes(32).toString("hex"), nextId: 100,
    users: [{ id: 1, firstName: "مدير", lastName: "النظام", email: "admin@mishwari.com", phone: "0900000000", password: hash("admin123"), active: true }],
    roles: [{ id: 1, name: "ADMIN" }, { id: 2, name: "CLIENT" }, { id: 3, name: "ASSISTANT" }],
    userRoles: [{ userId: 1, roleId: 1 }],
    services, settings: null, addresses: [], orders: [], payments: [], assistants: [], assignments: [], conversations: [], messages: [], notifications: [], complaints: [],
  };
}
const db = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : seed();
const save = () => fs.writeFileSync(FILE, JSON.stringify(db, null, 2));
save();

// ---------- أدوات ----------
const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const find = (list, id, what = "العنصر") => list.find((x) => x.id === Number(id)) || fail(404, `${what} غير موجود`);
const drop = (list, item) => list.splice(list.indexOf(item), 1)[0];
const add = (list, data) => { const item = { id: db.nextId++, createdAt: now(), ...data }; list.push(item); return item; };
const need = (body, ...keys) => keys.forEach((k) => { if (body[k] === undefined || String(body[k]).trim() === "") fail(400, `الحقل ${k} مطلوب`); });
const pick = (body, ...keys) => Object.fromEntries(keys.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
const rolesOf = (id) => db.userRoles.filter((r) => r.userId === id).map((r) => db.roles.find((x) => x.id === r.roleId)?.name).filter(Boolean);
const isAdmin = (u) => rolesOf(u.id).includes("ADMIN");
const grant = (userId, name) => { const role = db.roles.find((r) => r.name === name); if (role && !db.userRoles.some((r) => r.userId === userId && r.roleId === role.id)) db.userRoles.push({ userId, roleId: role.id }); };
const publicUser = (u) => { if (!u) return null; const { password, ...rest } = u; return { ...rest, roles: rolesOf(u.id) }; };
const owned = (list, id, user, what) => { const x = find(list, id, what); if (x.userId !== user.id) fail(403, "لا تملكين صلاحية"); return x; };
const notify = (userId, title, message) => add(db.notifications, { userId, title, message, isRead: false });

const sign = (id) => { const data = Buffer.from(JSON.stringify({ id, exp: Date.now() + 864e5 })).toString("base64url"); return `${data}.${crypto.createHmac("sha256", db.secret).update(data).digest("base64url")}`; };
function auth(req) {
  const [data, mac] = String(req.headers.authorization || "").replace("Bearer ", "").split(".");
  if (!data || !mac || crypto.createHmac("sha256", db.secret).update(data).digest("base64url") !== mac) fail(401, "سجلي الدخول أولاً");
  const { id, exp } = JSON.parse(Buffer.from(data, "base64url"));
  const user = db.users.find((u) => u.id === id && u.active);
  if (!user || exp < Date.now()) fail(401, "انتهت الجلسة، سجلي الدخول من جديد");
  return user;
}

function createUser(body) {
  need(body, "firstName", "lastName", "email", "phone", "password");
  const email = String(body.email).trim().toLowerCase();
  if (String(body.password).length < 6) fail(400, "كلمة المرور 6 أحرف على الأقل");
  if (db.users.some((u) => u.email === email)) fail(409, "الإيميل مسجل مسبقاً");
  const user = add(db.users, { ...pick(body, "firstName", "lastName", "phone"), email, password: hash(body.password), active: true });
  grant(user.id, "CLIENT");
  return publicUser(user);
}
function buildTasks(tasks) {
  if (!Array.isArray(tasks) || !tasks.length) fail(400, "الطلب يحتاج مهمة واحدة على الأقل");
  return tasks.map((t) => { const s = find(db.services, t.serviceId, "الخدمة"); return { id: db.nextId++, serviceId: s.id, description: String(t.description || s.name), price: s.price, service: s }; });
}
const total = (tasks) => tasks.reduce((n, t) => n + t.price, 0);
function offer(order) {
  order.tasks.forEach((task) => db.assistants.filter((a) => a.status === "APPROVED" && a.userId !== order.userId && a.serviceIds.includes(task.serviceId)).forEach((a) => {
    add(db.assignments, { taskId: task.id, assistantId: a.id, status: "PENDING" });
    notify(a.userId, "عرض مهمة جديد", task.description);
  }));
}
const orderView = (o) => ({ ...o, address: db.addresses.find((a) => a.id === o.addressId) });
const assignmentView = (a) => {
  const order = db.orders.find((o) => o.tasks.some((t) => t.id === a.taskId));
  const task = order?.tasks.find((t) => t.id === a.taskId);
  return { ...a, task: task && { ...task, orderId: order.id, order: { ...orderView(order), user: publicUser(db.users.find((u) => u.id === order.userId)) } } };
};
const assistantView = (a) => ({ ...a, user: publicUser(db.users.find((u) => u.id === a.userId)), services: a.serviceIds.map((serviceId) => ({ serviceId })) });
const mine = (user) => db.assistants.find((a) => a.userId === user.id);
const conversationView = (c) => ({ ...c, lastMessage: db.messages.filter((m) => m.conversationId === c.id).at(-1) });
const conversation = (id, user) => { const c = find(db.conversations, id, "المحادثة"); if (!c.members.includes(user.id)) fail(403, "لا تملكين صلاحية"); return c; };

// ---------- المسارات ----------
const routes = [];
const route = (method, url, access, handler) => routes.push({ method, access, handler, re: new RegExp(`^${url.replace(/:\w+/g, "(\\d+)")}$`) });

route("POST", "/auth/register", "public", ({ body }) => createUser(body));
route("POST", "/auth/login", "public", ({ body }) => {
  need(body, "email", "password");
  const u = db.users.find((x) => x.email === String(body.email).trim().toLowerCase() && x.active);
  if (!u || !checkPassword(body.password, u.password)) fail(401, "الإيميل أو كلمة المرور غير صحيحة");
  return { access_token: sign(u.id) };
});

route("GET", "/users/me", "user", ({ user }) => publicUser(user));
route("GET", "/users", "admin", () => db.users.filter((u) => u.active).map(publicUser));
route("POST", "/users", "admin", ({ body }) => createUser(body));
route("GET", "/users/:id", "admin", ({ ids }) => publicUser(find(db.users, ids[0], "المستخدم")));
route("PATCH", "/users/:id", "user", ({ ids, body, user }) => {
  if (user.id !== Number(ids[0]) && !isAdmin(user)) fail(403, "لا تملكين صلاحية");
  const u = find(db.users, ids[0], "المستخدم");
  const changes = pick(body, "firstName", "lastName", "email", "phone");
  if (changes.email) { changes.email = String(changes.email).trim().toLowerCase(); if (db.users.some((x) => x.id !== u.id && x.email === changes.email)) fail(409, "الإيميل مسجل مسبقاً"); }
  return publicUser(Object.assign(u, changes));
});
route("DELETE", "/users/:id", "admin", ({ ids, user }) => { const u = find(db.users, ids[0], "المستخدم"); if (u.id === user.id) fail(400, "لا يمكنك تعطيل حسابك"); u.active = false; return publicUser(u); });

route("GET", "/address", "user", ({ user }) => db.addresses.filter((a) => a.userId === user.id));
route("POST", "/address", "user", ({ user, body }) => { need(body, "title", "address"); return add(db.addresses, { ...pick(body, "title", "address"), userId: user.id }); });
route("GET", "/address/:id", "user", ({ ids, user }) => owned(db.addresses, ids[0], user, "العنوان"));
route("PATCH", "/address/:id", "user", ({ ids, user, body }) => Object.assign(owned(db.addresses, ids[0], user, "العنوان"), pick(body, "title", "address")));
route("DELETE", "/address/:id", "user", ({ ids, user }) => { const a = owned(db.addresses, ids[0], user, "العنوان"); if (db.orders.some((o) => o.addressId === a.id)) fail(409, "العنوان مستخدم في طلب"); return drop(db.addresses, a); });

const serviceBody = (body) => { const s = pick(body, "name", "description", "price"); if (s.price !== undefined) { s.price = Number(s.price); if (!(s.price >= 0)) fail(400, "السعر غير صحيح"); } return s; };
route("GET", "/services", "public", () => db.services);
route("GET", "/services/:id", "public", ({ ids }) => find(db.services, ids[0], "الخدمة"));
route("POST", "/services", "admin", ({ body }) => { need(body, "name", "price"); return add(db.services, serviceBody(body)); });
route("PATCH", "/services/:id", "admin", ({ ids, body }) => Object.assign(find(db.services, ids[0], "الخدمة"), serviceBody(body)));
route("DELETE", "/services/:id", "admin", ({ ids }) => { const s = find(db.services, ids[0], "الخدمة"); if (db.orders.some((o) => o.tasks.some((t) => t.serviceId === s.id))) fail(409, "الخدمة مستخدمة"); return drop(db.services, s); });

const pending = (o) => { if (o.status !== "PENDING") fail(409, "الطلب لم يعد قيد الانتظار"); return o; };
const withdraw = (o) => { db.assignments = db.assignments.filter((a) => !o.tasks.some((t) => t.id === a.taskId)); };
route("POST", "/orders", "user", ({ user, body }) => {
  const address = owned(db.addresses, body.addressId, user, "العنوان");
  const tasks = buildTasks(body.tasks);
  const order = add(db.orders, { userId: user.id, addressId: address.id, tasks, totalPrice: total(tasks), status: "PENDING" });
  offer(order); return orderView(order);
});
route("GET", "/orders", "user", ({ user }) => db.orders.filter((o) => o.userId === user.id).map(orderView));
route("GET", "/orders/:id", "user", ({ ids, user }) => orderView(owned(db.orders, ids[0], user, "الطلب")));
route("PATCH", "/orders/:id", "user", ({ ids, user, body }) => {
  const o = pending(owned(db.orders, ids[0], user, "الطلب"));
  const address = body.addressId ? owned(db.addresses, body.addressId, user, "العنوان").id : o.addressId;
  const tasks = body.tasks ? buildTasks(body.tasks) : null;
  if (tasks) withdraw(o);
  o.addressId = address;
  if (tasks) { Object.assign(o, { tasks, totalPrice: total(tasks) }); offer(o); }
  return orderView(o);
});
route("DELETE", "/orders/:id", "user", ({ ids, user }) => { const o = pending(owned(db.orders, ids[0], user, "الطلب")); o.status = "CANCELLED"; withdraw(o); return orderView(o); });

route("POST", "/payments", "user", ({ user, body }) => {
  need(body, "orderId", "method");
  const o = owned(db.orders, body.orderId, user, "الطلب");
  if (db.payments.some((p) => p.orderId === o.id)) fail(409, "يوجد دفع لهذا الطلب");
  return add(db.payments, { userId: user.id, orderId: o.id, amount: o.totalPrice, method: body.method });
});
route("GET", "/payments", "user", ({ user }) => db.payments.filter((p) => p.userId === user.id));
route("GET", "/payments/:id", "user", ({ ids, user }) => owned(db.payments, ids[0], user, "الدفعة"));
route("PATCH", "/payments/:id", "user", ({ ids, user, body }) => Object.assign(owned(db.payments, ids[0], user, "الدفعة"), pick(body, "method")));
route("DELETE", "/payments/:id", "user", ({ ids, user }) => { const p = owned(db.payments, ids[0], user, "الدفعة"); pending(find(db.orders, p.orderId, "الطلب")); return drop(db.payments, p); });

const assistantBody = (body) => { const a = pick(body, "serviceIds", "vehicleType", "vehicleModel", "plateNumber"); if (a.serviceIds) a.serviceIds = [].concat(a.serviceIds).map(Number); return a; };
route("POST", "/assintant", "user", ({ user, body }) => { if (mine(user)) fail(409, "لديك ملف مندوب"); return assistantView(add(db.assistants, { serviceIds: [], ...assistantBody(body), userId: user.id, status: "PENDING" })); });
route("GET", "/assintant/me", "user", ({ user }) => assistantView(mine(user) || fail(404, "لا يوجد ملف مندوب")));
route("PATCH", "/assintant/me", "user", ({ user, body }) => assistantView(Object.assign(mine(user) || fail(404, "لا يوجد ملف مندوب"), assistantBody(body))));
route("GET", "/assintant", "admin", () => db.assistants.map(assistantView));
route("GET", "/assintant/:id", "admin", ({ ids }) => assistantView(find(db.assistants, ids[0], "المندوب")));
route("PATCH", "/assintant/:id", "admin", ({ ids, body }) => assistantView(Object.assign(find(db.assistants, ids[0], "المندوب"), assistantBody(body))));
const setStatus = (id, status) => {
  const a = find(db.assistants, id, "المندوب"); a.status = status;
  const role = db.roles.find((r) => r.name === "ASSISTANT");
  if (status === "APPROVED") grant(a.userId, "ASSISTANT"); else db.userRoles = db.userRoles.filter((r) => !(r.userId === a.userId && r.roleId === role?.id));
  notify(a.userId, "تحديث طلب الانضمام", status === "APPROVED" ? "تمت الموافقة، سجلي خروج ثم دخول" : "لم تتم الموافقة");
  return assistantView(a);
};
route("DELETE", "/assintant/:id", "admin", ({ ids }) => setStatus(ids[0], "DISABLED"));
route("PATCH", "/assintant/:id/approve", "admin", ({ ids }) => setStatus(ids[0], "APPROVED"));
route("PATCH", "/assintant/:id/reject", "admin", ({ ids }) => setStatus(ids[0], "REJECTED"));

const offered = (id, user) => { const a = find(db.assignments, id, "العرض"); if (mine(user)?.id !== a.assistantId || mine(user).status !== "APPROVED") fail(403, "العرض ليس لك"); if (a.status !== "PENDING") fail(409, "العرض لم يعد متاحاً"); return a; };
route("GET", "/assignment/mine", "user", ({ user }) => db.assignments.filter((a) => a.assistantId === mine(user)?.id).map(assignmentView));
route("PATCH", "/assignment/:id/accept", "user", ({ ids, user }) => {
  const a = offered(ids[0], user); a.status = "ACCEPTED";
  db.assignments.filter((x) => x.taskId === a.taskId && x !== a).forEach((x) => { x.status = "REJECTED"; });
  const order = db.orders.find((o) => o.tasks.some((t) => t.id === a.taskId)); order.status = "IN_PROGRESS";
  if (!db.conversations.some((c) => c.orderId === order.id && c.members.includes(user.id))) add(db.conversations, { orderId: order.id, title: `محادثة الطلب ${order.id}`, members: [order.userId, user.id] });
  notify(order.userId, "تم قبول طلبك", `الكابتن ${user.firstName} قبل المهمة`);
  return assignmentView(a);
});
route("PATCH", "/assignment/:id/reject", "user", ({ ids, user }) => { const a = offered(ids[0], user); a.status = "REJECTED"; return assignmentView(a); });
route("GET", "/assignment", "admin", () => db.assignments.map(assignmentView));
route("GET", "/assignment/:id", "admin", ({ ids }) => assignmentView(find(db.assignments, ids[0], "التعيين")));
route("POST", "/assignment", "admin", ({ body }) => {
  const a = find(db.assistants, body.assistantId, "المندوب");
  if (!db.orders.some((o) => o.status === "PENDING" && o.tasks.some((t) => t.id === Number(body.taskId)))) fail(404, "المهمة غير متاحة");
  notify(a.userId, "عرض مهمة جديد", "لديك عرض من الإدارة");
  return assignmentView(add(db.assignments, { taskId: Number(body.taskId), assistantId: a.id, status: "PENDING" }));
});

route("GET", "/conversation", "user", ({ user }) => db.conversations.filter((c) => c.members.includes(user.id)).map(conversationView));
route("GET", "/conversation/:id", "user", ({ ids, user }) => conversationView(conversation(ids[0], user)));
route("POST", "/message", "user", ({ user, body }) => { need(body, "conversationId", "content"); const c = conversation(body.conversationId, user); return add(db.messages, { conversationId: c.id, senderId: user.id, content: String(body.content) }); });
route("GET", "/message/conversation/:id", "user", ({ ids, user }) => { const c = conversation(ids[0], user); return db.messages.filter((m) => m.conversationId === c.id); });
route("GET", "/message/:id", "user", ({ ids, user }) => { const m = find(db.messages, ids[0], "الرسالة"); conversation(m.conversationId, user); return m; });

const note = (ids, user) => owned(db.notifications, ids[0], user, "الإشعار");
route("GET", "/notification", "user", ({ user }) => db.notifications.filter((n) => n.userId === user.id).reverse());
route("GET", "/notification/:id", "user", ({ ids, user }) => note(ids, user));
route("PATCH", "/notification/:id/read", "user", ({ ids, user }) => Object.assign(note(ids, user), { isRead: true }));
route("PATCH", "/notification/:id", "user", ({ ids, user, body }) => Object.assign(note(ids, user), pick(body, "isRead")));
route("DELETE", "/notification/:id", "user", ({ ids, user }) => drop(db.notifications, note(ids, user)));

route("POST", "/complaint", "user", ({ user, body }) => { need(body, "subject", "description"); return add(db.complaints, { ...pick(body, "subject", "description"), userId: user.id, status: "PENDING" }); });
route("GET", "/complaint", "user", ({ user }) => db.complaints.filter((c) => c.userId === user.id));
route("GET", "/complaint/all", "admin", () => db.complaints);
route("GET", "/complaint/:id", "user", ({ ids, user }) => (isAdmin(user) ? find(db.complaints, ids[0], "الشكوى") : owned(db.complaints, ids[0], user, "الشكوى")));
route("PATCH", "/complaint/:id", "admin", ({ ids, body }) => { const c = Object.assign(find(db.complaints, ids[0], "الشكوى"), pick(body, "status", "response")); notify(c.userId, "تحديث على شكواك", c.response || c.status); return c; });
route("DELETE", "/complaint/:id", "admin", ({ ids }) => drop(db.complaints, find(db.complaints, ids[0], "الشكوى")));

const settingsBody = (body) => pick(body, "commission", "basePrice");
const settings = () => db.settings || fail(404, "لا توجد إعدادات");
route("GET", "/system-setting", "public", () => db.settings);
route("POST", "/system-setting", "admin", ({ body }) => { if (db.settings) fail(409, "الإعدادات موجودة"); db.settings = { id: 1, ...settingsBody(body) }; return db.settings; });
route("PATCH", "/system-setting", "admin", ({ body }) => Object.assign(settings(), settingsBody(body)));
route("DELETE", "/system-setting/:id", "admin", () => { const s = settings(); db.settings = null; return s; });

const core = (r) => { if (["ADMIN", "CLIENT", "ASSISTANT"].includes(r.name)) fail(409, "دور أساسي"); return r; };
route("GET", "/roles", "admin", () => db.roles);
route("POST", "/roles", "admin", ({ body }) => { need(body, "name"); return add(db.roles, { name: String(body.name).toUpperCase() }); });
route("GET", "/roles/:id", "admin", ({ ids }) => find(db.roles, ids[0], "الدور"));
route("PATCH", "/roles/:id", "admin", ({ ids, body }) => { need(body, "name"); return Object.assign(core(find(db.roles, ids[0], "الدور")), { name: String(body.name).toUpperCase() }); });
route("DELETE", "/roles/:id", "admin", ({ ids }) => { const r = core(find(db.roles, ids[0], "الدور")); if (db.userRoles.some((x) => x.roleId === r.id)) fail(409, "الدور مرتبط بمستخدمين"); return drop(db.roles, r); });

const link = (ids) => db.userRoles.find((x) => x.userId === Number(ids[0]) && x.roleId === Number(ids[1])) || fail(404, "الإسناد غير موجود");
const linkView = (x) => ({ ...x, role: db.roles.find((r) => r.id === x.roleId) });
route("GET", "/user-role", "admin", () => db.userRoles.map(linkView));
route("POST", "/user-role", "admin", ({ body }) => { const u = find(db.users, body.userId, "المستخدم"); const r = find(db.roles, body.roleId, "الدور"); grant(u.id, r.name); return linkView(link([u.id, r.id])); });
route("GET", "/user-role/:u/:r", "admin", ({ ids }) => linkView(link(ids)));
route("DELETE", "/user-role/:u/:r", "admin", ({ ids, user }) => { const x = link(ids); if (x.userId === user.id && x.roleId === 1) fail(400, "لا يمكنك سحب دورك"); return drop(db.userRoles, x); });

// ---------- السيرفر ----------
const server = http.createServer((req, res) => {
  let raw = "";
  req.on("data", (c) => { raw += c; if (raw.length > 1e6) req.destroy(); });
  req.on("end", () => {
    const send = (status, data) => { res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" }); res.end(JSON.stringify(data ?? null)); };
    try {
      const url = new URL(req.url, "http://x").pathname.replace(/(.)\/$/, "$1");
      const r = routes.find((x) => x.method === req.method && x.re.test(url));
      if (!r) fail(404, `المسار غير موجود: ${req.method} ${url}`);
      let body = {};
      if (raw) { try { body = JSON.parse(raw) || {}; } catch { fail(400, "JSON غير صحيح"); } }
      const user = r.access === "public" ? null : auth(req);
      if (r.access === "admin" && !isAdmin(user)) fail(403, "هذا المسار للإدارة فقط");
      const result = r.handler({ body, user, ids: url.match(r.re).slice(1) });
      if (req.method !== "GET") save();
      console.log(req.method, url, 200);
      send(req.method === "POST" ? 201 : 200, result);
    } catch (e) {
      console.log(req.method, req.url, e.status || 500, e.message);
      send(e.status || 500, { message: e.status ? e.message : "خطأ بالسيرفر" });
    }
  });
});
server.listen(PORT, "127.0.0.1", () => console.log(`الباك شغال على http://localhost:${PORT}`));
