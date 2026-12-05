import { useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { request } from "../api/client";

// بيانات لوحة الأدمن من الباك
const DEFAULT_SETTINGS = { commission: 10, freeAfter: 4, basePrice: 5000 };
const asList = (res) => (Array.isArray(res) ? res : res?.data ?? res?.items ?? []);
const fullName = (u) => [u?.firstName, u?.lastName].filter(Boolean).join(" ");
const ORDER_STATUS = { PENDING: "open", ASSIGNED: "assigned", IN_PROGRESS: "in_progress", COMPLETED: "completed", CANCELLED: "cancelled" };

function useAdminReal() {
  const qc = useQueryClient();
  const poll = { refetchInterval: 15000 };
  const usersQ = useQuery({ queryKey: ["admin", "users"], queryFn: () => request("/users"), ...poll });
  const assistantsQ = useQuery({ queryKey: ["admin", "assistants"], queryFn: () => request("/assintant"), ...poll });
  const ordersQ = useQuery({ queryKey: ["admin", "orders"], queryFn: () => request("/orders/all"), ...poll });
  const complaintsQ = useQuery({ queryKey: ["admin", "complaints"], queryFn: () => request("/complaint/all"), ...poll });
  const settingsQ = useQuery({ queryKey: ["admin", "settings"], queryFn: () => request("/system-setting") });
  const refresh = useCallback(() => qc.invalidateQueries({ queryKey: ["admin"] }), [qc]);

  const users = useMemo(() => {
    const profiles = new Map(asList(assistantsQ.data).map((p) => [p.userId, p]));
    return asList(usersQ.data).map((u) => {
      const profile = profiles.get(u.id);
      const role = (u.roles || []).includes("ADMIN") ? "admin" : profile ? "captain" : "client";
      return { ...u, role, verified: profile?.status === "VERIFIED", assistantId: profile?.id, assistantStatus: profile?.status };
    });
  }, [usersQ.data, assistantsQ.data]);

  const orders = useMemo(() => asList(ordersQ.data).map((o) => {
    const tasks = asList(o.tasks);
    const first = tasks[0] || {};
    const accepted = tasks.flatMap((t) => asList(t.assignments)).find((a) => a.status === "ACCEPTED");
    return {
      id: o.id, clientId: o.userId, captainId: accepted?.assistant?.userId, clientName: fullName(o.user),
      type: first.service?.name, details: first.description, status: ORDER_STATUS[o.status] || "open", createdAt: o.createdAt,
      total: tasks.reduce((n, t) => n + Number(t.service?.price || 0), 0),
    };
  }), [ordersQ.data]);

  const complaints = useMemo(() => asList(complaintsQ.data).map((c) => ({
    id: c.id, userName: fullName(c.user), subject: c.subject, details: c.description,
    status: ["RESOLVED", "CLOSED"].includes(c.status) ? "resolved" : "open", createdAt: c.createdAt,
  })), [complaintsQ.data]);

  const settings = useMemo(() => settingsQ.data ?? DEFAULT_SETTINGS, [settingsQ.data]);
  const attempt = async (fn) => { try { await fn(); refresh(); } catch (e) { alert(e.message); } };

  return {
    users, orders, complaints, settings, refresh,
    toggleVerified: (c) => c.assistantId && attempt(() => request(`/assintant/${c.assistantId}/${c.verified ? "reject" : "approve"}`, { method: "PATCH" })),
    updateComplaint: (id, status) => attempt(() => request(`/complaint/${id}`, { method: "PATCH", body: { status: status === "resolved" ? "RESOLVED" : "OPEN" } })),
    saveSettings: (s) => attempt(async () => { await request("/system-setting", { method: "PATCH", body: { commission: s.commission, freeAfter: s.freeAfter, basePrice: s.basePrice } }); alert("تم حفظ الإعدادات."); }),
  };
}

export const useAdminData = useAdminReal;
