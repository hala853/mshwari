import { useState } from "react";
import { api } from "../api";
import Button from "../components/atoms/Button";
import Resource from "../components/organisms/Resource";
import { fullName } from "../constants";

const userFields = [["firstName", "الاسم"], ["lastName", "الكنية"], ["email", "الإيميل", "email"], ["phone", "الهاتف"]];
const serviceFields = [["name", "اسم الخدمة"], ["description", "الوصف"], ["price", "السعر", "number"]];
const settingFields = [["commission", "العمولة", "number"], ["basePrice", "السعر الأساسي", "number"]];
const roleFields = [["name", "اسم الدور"]];

const TABS = {
  "المستخدمون": () => <Resource title="المستخدمون" name="users" load={api.getUsers} view={(u) => `${fullName(u)} — ${u.email ?? ""}`}
    create={api.createUser} createFields={[...userFields, ["password", "كلمة المرور", "password"]]}
    details={(u) => api.getUser(u.id)} update={(u, b) => api.updateUser({ id: u.id, ...b })} editFields={userFields}
    remove={(u) => api.disableUser(u.id)} removeLabel="تعطيل" />,
  "الكباتن": () => <Resource title="الكباتن وطلبات الانضمام" name="captains" load={api.getCaptains} view={(c) => `${fullName(c.user) || `كابتن ${c.id}`} — ${c.status ?? ""}`}
    details={(c) => api.getCaptain(c.id)} update={(c, b) => api.updateCaptain({ id: c.id, ...b })} editFields={[["vehicleType", "نوع المركبة"], ["vehicleModel", "الموديل"], ["plateNumber", "رقم اللوحة"]]}
    actions={[["موافقة", (c) => api.approveCaptain(c.id)], ["رفض", (c) => api.rejectCaptain(c.id)]]} remove={(c) => api.disableCaptain(c.id)} removeLabel="تعطيل" />,
  "الخدمات": () => <Resource title="الخدمات" name="admin-services" load={api.getRawServices} view={(s) => `${s.name ?? s.title} — ${s.price ?? s.basePrice ?? ""}`}
    create={api.createService} createFields={serviceFields} details={(s) => api.getService(s.id)}
    update={(s, b) => api.updateService({ id: s.id, ...b })} editFields={serviceFields} remove={(s) => api.deleteService(s.id)} />,
  "التعيينات": () => <Resource title="تعيينات المهام" name="assignments" load={api.getAssignments} view={(a) => `تعيين ${a.id} — ${a.status ?? ""}`}
    create={api.createAssignment} createFields={[["taskId", "رقم المهمة", "number"], ["assistantId", "رقم المندوب", "number"]]} details={(a) => api.getAssignment(a.id)} />,
  "الشكاوى": () => <Resource title="كل الشكاوى" name="all-complaints" load={api.getAllComplaints} view={(c) => `${c.subject} — ${c.status}`}
    details={(c) => api.getComplaint(c.id)} update={(c, b) => api.updateComplaint({ id: c.id, ...b })} editFields={[["status", "الحالة"], ["response", "الرد"]]} remove={(c) => api.deleteComplaint(c.id)} />,
  "الإعدادات": () => <Resource title="إعدادات المنصة" name="settings" load={async () => [].concat((await api.getSettings()) ?? [])} view={(s) => `العمولة: ${s.commission ?? "—"} | السعر الأساسي: ${s.basePrice ?? "—"}`}
    create={api.createSettings} createFields={settingFields} update={(s, b) => api.updateSettings(b)} editFields={settingFields} remove={(s) => api.deleteSettings(s.id)} />,
  "الأدوار": () => <div className="space-y-4">
    <Resource title="الأدوار" name="roles" load={api.getRoles} view={(r) => r.name} create={api.createRole} createFields={roleFields} details={(r) => api.getRole(r.id)}
      update={(r, b) => api.updateRole({ id: r.id, ...b })} editFields={roleFields} remove={(r) => api.deleteRole(r.id)} />
    <Resource title="أدوار المستخدمين" name="user-roles" load={api.getUserRoles} idOf={(x) => `${x.userId}-${x.roleId}`} view={(x) => `مستخدم ${x.userId} — دور ${x.role?.name ?? x.roleId}`}
      create={api.grantRole} createFields={[["userId", "رقم المستخدم", "number"], ["roleId", "رقم الدور", "number"]]} details={api.getUserRole} remove={api.revokeRole} removeLabel="سحب" />
  </div>,
};

export default function AdminDashboardPage() {
  const [tab, setTab] = useState("المستخدمون");
  const Current = TABS[tab];
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">لوحة تحكم مشواري</h1>
      <nav className="flex flex-wrap gap-2">{Object.keys(TABS).map((t) => <Button key={t} variant={t === tab ? undefined : "soft"} onClick={() => setTab(t)}>{t}</Button>)}</nav>
      <Current key={tab} />
    </div>
  );
}
