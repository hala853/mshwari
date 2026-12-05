import { createContext, useContext, useMemo, useState } from "react";
import { setAccessToken } from "../api/client";
import { useQueryClient } from "@tanstack/react-query";

const AuthContext = createContext(null);
const SESSION_KEY = import.meta.env.VITE_API_BASE_URL ? "mishwari_session" : "mishwari_demo_session";
function readSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); }
  catch { return null; }
}
// استرجاع التوكن بعد تحديث الصفحة
setAccessToken(readSession()?.token);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);
  const queryClient = useQueryClient();
  const value = useMemo(() => ({
    session,
    user: session?.user ?? null,
    role: session?.user?.role ?? "client",
    isLoggedIn: !!session,
    login: (next) => {
      queryClient.clear();
      setAccessToken(next.token);
      localStorage.setItem(SESSION_KEY, JSON.stringify(next));
      setSession(next);
    },
    logout: () => {
      queryClient.clear();
      setAccessToken(null);
      localStorage.removeItem(SESSION_KEY);
      setSession(null);
    },
  }), [session, queryClient]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
