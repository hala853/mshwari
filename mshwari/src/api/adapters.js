// ⚠️ أسماء الحقول هون مفترضة، لأن ملفات الروابط ما فيها شكل البيانات.
// إذا الباك رجّع خطأ عن حقل معيّن، التعديل غالباً بيكون بهالملف بس.

// ---------- من الواجهة إلى الباك ----------
export const toLoginBody = ({ identifier, password }) => ({ email: identifier, password });
export const toRegisterBody = ({ firstName, lastName, email, phone, password }) => ({ firstName, lastName, email, phone, password });
export const toAddressBody = ({ label, note }) => ({ title: label, address: note || label });
export const toOrderBody = ({ addressId, serviceId, details }) => ({ addressId, tasks: [{ serviceId, description: details }] });
export const toCaptainBody = ({ services, vehicleType, vehicleModel, plateNumber }) => ({ serviceIds: services, vehicleType, vehicleModel, plateNumber });
export const toMessageBody = ({ id, text }) => ({ conversationId: id, content: text });
export const toComplaintBody = ({ subject, details }) => ({ subject, description: details });
export const toComplaintUpdate = ({ status }) => ({ status: status === "resolved" ? "RESOLVED" : "PENDING" });

// ---------- من الباك إلى الواجهة ----------
export const toList = (data) => (Array.isArray(data) ? data : data?.data ?? data?.items ?? []);
export const toToken = (data) => data?.access_token ?? data?.accessToken ?? data?.token ?? data?.data?.access_token;

const roleNames = (u) => [u?.role, ...(u?.roles ?? []), ...(u?.userRoles ?? [])]
  .map((r) => (typeof r === "string" ? r : r?.name ?? r?.role?.name))
  .filter(Boolean)
  .map((r) => r.toUpperCase());

export const toUser = (u) => {
  const names = roleNames(u);
  const [first, ...rest] = String(u?.name ?? u?.fullName ?? "").split(" ");
  return {
    ...u,
    firstName: u?.firstName ?? first,
    lastName: u?.lastName ?? rest.join(" "),
    role: names.includes("ADMIN") ? "admin" : names.includes("ASSISTANT") ? "captain" : "client",
  };
};

export const toService = (s) => ({ id: s.id, label: s.name ?? s.title ?? `خدمة ${s.id}`, price: Number(s.price ?? s.basePrice ?? 0) });
export const toAddress = (a) => ({ ...a, label: a.title ?? a.label ?? a.address, note: a.address ?? a.details ?? "" });
export const toStatus = (s) => String(s ?? "PENDING").toLowerCase();
export const toDate = (v) => (v ? new Date(v).toLocaleDateString("ar") : "");
export const orderTitle = (o) => (o?.tasks ?? []).map((t) => t.description ?? t.service?.name).filter(Boolean).join("، ") || `طلب رقم ${o?.id}`;
